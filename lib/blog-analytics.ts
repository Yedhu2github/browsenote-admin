import { getAnalyticsClient, getGa4PropertyId } from "@/lib/ga4";

type DateRange = {
  startDate: string;
  endDate: string;
};

export type BlogAnalyticsResponse = {
  summary: {
    totalViews: number;
    totalViewsDeltaPercent: number;
    avgReadTimeSeconds: number;
    avgReadTimeDeltaSeconds: number;
    engagementRatePercent: number;
    topTrafficSource: {
      source: string;
      sharePercent: number;
    };
  };
  trafficTrend: Array<{
    date: string;
    views: number;
  }>;
  viewsByTopic: Array<{
    name: string;
    views: number;
  }>;
  engagementByTopic: Array<{
    name: string;
    readTime: number;
  }>;
  postPerformance: Array<{
    path: string;
    views: number;
    readTimeSeconds: number;
    bounceRatePercent: number;
    source: string;
  }>;
};

const BLOG_PATH_PREFIX = "/blog";

export async function getBlogAnalytics(): Promise<BlogAnalyticsResponse> {
  const analyticsClient = getAnalyticsClient();
  const propertyId = getGa4PropertyId();

  const currentRange: DateRange = { startDate: "30daysAgo", endDate: "today" };
  const previousRange: DateRange = { startDate: "60daysAgo", endDate: "31daysAgo" };

  const [
    currentSummary,
    previousSummary,
    topTrafficSource,
    trafficTrend,
    postPerformance,
  ] = await Promise.all([
    runOverallSummaryReport(analyticsClient, propertyId, currentRange),
    runOverallSummaryReport(analyticsClient, propertyId, previousRange),
    runTopTrafficSourceReport(analyticsClient, propertyId, currentRange),
    runTrafficTrendReport(analyticsClient, propertyId, currentRange),
    runPostPerformanceReport(analyticsClient, propertyId, currentRange),
  ]);

  const topPostsByViews = [...postPerformance]
    .sort((left, right) => right.views - left.views)
    .slice(0, 5);

  const topPostsByEngagement = [...postPerformance]
    .sort((left, right) => right.readTimeSeconds - left.readTimeSeconds)
    .slice(0, 5);

  return {
    summary: {
      totalViews: currentSummary.totalViews,
      totalViewsDeltaPercent: percentageDelta(
        currentSummary.totalViews,
        previousSummary.totalViews
      ),
      avgReadTimeSeconds: currentSummary.avgReadTimeSeconds,
      avgReadTimeDeltaSeconds:
        currentSummary.avgReadTimeSeconds - previousSummary.avgReadTimeSeconds,
      engagementRatePercent: currentSummary.engagementRatePercent,
      topTrafficSource,
    },
    trafficTrend,
    viewsByTopic: topPostsByViews.map((post) => ({
      name: slugLabelFromPath(post.path),
      views: post.views,
    })),
    engagementByTopic: topPostsByEngagement.map((post) => ({
      name: slugLabelFromPath(post.path),
      readTime: post.readTimeSeconds,
    })),
    postPerformance,
  };
}

async function runOverallSummaryReport(
  analyticsClient: ReturnType<typeof getAnalyticsClient>,
  propertyId: string,
  dateRange: DateRange
) {
  const [response] = await analyticsClient.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [dateRange],
    dimensionFilter: blogPathFilter(),
    metrics: [
      { name: "screenPageViews" },
      { name: "userEngagementDuration" },
      { name: "engagementRate" },
    ],
  });

  const row = response.rows?.[0];
  const totalViews = toInt(row?.metricValues?.[0]?.value);
  const totalEngagementDuration = toFloat(row?.metricValues?.[1]?.value);
  const engagementRatePercent = toFloat(row?.metricValues?.[2]?.value) * 100;

  return {
    totalViews,
    avgReadTimeSeconds:
      totalViews > 0 ? Math.round(totalEngagementDuration / totalViews) : 0,
    engagementRatePercent: round(engagementRatePercent, 1),
  };
}

