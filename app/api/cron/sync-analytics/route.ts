import type { Db } from "mongodb";
import { NextResponse } from "next/server";
import { getMongoClient } from "@/lib/mongodb";
import { supabaseAdmin } from "@/lib/supabase";
import { getAnalyticsClient, getGa4PropertyId } from "@/lib/ga4";

const DB_NAME = "browsenote";
const COLLECTION_NAME = "maillist";

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const now = new Date();
    const todayMidnight = new Date(now);
    todayMidnight.setUTCHours(0, 0, 0, 0);

    const { data: logData, error: logError } = await supabaseAdmin
      .from("sync_logs")
      .select("last_synced_at")
      .eq("job_name", "daily_analytics_etl")
      .single();

    if (logError || !logData) throw new Error("Could not find sync log.");

    let currentDateCursor = new Date(logData.last_synced_at);
    currentDateCursor.setUTCHours(0, 0, 0, 0);
    currentDateCursor.setUTCDate(currentDateCursor.getUTCDate() + 1);

    const mongoClient = await getMongoClient();
    const db = mongoClient.db(DB_NAME);
    const propertyId = getGa4PropertyId();

    // PART 1: THE CATCHUP LOOP (Yesterday and older)
    while (currentDateCursor < todayMidnight) {
      const nextDayMidnight = new Date(currentDateCursor);
      nextDayMidnight.setUTCDate(nextDayMidnight.getUTCDate() + 1);
      const dateString = currentDateCursor.toISOString().split("T")[0];

      await processDay(
        db,
        propertyId,
        currentDateCursor,
        nextDayMidnight,
        dateString,
      );

      await supabaseAdmin
        .from("sync_logs")
        .update({ last_synced_at: currentDateCursor.toISOString() })
        .eq("job_name", "daily_analytics_etl");

      currentDateCursor = nextDayMidnight;
    }

    // PART 2: THE LIVE UPDATE (Today)
    const todayString = todayMidnight.toISOString().split("T")[0];
    await processDay(db, propertyId, todayMidnight, now, todayString);

    return NextResponse.json(
      { success: true, updatedLiveDay: todayString },
      { status: 200 },
    );
  } catch (error) {
    console.error("ETL Bridge Error:", error);
    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
}

// ==========================================
// REUSABLE PROCESSING FUNCTION
// ==========================================
// ==========================================
// REUSABLE PROCESSING FUNCTION
// ==========================================
async function processDay(
  db: Db,
  propertyId: string,
  start: Date,
  end: Date,
  dateString: string,
) {
  const analyticsClient = getAnalyticsClient();

  // 1. EXTRACT: MongoDB (Waitlist & Newsletter)
  const totalWaitlist = await db
    .collection(COLLECTION_NAME)
    .countDocuments({ type: "waitlist", createdAt: { $lt: end } });
  const totalNewsletter = await db
    .collection(COLLECTION_NAME)
    .countDocuments({
      type: "newsletter",
      createdAt: { $lt: end },
      status: "subscribed",
    });
  const newWaitlist = await db
    .collection(COLLECTION_NAME)
    .countDocuments({ type: "waitlist", createdAt: { $gte: start, $lt: end } });
  const newNewsletter = await db
    .collection(COLLECTION_NAME)
    .countDocuments({
      type: "newsletter",
      createdAt: { $gte: start, $lt: end },
    });
  const unsubscribed = await db
    .collection(COLLECTION_NAME)
    .countDocuments({
      type: "newsletter",
      updatedAt: { $gte: start, $lt: end },
      status: "unsubscribed",
    });
  const bounced = await db
    .collection(COLLECTION_NAME)
    .countDocuments({
      type: "newsletter",
      updatedAt: { $gte: start, $lt: end },
      status: "bounced",
    });

  // 2. EXTRACT: GA4 (Overall Blog Performance)
  const [overallResponse] = await analyticsClient.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate: dateString, endDate: dateString }],
    dimensionFilter: {
      filter: {
        fieldName: "pagePath",
        stringFilter: { matchType: "BEGINS_WITH", value: "/blog/" },
      },
    },
    metrics: [{ name: "screenPageViews" }, { name: "userEngagementDuration" }],
  });

  const totalBlogViews = parseInt(
    overallResponse.rows?.[0]?.metricValues?.[0]?.value || "0",
    10,
  );
  const totalEngagement = parseFloat(
    overallResponse.rows?.[0]?.metricValues?.[1]?.value || "0",
  );
  const avgReadTime =
    totalBlogViews > 0 ? Math.round(totalEngagement / totalBlogViews) : 0;

  // 3. EXTRACT: GA4 (Individual Blog Posts)
  const [postResponse] = await analyticsClient.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate: dateString, endDate: dateString }],
    dimensions: [{ name: "pagePath" }],
    dimensionFilter: {
      filter: {
        fieldName: "pagePath",
        stringFilter: { matchType: "BEGINS_WITH", value: "/blog" },
      },
    },
    metrics: [
      { name: "screenPageViews" },
      { name: "userEngagementDuration" },
      { name: "bounceRate" },
    ],
  });

  // 4. LOAD: Supabase (Overall Metrics)
  await supabaseAdmin
    .from("daily_waitlist_metrics")
    .upsert({
      date: dateString,
      total_users: totalWaitlist,
      new_users: newWaitlist,
    });
  await supabaseAdmin
    .from("daily_newsletter_metrics")
    .upsert({
      date: dateString,
      total_subscribers: totalNewsletter,
      new_subscribers: newNewsletter,
      unsubscribed,
      bounced,
    });
  await supabaseAdmin
    .from("daily_blog_metrics")
    .upsert({
      date: dateString,
      total_views: totalBlogViews,
      avg_read_time_seconds: avgReadTime,
    });

  // 5. LOAD: Supabase (Individual Posts)
  if (postResponse.rows && postResponse.rows.length > 0) {
    const postMetricsToInsert = postResponse.rows.map((row) => {
      const path = row.dimensionValues?.[0]?.value || "";

      // 1. Remove the "/blog" prefix entirely
      let cleanSlug = path.startsWith("/blog") ? path.slice(5) : path;

      // 2. Strip any leftover leading or trailing slashes (e.g., "/my-post/" becomes "my-post")
      cleanSlug = cleanSlug.replace(/^\/+/, "").replace(/\/+$/, "");

      // 3. If the string is now empty, it means they were on the main blog index
      const slug = cleanSlug || "blog";
      const views = parseInt(row.metricValues?.[0]?.value || "0", 10);
      const engTime = parseFloat(row.metricValues?.[1]?.value || "0");
      const bRate = parseFloat(row.metricValues?.[2]?.value || "0") * 100;

      return {
        date: dateString,
        slug: slug,
        views: views,
        read_time_seconds: views > 0 ? Math.round(engTime / views) : 0,
        bounce_rate_percentage: Number(bRate.toFixed(2)),
      };
    });

    await supabaseAdmin
      .from("daily_post_metrics")
      .upsert(postMetricsToInsert, { onConflict: "date,slug" });
  }
}
