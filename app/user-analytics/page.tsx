"use client";

import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"; // NEW IMPORT

// --- Mock Data ---
const subscribedUsers = [
  { id: 1, username: "johndoe", email: "john@example.com", joinDate: "2026-01-15", plan: "Monthly", totalPayment: "$15.00", tags: ["early-adopter"] },
  { id: 2, username: "sarahsmith", email: "sarah@example.com", joinDate: "2026-02-01", plan: "Lifetime", totalPayment: "$150.00", tags: ["power-user", "feedback-provider"] },
  { id: 3, username: "mike_dev", email: "mike@dev.com", joinDate: "2026-02-28", plan: "Monthly", totalPayment: "$15.00", tags: [] },
  { id: 4, username: "emily_r", email: "emily@test.com", joinDate: "2025-11-10", plan: "Lifetime", totalPayment: "$150.00", tags: ["beta-tester"] },
];

const trialUsers = [
  { id: 5, username: "newguy99", email: "newguy@gmail.com", joinDate: "2026-03-01", remainingDays: 10, tags: ["organic-search"] },
  { id: 6, username: "test_account", email: "test@company.com", joinDate: "2026-03-04", remainingDays: 13, tags: ["twitter-ad"] },
];

const allUsers = [...subscribedUsers, ...trialUsers];

export default function UserAnalyticsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const filterUsers = (users: any[]) => {
    return users.filter(user => 
      user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const filteredAll = filterUsers(allUsers);
  const filteredMonthly = filterUsers(subscribedUsers.filter(user => user.plan === "Monthly"));
  const filteredLifetime = filterUsers(subscribedUsers.filter(user => user.plan === "Lifetime"));
  const filteredTrial = filterUsers(trialUsers);

  const getCurrentCount = () => {
    switch (activeTab) {
      case "monthly": return filteredMonthly.length;
      case "lifetime": return filteredLifetime.length;
      case "trial": return filteredTrial.length;
      default: return filteredAll.length;
    }
  };

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <header>
          <h1 className="text-3xl font-bold tracking-tight">User Analytics</h1>
          <p className="text-sm text-muted-foreground mt-1">{20000} people used Browsenote</p>
        </header>

        {/* NEW: Top Statistics Row */}
        <section className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <StatCard title="Active Users" value="12,450" />
          <StatCard title="Paid Users" value="1,550" />
          <StatCard title="Active Trials" value="8,200" />
          <StatCard title="Trial Ended" value="2,700" />
          
          {/* Custom Conversion Card */}
          <Card className="bg-secondary/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Trial Conversion</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold tracking-tight">12.5%</div>
              <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground font-medium">
                <span>W: <span className="text-foreground">4.2%</span></span>
                <span>M: <span className="text-foreground">12.5%</span></span>
                <span>Y: <span className="text-foreground">18.1%</span></span>
              </div>
            </CardContent>
          </Card>
        </section>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 w-full sm:w-auto">
              <TabsList className="grid w-full sm:w-[400px] grid-cols-4">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="monthly">Monthly</TabsTrigger>
                <TabsTrigger value="lifetime">Lifetime</TabsTrigger>
                <TabsTrigger value="trial">Trial</TabsTrigger>
              </TabsList>
              
              <div className="text-sm text-muted-foreground font-medium px-3 py-1.5 rounded-md border border-border bg-card inline-flex items-center whitespace-nowrap">
                Total: <span className="text-foreground ml-1.5">{getCurrentCount()}</span>
              </div>
            </div>

            <div className="relative w-full sm:w-72 shrink-0">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search username or email..." 
                className="pl-9 bg-card" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <TabsContent value="all" className="space-y-4">
            <div className="rounded-md border border-border bg-card">
              <AllUsersTable data={filteredAll} />
            </div>
          </TabsContent>

          <TabsContent value="monthly" className="space-y-4">
            <div className="rounded-md border border-border bg-card">
              <SubscribedUsersTable data={filteredMonthly} />
            </div>
          </TabsContent>

          <TabsContent value="lifetime" className="space-y-4">
            <div className="rounded-md border border-border bg-card">
              <SubscribedUsersTable data={filteredLifetime} />
            </div>
          </TabsContent>

          <TabsContent value="trial" className="space-y-4">
            <div className="rounded-md border border-border bg-card">
              <TrialUsersTable data={filteredTrial} />
            </div>
          </TabsContent>
        </Tabs>

      </div>
    </div>
  );
}

// --- Reusable Table & Card Components ---

