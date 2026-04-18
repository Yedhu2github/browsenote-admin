"use client";
import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import {
  Mail,
  Users,
  UserMinus,
  Download,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

// --- Mock Time Series Data ---
const waitlistGrowth = [
  { name: "Jan", count: 120, prev: 100 },
  { name: "Feb", count: 450, prev: 120 },
  { name: "Mar", count: 800, prev: 450 },
  { name: "Apr", count: 1500, prev: 800 },
  { name: "May", count: 3200, prev: 1500 },
  { name: "Jun", count: 5400, prev: 3200 },
  { name: "Jul", count: 8200, prev: 5400 },
];
const newsletterGrowth = [
  { name: "Jan", count: 80,},
  { name: "Feb", count: 210,prev:80 },
  { name: "Mar", count: 400,prev:210 },
  { name: "Apr", count: 950,prev:400 },
  { name: "May", count: 1800,prev:950 },
  { name: "Jun", count: 2900,prev:1800 },
  { name: "Jul", count: 4500 ,prev:2900},
];

// --- Mock Table Data ---
const mailingListData = [
  {
    id: 1,
    email: "alex@example.com",
    joined: "2026-03-05",
    status: "Waitlist",
    source: "Blog Post",
  },
  {
    id: 2,
    email: "sarah.j@company.com",
    joined: "2026-03-04",
    status: "Newsletter",
    source: "Landing Page",
  },
  {
    id: 3,
    email: "mike99@gmail.com",
    joined: "2026-03-04",
    status: "Waitlist",
    source: "Twitter",
  },
  {
    id: 4,
    email: "design_pro@studio.net",
    joined: "2026-03-02",
    status: "Unsubscribed",
    source: "Landing Page",
  },
  {
    id: 5,
    email: "indie_dev@startup.io",
    joined: "2026-03-01",
    status: "Waitlist",
    source: "Blog Post",
  },
];

export default function MailWaitlistPage() {
  const [chartView, setChartView] = useState("waitlist");
  const monthlyWeeklyGrowth = [
  { name: 'Week 1', count: 1200, prev: 800 },
  { name: 'Week 2', count: 2800, prev: 1200 },
  { name: 'Week 3', count: 4600, prev: 2800 },
  { name: 'Week 4', count: 8200, prev: 4600 },
];
 const currentWeekDailyAcquisition = [
  { name: 'Mon', count: 42, prev: 38 },
  { name: 'Tue', count: 55, prev: 42 },
  { name: 'Wed', count: 89, prev: 55 },
  { name: 'Thu', count: 64, prev: 89 },
  { name: 'Fri', count: 72, prev: 64 },
  { name: 'Sat', count: 35, prev: 72 },
  { name: 'Sun', count: 28, prev: 35 },
];
  // --- Search & Pagination State ---
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5; // You can change this to 10 or 20 later

  // 1. Filter the data based on search
  const filteredData = mailingListData.filter((user) =>
    user.email.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // 2. Calculate Pagination
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredData.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const currentChartData =
    chartView === "waitlist" ? waitlistGrowth : newsletterGrowth;
  const chartColor = chartView === "waitlist" ? "#fafafa" : "#a3a3a3";

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Mail & Waitlist
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Track your audience growth and pre-launch interest.
            </p>
          </div>
          {/* Suggestion: Export Button for mailing tools like loops.so or resend */}
          <Button variant="outline" className="shrink-0">
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </header>

        {/* Top Statistics Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            title="Total on Waitlist"
            value="8,200"
            icon={<Users className="h-4 w-4 text-muted-foreground" />}
            trend="+400 this week"
          />
          {/* <StatCard
            title="Newsletter Subscribers"
            value="4,500"
            icon={<Mail className="h-4 w-4 text-muted-foreground" />}
            trend="+150 this week"
          /> */}
          <StatCard
            title="Unsubscribed"
            value="124"
            icon={<UserMinus className="h-4 w-4 text-muted-foreground" />}
            trend="1.5% churn rate"
          />
          <StatCard
            title="Bounced"
            value="124"
            icon={<UserMinus className="h-4 w-4 text-muted-foreground" />}
            trend="1.5% churn rate"
          />
        </section>
       <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
  
  {/* Left: Monthly Growth (By Weeks) */}
  <Card className="border-border bg-card/50">
    <CardHeader>
      <CardTitle className="text-lg">Monthly Growth</CardTitle>
      <CardDescription>Cumulative users by week</CardDescription>
    </CardHeader>
    <CardContent>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={monthlyWeeklyGrowth}>
            <defs>
              <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#fafafa" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#fafafa" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#262626" />
            <XAxis dataKey="name" stroke="#a3a3a3" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#a3a3a3" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area 
              type="monotone" 
              dataKey="count" 
              stroke="#fafafa" 
              strokeWidth={3} 
              fill="url(#colorCount)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </CardContent>
  </Card>

  {/* Right: Current Week (By Days) */}
  <Card className="border-border bg-card/50">
    <CardHeader>
      <CardTitle className="text-lg">Previous Week</CardTitle>
      <CardDescription>New signups per day</CardDescription>
    </CardHeader>
    <CardContent>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={currentWeekDailyAcquisition}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#262626" />
            <XAxis dataKey="name" stroke="#a3a3a3" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#a3a3a3" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip />} cursor={{fill: '#262626', opacity: 0.4}} />
            <Bar 
              dataKey="count" 
              fill="#fafafa" 
              radius={[4, 4, 0, 0]} 
              barSize={32}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </CardContent>
  </Card>

</section>
        {/* Time Series Analytics Section */}
        <Card className="border-border bg-card/50">
          <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0 pb-6">
            <div>
              <CardTitle className="text-xl">Growth Analytics</CardTitle>
              <CardDescription>
                Visualizing your {chartView} acquisitions over time.
              </CardDescription>
            </div>

            <Tabs
              value={chartView}
              onValueChange={setChartView}
              className="w-full sm:w-auto"
            >
              <TabsList className="grid w-full sm:w-[250px] grid-cols-2">
                <TabsTrigger value="waitlist">Waitlist</TabsTrigger>
                <TabsTrigger value="newsletter">Newsletter</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>

          <CardContent>
            {/* Using an AreaChart here instead of a LineChart for variety and a "filled" growth look */}
            <div className="h-[350px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={currentChartData}
                  margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor={chartColor}
                        stopOpacity={0.3}
                      />
                      <stop
                        offset="95%"
                        stopColor={chartColor}
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#262626"
                  />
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
                  />
                  <Tooltip content={<CustomTooltip />} />

                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke={chartColor}
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorCount)"
                  />
                </AreaChart>
                 
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <CardTitle>Recent Signups</CardTitle>
              <div className="mt-2">
                <CardDescription>
                  Search and manage your mailing lists.
                </CardDescription>
              </div>
            </div>

            {/* Search Bar */}
            <div className="relative w-full md:w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search emails..."
                className="pl-9 bg-background"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1); // Reset to page 1 on search
                }}
              />
            </div>
          </CardHeader>

          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-16">UID</TableHead>
                  <TableHead>Email Address</TableHead>
                  <TableHead>Joined Date</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedData.length > 0 ? (
                  paginatedData.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-mono text-[10px] text-muted-foreground tabular-nums">
                        {(user as any).uid || user.id}
                      </TableCell>
                      <TableCell className="font-medium">
                        {user.email}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {user.joined}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {user.source}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            user.status === "Waitlist" ? "default" : "secondary"
                          }
                        >
                          {user.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No users found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>

            {/* Pagination Controls */}
            <div className="flex items-center justify-between space-x-2 py-4">
              <div className="text-sm text-muted-foreground">
                Showing {startIndex + 1} to{" "}
                {Math.min(startIndex + itemsPerPage, filteredData.length)} of{" "}
                {filteredData.length} users
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="text-sm font-medium">
                  Page {currentPage} of {totalPages || 1}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages || totalPages === 0}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Reusable Stat Card
function StatCard({
  title,
  value,
  trend,
  icon,
}: {
  title: string;
  value: string;
  trend: string;
  icon: React.ReactNode;
}) {
  return (
    <Card className="border-border">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold tracking-tight">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">{trend}</p>
      </CardContent>
    </Card>
  );
}
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const current = payload[0].value;
    const prev = payload[0].payload.prev || 0;
    const diff = current - prev;
    const isPositive = diff >= 0;

    return (
      <div className="bg-neutral-900 border border-neutral-800 p-3 rounded-lg shadow-xl">
        <p className="text-xs text-neutral-400 mb-1">{label}</p>
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-medium text-neutral-50">Total:</span>
            <span className="text-sm font-bold text-neutral-50">
              {current.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-neutral-800 pt-1 mt-1">
            <span className="text-[10px] uppercase tracking-wider text-neutral-500">
              Growth:
            </span>
            <span
              className={`text-[11px] font-bold ${isPositive ? "text-emerald-500" : "text-red-500"}`}
            >
              {isPositive ? `+${diff.toLocaleString()}` : diff.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};
