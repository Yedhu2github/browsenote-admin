"use client";

import type { ComponentType } from "react";
import { useMemo, useState } from "react";
import {
  Activity,
  Clock3,
  Database,
  Layers3,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type ProductUsage = {
  id: string;
  name: string;
  category: string;
  activeUsers: number;
  sessions: number;
  actions: number;
  avgMinutes: number;
  retention: string;
  topFeatures: { name: string; usage: number }[];
  trend: { label: string; activeUsers: number; actions: number }[];
};

const productUsageData: ProductUsage[] = [
  {
    id: "core",
    name: "Browsenote Core",
    category: "Knowledge Workspace",
    activeUsers: 3240,
    sessions: 12840,
    actions: 94500,
    avgMinutes: 26,
    retention: "72%",
    topFeatures: [
      { name: "Saved notes", usage: 24100 },
      { name: "Collections", usage: 18200 },
      { name: "Web capture", usage: 15700 },
      { name: "Highlights", usage: 9800 },
    ],
    trend: [
      { label: "Mon", activeUsers: 2650, actions: 12400 },
      { label: "Tue", activeUsers: 2740, actions: 12820 },
      { label: "Wed", activeUsers: 2890, actions: 13340 },
      { label: "Thu", activeUsers: 2960, actions: 13950 },
      { label: "Fri", activeUsers: 3100, actions: 14720 },
      { label: "Sat", activeUsers: 3180, actions: 15430 },
      { label: "Sun", activeUsers: 3240, actions: 15840 },
    ],
  },
  {
    id: "copilot",
    name: "Research Copilot",
    category: "AI Productivity",
    activeUsers: 1820,
    sessions: 6940,
    actions: 41200,
    avgMinutes: 19,
    retention: "64%",
    topFeatures: [
      { name: "Summaries", usage: 13200 },
      { name: "Topic extraction", usage: 9700 },
      { name: "Prompt runs", usage: 8600 },
      { name: "Draft generation", usage: 5400 },
    ],
    trend: [
      { label: "Mon", activeUsers: 1490, actions: 5220 },
      { label: "Tue", activeUsers: 1530, actions: 5510 },
      { label: "Wed", activeUsers: 1600, actions: 5760 },
      { label: "Thu", activeUsers: 1670, actions: 6010 },
      { label: "Fri", activeUsers: 1710, actions: 6250 },
      { label: "Sat", activeUsers: 1770, actions: 6590 },
      { label: "Sun", activeUsers: 1820, actions: 6860 },
    ],
  },
  {
    id: "image-studio",
    name: "Image Studio",
    category: "Creative Tools",
    activeUsers: 1180,
    sessions: 4350,
    actions: 22100,
    avgMinutes: 14,
    retention: "58%",
    topFeatures: [
      { name: "Image generations", usage: 7100 },
      { name: "Preset runs", usage: 5600 },
      { name: "Prompt edits", usage: 4900 },
      { name: "Exports", usage: 3200 },
    ],
    trend: [
      { label: "Mon", activeUsers: 920, actions: 2760 },
      { label: "Tue", activeUsers: 960, actions: 2920 },
      { label: "Wed", activeUsers: 1010, actions: 3070 },
      { label: "Thu", activeUsers: 1060, actions: 3250 },
      { label: "Fri", activeUsers: 1100, actions: 3380 },
      { label: "Sat", activeUsers: 1140, actions: 3520 },
      { label: "Sun", activeUsers: 1180, actions: 3670 },
    ],
  },
  {
    id: "api",
    name: "API Access",
    category: "Developer Platform",
    activeUsers: 760,
    sessions: 2890,
    actions: 68400,
    avgMinutes: 32,
    retention: "69%",
    topFeatures: [
      { name: "Read API calls", usage: 24100 },
      { name: "Write API calls", usage: 17800 },
      { name: "Webhook deliveries", usage: 14300 },
      { name: "Usage exports", usage: 5100 },
    ],
    trend: [
      { label: "Mon", activeUsers: 610, actions: 8700 },
      { label: "Tue", activeUsers: 640, actions: 9050 },
      { label: "Wed", activeUsers: 670, actions: 9410 },
      { label: "Thu", activeUsers: 700, actions: 9820 },
      { label: "Fri", activeUsers: 720, actions: 10160 },
      { label: "Sat", activeUsers: 740, actions: 10480 },
      { label: "Sun", activeUsers: 760, actions: 10780 },
    ],
  },
];

const productTotals = productUsageData.reduce(
  (totals, product) => {
    totals.activeUsers += product.activeUsers;
    totals.sessions += product.sessions;
    totals.actions += product.actions;
    return totals;
  },
  { activeUsers: 0, sessions: 0, actions: 0 }
);

export default function UsageAnalyticsPage() {
  const [selectedProductId, setSelectedProductId] = useState(productUsageData[0].id);

  const selectedProduct = useMemo(
    () =>
      productUsageData.find((product) => product.id === selectedProductId) ??
      productUsageData[0],
    [selectedProductId]
  );

  const comparisonData = productUsageData.map((product) => ({
    name: shortName(product.name),
    activeUsers: product.activeUsers,
    actions: product.actions,
  }));

  return (
    <div className="flex-1 w-full bg-background">
      <div className="mx-auto flex w-full max-w-7xl flex-col px-6 pb-10">
        <div className="rounded-[28px] border border-border/70 bg-gradient-to-br from-card via-card to-muted/30 px-6 py-8 shadow-sm md:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-4">
              <Badge variant="outline" className="rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.24em]">
                Product Usage Analytics
              </Badge>
              <div className="space-y-3">
                <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
                  Track usage for each Browsenote product from one analytics surface.
                </h1>
                <p className="max-w-2xl text-sm leading-6 text-muted-foreground md:text-base">
                  Monitor product-level active users, sessions, actions, retention, and top feature usage across the Browsenote suite.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {productUsageData.map((product) => (
                <Button
                  key={product.id}
                  type="button"
                  variant={selectedProduct.id === product.id ? "default" : "outline"}
                  onClick={() => setSelectedProductId(product.id)}
                >
                  {shortName(product.name)}
                </Button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <OverviewCard
              icon={Layers3}
              label="Products tracked"
              value={String(productUsageData.length)}
              hint="Browsenote product lines"
            />
            <OverviewCard
              icon={Activity}
              label="Total active users"
              value={formatNumber(productTotals.activeUsers)}
              hint="Across all products"
            />
            <OverviewCard
              icon={Clock3}
              label="Total sessions"
              value={formatNumber(productTotals.sessions)}
              hint="Suite-wide engagement"
            />
            <OverviewCard
              icon={Database}
              label="Tracked actions"
              value={formatNumber(productTotals.actions)}
              hint="Feature and workflow events"
            />
          </div>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
          <Card className="border-border/70">
            <CardHeader className="border-b border-border/70">
              <CardTitle>Products</CardTitle>
              <CardDescription>Select a product to inspect its usage trend and feature breakdown.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pt-6">
              {productUsageData.map((product) => {
                const isSelected = product.id === selectedProduct.id;

                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => setSelectedProductId(product.id)}
                    className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                      isSelected
                        ? "border-primary bg-primary/5"
                        : "border-border/70 bg-background hover:bg-muted/50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="font-medium">{product.name}</div>
                        <div className="text-xs text-muted-foreground">{product.category}</div>
                      </div>
                      <Badge variant="outline">{product.retention} retention</Badge>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
                      <Metric label="Users" value={formatNumber(product.activeUsers)} />
                      <Metric label="Sessions" value={formatNumber(product.sessions)} />
                      <Metric label="Actions" value={formatNumber(product.actions)} />
                    </div>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <StatCard title="Active users" value={formatNumber(selectedProduct.activeUsers)} description={selectedProduct.name} />
              <StatCard title="Sessions" value={formatNumber(selectedProduct.sessions)} description="Tracked user sessions" />
              <StatCard title="Actions" value={formatNumber(selectedProduct.actions)} description="Feature and workflow events" />
              <StatCard title="Avg. session length" value={`${selectedProduct.avgMinutes} min`} description={`${selectedProduct.retention} retention`} />
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <Card className="border-border/70">
                <CardHeader className="border-b border-border/70">
                  <CardTitle>{selectedProduct.name} usage trend</CardTitle>
                  <CardDescription>Daily active users and actions for the selected product.</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="h-[320px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={selectedProduct.trend}>
                        <defs>
                          <linearGradient id="activeUsersFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#fafafa" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#fafafa" stopOpacity={0.03} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#262626" />
                        <XAxis dataKey="label" stroke="#a3a3a3" axisLine={false} tickLine={false} />
                        <YAxis stroke="#a3a3a3" axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#171717",
                            borderColor: "#262626",
                            color: "#fafafa",
                            borderRadius: "8px",
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="activeUsers"
                          stroke="#fafafa"
                          fill="url(#activeUsersFill)"
                          strokeWidth={2.5}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/70">
                <CardHeader className="border-b border-border/70">
                  <CardTitle>Top features</CardTitle>
                  <CardDescription>Most-used features inside {selectedProduct.name}.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 pt-6">
                  {selectedProduct.topFeatures.map((feature) => (
                    <div key={feature.name} className="space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <div className="text-sm font-medium">{feature.name}</div>
                        <div className="text-sm text-muted-foreground">{formatNumber(feature.usage)}</div>
                      </div>
                      <div className="h-2 rounded-full bg-muted">
                        <div
                          className="h-2 rounded-full bg-primary"
                          style={{
                            width: `${(feature.usage / selectedProduct.topFeatures[0].usage) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
              <Card className="border-border/70">
                <CardHeader className="border-b border-border/70">
                  <CardTitle>Cross-product comparison</CardTitle>
                  <CardDescription>Compare active users across all Browsenote products.</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="h-[320px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={comparisonData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#262626" />
                        <XAxis dataKey="name" stroke="#a3a3a3" axisLine={false} tickLine={false} />
                        <YAxis stroke="#a3a3a3" axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#171717",
                            borderColor: "#262626",
                            color: "#fafafa",
                            borderRadius: "8px",
                          }}
                        />
                        <Bar dataKey="activeUsers" radius={[8, 8, 0, 0]} fill="#fafafa" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/70">
                <CardHeader className="border-b border-border/70">
                  <CardTitle>Product analytics table</CardTitle>
                  <CardDescription>Operational snapshot for each product in the suite.</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead>Product</TableHead>
                        <TableHead>Users</TableHead>
                        <TableHead>Sessions</TableHead>
                        <TableHead>Actions</TableHead>
                        <TableHead>Retention</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {productUsageData.map((product) => (
                        <TableRow key={product.id}>
                          <TableCell className="whitespace-normal">
                            <div className="space-y-1">
                              <div className="font-medium">{product.name}</div>
                              <div className="text-xs text-muted-foreground">{product.category}</div>
                            </div>
                          </TableCell>
                          <TableCell>{formatNumber(product.activeUsers)}</TableCell>
                          <TableCell>{formatNumber(product.sessions)}</TableCell>
                          <TableCell>{formatNumber(product.actions)}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{product.retention}</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function OverviewCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-background/80 p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="text-sm text-muted-foreground">{label}</div>
          <div className="text-2xl font-semibold">{value}</div>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border/70 bg-muted/40">
          <Icon className="size-5 text-muted-foreground" />
        </div>
      </div>
      <div className="mt-3 text-xs uppercase tracking-[0.18em] text-muted-foreground">
        {hint}
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string;
  description: string;
}) {
  return (
    <Card className="border-border/70">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-semibold tracking-tight">{value}</div>
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
      <div className="font-medium">{value}</div>
    </div>
  );
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

function shortName(name: string) {
  return name
    .replace("Browsenote ", "")
    .replace("Research ", "")
    .replace(" Access", "");
}
