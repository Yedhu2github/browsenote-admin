"use client";

import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  CircleDollarSign, 
  Mail, 
  Settings, 
  LogOut, 
  Menu,
  ChevronLeft
} from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

// Mock Data for Charts
const audienceData = [
  { name: 'Email Subscribers', value: 4500 },
  { name: 'Waitlist Members', value: 8200 },
];

const subscriberData = [
  { name: 'Lifetime Users', value: 300 },
  { name: 'Monthly Users', value: 1250 },
];

// Using CSS variables to tie into shadcn's theming
const COLORS =['#a3a3a3', '#fafafa']; 

export default function AdminDashboard() {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="flex h-screen w-full bg-background text-foreground font-sans">
      
      

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          
          <header>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="mt-3 text-sm text-muted-foreground mt-1">Currently {3} blogs published</p>
          </header>

          {/* Top Priority Financial Stats
          <section>
            <h2 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider">Financials</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <StatCard title="Total Revenue" value="$18,450.00" trend="+15% this month" highlighted />
              <StatCard title="MRR" value="$1,250.00" trend="+$150 this month" highlighted />
              <StatCard title="Lifetime Payments" value="$4,500.00" trend="+3 new" highlighted />
            </div>
          </section> */}

          {/* User & Waitlist Stats Grid */}
          <section>
            <h2 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider">Audience & Users</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <StatCard title="Total waitlist members" value="0" trend="+12% this week" />
              <StatCard title="Pageviews" value="1,550" trend="+5% this month" />
              <StatCard title="Blog Bounce rate" value="300" trend="+2 new" />
              {/* <StatCard title="Monthly Subscribed" value="1,250" trend="+8% this month" />
              <StatCard title="Update Subscribers" value="4,500" trend="+150 this week" />
              <StatCard title="Waitlist Members" value="8,200" trend="+400 this week" /> */}
            </div>
          </section>

          {/* Charts Section */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            
            {/* Chart 1: Audience Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">Traffic Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={audienceData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {audienceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', borderRadius: '8px' }}
                        itemStyle={{ color: 'hsl(var(--foreground))' }}
                      />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Chart 2: Paid User Split */}
            {/* <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">Subscriber Split</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={subscriberData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {subscriberData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', borderRadius: '8px' }}
                        itemStyle={{ color: 'hsl(var(--foreground))' }}
                      />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card> */}

          </section>
        </div>
      </main>
    </div>
  );
}

``

function StatCard({ title, value, trend, highlighted = false }: { title: string, value: string, trend: string, highlighted?: boolean }) {
  return (
    <Card className={highlighted ? "bg-secondary/50 border-border/80 shadow-sm" : ""}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className={`text-sm font-medium ${highlighted ? 'text-foreground' : 'text-muted-foreground'}`}>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold tracking-tight">{value}</div>
        <p className={`text-xs mt-1 ${trend.startsWith('+') ? 'text-emerald-500' : 'text-muted-foreground'}`}>
          {trend}
        </p>
      </CardContent>
    </Card>
  );
}