async function runTopTrafficSourceReport(
  analyticsClient: ReturnType<typeof getAnalyticsClient>,
  propertyId: string,
  dateRange: DateRange
) {
  const [response] = await analyticsClient.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [dateRange],
    dimensions: [{ name: "sessionDefaultChannelGroup" }],
    dimensionFilter: blogPathFilter(),
    metrics: [{ name: "screenPageViews" }],
    orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
    limit: 10,
  });

  const rows = response.rows ?? [];
  const totalViews = rows.reduce(
    (sum, row) => sum + toInt(row.metricValues?.[0]?.value),
    0
  );
  const topRow = rows[0];
  const topViews = toInt(topRow?.metricValues?.[0]?.value);

  return {
    source: topRow?.dimensionValues?.[0]?.value || "Unknown",
    sharePercent: totalViews > 0 ? round((topViews / totalViews) * 100, 1) : 0,
  };
}

async function runTrafficTrendReport(
  analyticsClient: ReturnType<typeof getAnalyticsClient>,
  propertyId: string,
  dateRange: DateRange
) {
  const [response] = await analyticsClient.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [dateRange],
    dimensions: [{ name: "date" }],
    dimensionFilter: blogPathFilter(),
    metrics: [{ name: "screenPageViews" }],
    orderBys: [{ dimension: { dimensionName: "date" } }],
  });

  return (response.rows ?? []).map((row) => ({
    date: formatGaDate(row.dimensionValues?.[0]?.value || ""),
    views: toInt(row.metricValues?.[0]?.value),
  }));
}

async function runPostPerformanceReport(
  analyticsClient: ReturnType<typeof getAnalyticsClient>,
  propertyId: string,
  dateRange: DateRange
) {
  const [postMetricsResponse, sourceResponse] = await Promise.all([
    analyticsClient.runReport({
      property: `properties/${propertyId}`,
      dateRanges: [dateRange],
      dimensions: [{ name: "pagePath" }],
      dimensionFilter: blogPathFilter(),
      metrics: [
        { name: "screenPageViews" },
        { name: "userEngagementDuration" },
        { name: "bounceRate" },
      ],
      orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
      limit: 25,
    }),
    analyticsClient.runReport({
      property: `properties/${propertyId}`,
      dateRanges: [dateRange],
      dimensions: [{ name: "pagePath" }, { name: "sessionDefaultChannelGroup" }],
      dimensionFilter: blogPathFilter(),
      metrics: [{ name: "screenPageViews" }],
      orderBys: [
        { dimension: { dimensionName: "pagePath" } },
        { metric: { metricName: "screenPageViews" }, desc: true },
      ],
      limit: 250,
    }),
  ]);

  const [postMetrics] = postMetricsResponse;
  const [sourceMetrics] = sourceResponse;

  const topSourceByPath = new Map<string, string>();
  for (const row of sourceMetrics.rows ?? []) {
    const path = row.dimensionValues?.[0]?.value || "";
    const source = row.dimensionValues?.[1]?.value || "Unknown";

    if (!topSourceByPath.has(path)) {
      topSourceByPath.set(path, source);
    }
  }

  return (postMetrics.rows ?? []).map((row) => {
    const path = row.dimensionValues?.[0]?.value || "";
    const views = toInt(row.metricValues?.[0]?.value);
    const totalEngagementDuration = toFloat(row.metricValues?.[1]?.value);
    const bounceRatePercent = toFloat(row.metricValues?.[2]?.value) * 100;

    return {
      path,
      views,
      readTimeSeconds: views > 0 ? Math.round(totalEngagementDuration / views) : 0,
      bounceRatePercent: round(bounceRatePercent, 1),
      source: topSourceByPath.get(path) || "Unknown",
    };
  });
}

function blogPathFilter() {
  return {
    filter: {
      fieldName: "pagePath",
      stringFilter: { matchType: "BEGINS_WITH" as const, value: BLOG_PATH_PREFIX },
    },
  };
}

function slugLabelFromPath(path: string) {
  return path
    .replace(/^\/blog\/?/, "")
    .replace(/\/$/, "")
    .replace(/-/g, " ") || "blog";
}

function formatGaDate(value: string) {
  if (!/^\d{8}$/.test(value)) return value;

  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(4, 6)) - 1;
  const day = Number(value.slice(6, 8));

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month, day)));
}

function percentageDelta(current: number, previous: number) {
  if (previous === 0) return current > 0 ? 100 : 0;
  return round(((current - previous) / previous) * 100, 1);
}

function round(value: number, decimals: number) {
  return Number(value.toFixed(decimals));
}

function toInt(value: string | null | undefined) {
  return parseInt(value || "0", 10);
}

function toFloat(value: string | null | undefined) {
  return parseFloat(value || "0");
}
