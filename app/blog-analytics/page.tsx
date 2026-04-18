"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Flame, Loader2, TrendingDown, TrendingUp } from "lucide-react";

type BlogAnalyticsPayload = {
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

const PIE_COLORS = ["#fafafa", "#d4d4d4", "#a3a3a3", "#737373", "#404040"];

export default function BlogAnalyticsPage() {
  const [data, setData] = useState<BlogAnalyticsPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadAnalytics() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch("/api/blog-analytics", { cache: "no-store" });
        const payload = (await response.json()) as BlogAnalyticsPayload | { error: string };

        if (!response.ok || "error" in payload) {
          throw new Error("error" in payload ? payload.error : "Failed to load analytics");
        }

        if (!cancelled) {
          setData(payload);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : "Failed to load analytics");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadAnalytics();

    return () => {
      cancelled = true;
    };
  }, []);

  const top10PercentThreshold = useMemo(() => {
    if (!data || data.postPerformance.length === 0) return 0;
    const sortedViews = data.postPerformance
      .map((post) => post.views)
      .sort((left, right) => right - left);
    const index = Math.max(0, Math.floor(sortedViews.length * 0.1) - 1);
    return sortedViews[index] ?? 0;
  }, [data]);

  if (loading) {
    return (
      <div className="p-8">
        <div className="mx-auto flex max-w-7xl items-center justify-center rounded-2xl border border-border bg-card/40 py-24 text-muted-foreground">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Loading blog analytics...
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8">
        <div className="mx-auto max-w-7xl rounded-2xl border border-destructive/30 bg-destructive/5 p-6">
          <h1 className="text-xl font-semibold">Blog analytics unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {error || "Unable to load GA4 blog analytics."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">
            Blog & Content Performance
          </h1>
          <p className="text-sm text-muted-foreground mt-1 font-medium">
            Total Blog Views (Last 30 Days): {formatNumber(data.summary.totalViews)} &nbsp;|&nbsp; Engagement Rate: {data.summary.engagementRatePercent.toFixed(1)}%
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            title="Total Pageviews"
            value={formatNumber(data.summary.totalViews)}
            trend={formatPercentDelta(data.summary.totalViewsDeltaPercent)}
            isPositive={data.summary.totalViewsDeltaPercent >= 0}
            description="Vs previous 30 days"
          />
          <StatCard
            title="Avg. Read Time"
            value={formatSeconds(data.summary.avgReadTimeSeconds)}
            trend={formatSecondsDelta(data.summary.avgReadTimeDeltaSeconds)}
            isPositive={data.summary.avgReadTimeDeltaSeconds >= 0}
            description="Vs previous 30 days"
          />
          <StatCard
            title="Top Traffic Source"
            value={data.summary.topTrafficSource.source}
            trend={`${data.summary.topTrafficSource.sharePercent.toFixed(1)}%`}
            isPositive={true}
            description="Share of total blog traffic"
            isPercentageIcon={true}
          />
        </section>

        <div className="space-y-6">
          <Card className="border-border bg-card/50">
            <CardHeader>
              <CardTitle className="text-xl">Traffic Trends</CardTitle>
              <CardDescription>Daily pageviews for the last 30 days</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={data.trafficTrend}
                    margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#262626" />
                    <XAxis
                      dataKey="date"
                      stroke="#a3a3a3"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      dy={10}
                    />
                    <YAxis stroke="#a3a3a3" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#171717",
                        borderColor: "#262626",
                        color: "#fafafa",
                        borderRadius: "8px",
                      }}
                      itemStyle={{ color: "#fafafa", fontWeight: 500 }}
                      labelStyle={{ color: "#a3a3a3", marginBottom: "4px" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="views"
                      name="Pageviews"
                      stroke="#fafafa"
                      strokeWidth={3}
                      dot={false}
                      activeDot={{ r: 6, fill: "#fafafa", strokeWidth: 0 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-border bg-card/50">
              <CardHeader>
                <CardTitle className="text-xl">Views by Topic</CardTitle>
                <CardDescription>Top 5 blog paths by total traffic</CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center">
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.viewsByTopic}
                        cx="50%"
                        cy="50%"
                        innerRadius={70}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="views"
                        stroke="none"
                      >
                        {data.viewsByTopic.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#171717",
                          borderColor: "#262626",
                          color: "#fafafa",
                          borderRadius: "8px",
                        }}
                        itemStyle={{ color: "#fafafa", fontWeight: 500 }}
                        formatter={(value, _name, item) => {
                          const numericValue = typeof value === "number" ? value : Number(value);
                          const total = data.viewsByTopic.reduce((sum, entry) => sum + entry.views, 0);
                          const percent = total > 0 ? ((numericValue / total) * 100).toFixed(1) : "0.0";
                          return [`${formatNumber(numericValue)} views (${percent}%)`, item.payload.name];
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card/50">
              <CardHeader>
                <CardTitle className="text-xl">Engagement by Topic</CardTitle>
                <CardDescription>Top 5 blog paths by average read time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.engagementByTopic}
                      layout="vertical"
                      margin={{ top: 5, right: 10, left: 40, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#262626" />
                      <XAxis type="number" stroke="#a3a3a3" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis
                        dataKey="name"
                        type="category"
                        stroke="#a3a3a3"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        width={120}
                        tickFormatter={(label) =>
                          label.length > 18 ? `${label.substring(0, 18)}...` : label
                        }
                      />
                      <Tooltip
                        cursor={{ fill: "#262626" }}
                        contentStyle={{
                          backgroundColor: "#171717",
                          borderColor: "#262626",
                          color: "#fafafa",
                          borderRadius: "8px",
                        }}
                        formatter={(value) => {
                          const numericValue = typeof value === "number" ? value : Number(value);
                          return [formatSeconds(numericValue), "Avg Read Time"];
                        }}
                      />
                      <Bar dataKey="readTime" fill="#fafafa" radius={[0, 4, 4, 0]} barSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="border-border bg-card/50">
          <CardHeader>
            <CardTitle className="text-xl">Individual Post Performance</CardTitle>
            <CardDescription>Detailed GA4 metrics per blog path</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="w-[320px]">Topic / URL Path</TableHead>
                  <TableHead className="text-right">Pageviews</TableHead>
                  <TableHead className="text-right">Avg. Read Time</TableHead>
                  <TableHead className="text-right">Bounce Rate</TableHead>
                  <TableHead className="text-right">Primary Source</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.postPerformance.map((post) => (
                  <TableRow key={post.path} className="border-border border-b last:border-0 hover:bg-muted/50">
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2 whitespace-normal">
                        <span>{post.path}</span>
                        {post.views >= top10PercentThreshold && top10PercentThreshold > 0 ? (
                          <Badge variant="secondary" className="bg-orange-500/10 text-orange-500 hover:bg-orange-500/20 border-0 px-1.5 py-0.5">
                            <Flame className="w-3 h-3 mr-1" />
                            Top 10%
                          </Badge>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{formatNumber(post.views)}</TableCell>
                    <TableCell className="text-right">{formatSeconds(post.readTimeSeconds)}</TableCell>
                    <TableCell className="text-right">{post.bounceRatePercent.toFixed(1)}%</TableCell>
                    <TableCell className="text-right">{post.source}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  trend,
  isPositive,
  description,
  isPercentageIcon = false,
}: {
  title: string;
  value: string;
  trend: string;
  isPositive: boolean;
  description: string;
  isPercentageIcon?: boolean;
}) {
  return (
    <Card className="border-border">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-4xl font-bold tracking-tight">{value}</div>
        <div className="flex items-center justify-between mt-3">
          <p className="text-xs text-muted-foreground">{description}</p>
          <div
            className={`flex items-center text-xs font-medium ${
              isPercentageIcon ? "text-blue-400" : isPositive ? "text-emerald-500" : "text-destructive"
            }`}
          >
            {!isPercentageIcon && (
              isPositive ? <TrendingUp className="mr-1 h-3 w-3" /> : <TrendingDown className="mr-1 h-3 w-3" />
            )}
            {trend}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

function formatSeconds(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs.toString().padStart(2, "0")}s`;
}

function formatPercentDelta(value: number) {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(1)}%`;
}

function formatSecondsDelta(value: number) {
  const sign = value >= 0 ? "+" : "-";
  return `${sign}${formatSeconds(Math.abs(value))}`;
}
