"use client";

import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp, TrendingDown } from "lucide-react";

// --- Mock Time Series Data ---
const weeklyData = [
  { name: "Mon", revenue: 120 },
  { name: "Tue", revenue: 150 },
  { name: "Wed", revenue: 180 },
  { name: "Thu", revenue: 140 },
  { name: "Fri", revenue: 210 },
  { name: "Sat", revenue: 250 },
  { name: "Sun", revenue: 310 },
];

const monthlyData = [
  { name: "Week 1", revenue: 850 },
  { name: "Week 2", revenue: 1200 },
  { name: "Week 3", revenue: 1050 },
  { name: "Week 4", revenue: 1400 },
];

const yearlyData = [
  { name: "Jan", revenue: 4200 },
  { name: "Feb", revenue: 4800 },
  { name: "Mar", revenue: 5100 },
  { name: "Apr", revenue: 4900 },
  { name: "May", revenue: 5800 },
  { name: "Jun", revenue: 6200 },
  { name: "Jul", revenue: 7100 },
  { name: "Aug", revenue: 7500 },
  { name: "Sep", revenue: 8100 },
  { name: "Oct", revenue: 8500 },
  { name: "Nov", revenue: 9200 },
  { name: "Dec", revenue: 10500 },
];

export default function RevenueAnalyticsPage() {
  const [timeframe, setTimeframe] = useState("monthly");

  // Determine which data and trend to show based on the active tab
  const getChartData = () => {
    switch (timeframe) {
      case "weekly":
        return {
          data: weeklyData,
          trend: "+12.5%",
          isPositive: true,
          amount: "$1,360.00",
        };
      case "yearly":
        return {
          data: yearlyData,
          trend: "+145.2%",
          isPositive: true,
          amount: "$81,800.00",
        };
      case "monthly":
      default:
        return {
          data: monthlyData,
          trend: "+8.2%",
          isPositive: true,
          amount: "$4,500.00",
        };
    }
  };

  const currentView = getChartData();

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">
            Revenue Analytics
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Detailed breakdown of your financial performance.
          </p>
        </header>

        {/* Top Massive Stat Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            title="Total Revenue"
            value="$18,450.00"
            trend="+15.2%"
            isPositive={true}
            description="Lifetime total earnings"
          />
          <StatCard
            title="Monthly Recurring (MRR)"
            value="$1,250.00"
            trend="+4.1%"
            isPositive={true}
            description="From active subscriptions"
          />
          <StatCard
            title="Lifetime Plan Revenue"
            value="$4,500.00"
            trend="-2.4%"
            isPositive={false}
            description="One-time lifetime purchases"
          />
        </section>

        {/* Time Series Analytics Section */}
        <Card className="border-border bg-card/50">
          <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0 pb-6">
            <div>
              <CardTitle className="text-xl">Revenue Overview</CardTitle>
              <CardDescription>
                Showing {timeframe} performance metrics
              </CardDescription>
            </div>

            {/* The Tab Buttons for the Chart */}
            <Tabs
              value={timeframe}
              onValueChange={setTimeframe}
              className="w-full sm:w-auto"
            >
              <TabsList className="grid w-full sm:w-[300px] grid-cols-3">
                <TabsTrigger value="weekly">Weekly</TabsTrigger>
                <TabsTrigger value="monthly">Monthly</TabsTrigger>
                <TabsTrigger value="yearly">Yearly</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>

          <CardContent>
            {/* Dynamic Metric Display above the chart */}
            <div className="flex items-baseline gap-4 mb-6">
              <h2 className="text-4xl font-bold tracking-tight">
                {currentView.amount}
              </h2>
              <div
                className={`flex items-center text-sm font-medium ${currentView.isPositive ? "text-emerald-500" : "text-destructive"}`}
              >
                {currentView.isPositive ? (
                  <TrendingUp className="mr-1 h-4 w-4" />
                ) : (
                  <TrendingDown className="mr-1 h-4 w-4" />
                )}
                {currentView.trend}
              </div>
            </div>

            {/* The Line Chart */}
            <div className="h-[400px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={currentView.data}
                  margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
                >
                  {/* Subtle dark gray for the grid lines */}
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#262626"
                  />

                  {/* Muted gray for the axis text */}
                  <XAxis
                    dataKey="name"
                    stroke="#a3a3a3"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    dy={10}
                  />
                  <YAxis
                    stroke="#a3a3a3"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `$${value}`}
                  />

                  {/* Dark theme tooltip */}
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#171717",
                      borderColor: "#262626",
                      color: "#fafafa",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.5)",
                    }}
                    itemStyle={{ color: "#fafafa", fontWeight: 500 }}
                    labelStyle={{ color: "#a3a3a3", marginBottom: "4px" }}
                    formatter={(value: any) => [`$${value}`, "Revenue"]}
                  />

                  {/* Bright white line for maximum contrast */}
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#fafafa"
                    strokeWidth={3}
                    dot={{
                      r: 4,
                      fill: "#171717",
                      strokeWidth: 2,
                      stroke: "#fafafa",
                    }}
                    activeDot={{ r: 6, fill: "#fafafa", strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Reusable Stat Card Component
function StatCard({
  title,
  value,
  trend,
  isPositive,
  description,
}: {
  title: string;
  value: string;
  trend: string;
  isPositive: boolean;
  description: string;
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
            className={`flex items-center text-xs font-medium ${isPositive ? "text-emerald-500" : "text-destructive"}`}
          >
            {isPositive ? (
              <TrendingUp className="mr-1 h-3 w-3" />
            ) : (
              <TrendingDown className="mr-1 h-3 w-3" />
            )}
            {trend}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