// NEW: Simple StatCard for the top grid
function StatCard({ title, value }: { title: string, value: string }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold tracking-tight">{value}</div>
      </CardContent>
    </Card>
  );
}

// ... Keep your AllUsersTable, SubscribedUsersTable, and TrialUsersTable exactly as they were ...
// --- Reusable Table Components ---

// NEW: All Users Table (Only commonly applicable columns)
function AllUsersTable({ data }: { data: any[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="w-16">UID</TableHead>
          <TableHead>Username</TableHead>
          <TableHead>Email ID</TableHead>
          <TableHead>Join Date</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Tags</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.length === 0 ? (
          <TableRow><TableCell colSpan={6} className="text-center py-4 text-muted-foreground">No users found.</TableCell></TableRow>
        ) : (
          data.map((user) => (
            <TableRow key={user.id}>
              <TableCell className="font-mono text-[10px] text-muted-foreground tabular-nums">
                {(user as any).uid || user.id}
              </TableCell>
              <TableCell className="font-medium">{user.username}</TableCell>
              <TableCell className="text-muted-foreground">{user.email}</TableCell>
              <TableCell>{user.joinDate}</TableCell>
              <TableCell>
                <Badge variant="outline" className="text-xs">
                  {user.plan || "Trial"} 
                </Badge>
              </TableCell>
              <TableCell className="space-x-1">
                {user.tags.length > 0 ? (
                  user.tags.map((tag: string) => (
                    <Badge key={tag} variant="secondary" className="text-xs font-normal">
                      {tag}
                    </Badge>
                  ))
                ) : (
                  <span className="text-muted-foreground text-xs">-</span>
                )}
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}

function SubscribedUsersTable({ data }: { data: any[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="w-16">UID</TableHead>
          <TableHead>Username</TableHead>
          <TableHead>Email ID</TableHead>
          <TableHead>Join Date</TableHead>
          <TableHead>Plan</TableHead>
          <TableHead>Total Payment</TableHead>
          <TableHead>Tags</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.length === 0 ? (
          <TableRow><TableCell colSpan={7} className="text-center py-4 text-muted-foreground">No users found.</TableCell></TableRow>
        ) : (
          data.map((user) => (
            <TableRow key={user.id}>
              <TableCell className="font-mono text-[10px] text-muted-foreground tabular-nums">
                {(user as any).uid || user.id}
              </TableCell>
              <TableCell className="font-medium">{user.username}</TableCell>
              <TableCell className="text-muted-foreground">{user.email}</TableCell>
              <TableCell>{user.joinDate}</TableCell>
              <TableCell>
                <Badge variant={user.plan === "Lifetime" ? "default" : "secondary"}>
                  {user.plan}
                </Badge>
              </TableCell>
              <TableCell>{user.totalPayment}</TableCell>
              <TableCell className="space-x-1">
                {user.tags.length > 0 ? (
                  user.tags.map((tag: string) => (
                    <Badge key={tag} variant="outline" className="text-xs font-normal text-muted-foreground">
                      {tag}
                    </Badge>
                  ))
                ) : (
                  <span className="text-muted-foreground text-xs">-</span>
                )}
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}

function TrialUsersTable({ data }: { data: any[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="w-16">UID</TableHead>
          <TableHead>Username</TableHead>
          <TableHead>Email ID</TableHead>
          <TableHead>Join Date</TableHead>
          <TableHead>Remaining Days</TableHead>
          <TableHead>Tags</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.length === 0 ? (
          <TableRow><TableCell colSpan={6} className="text-center py-4 text-muted-foreground">No users found.</TableCell></TableRow>
        ) : (
          data.map((user) => (
            <TableRow key={user.id}>
              <TableCell className="font-mono text-[10px] text-muted-foreground tabular-nums">
                {(user as any).uid || user.id}
              </TableCell>
              <TableCell className="font-medium">{user.username}</TableCell>
              <TableCell className="text-muted-foreground">{user.email}</TableCell>
              <TableCell>{user.joinDate}</TableCell>
              <TableCell>
                <span className={`font-medium ${user.remainingDays < 5 ? 'text-destructive' : 'text-emerald-500'}`}>
                  {user.remainingDays} days
                </span>
              </TableCell>
              <TableCell className="space-x-1">
                {user.tags.length > 0 ? (
                  user.tags.map((tag: string) => (
                    <Badge key={tag} variant="outline" className="text-xs font-normal text-muted-foreground">
                      {tag}
                    </Badge>
                  ))
                ) : (
                  <span className="text-muted-foreground text-xs">-</span>
                )}
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}