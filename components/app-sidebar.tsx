"use client";

import {
  type LucideIcon,
  LayoutDashboard,
  Inbox,
  Settings,
  LogOut,
  Library,
  Blocks,
  Target,
  Activity,
  TrendingUp,
  Image as ImageIcon,
  Sprout,
  Globe,
  CreditCard,
  Users,
  Package,
  ChevronRight,
  Share2
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

export type Section = "Analytics" | "Content" | "Manage" | "Developer";

// Define your navigation items
const navItems: { title: string; url: string; icon: LucideIcon; section: Section }[] = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard, section: "Analytics" },
  { title: "Mail & Waitlist", url: "/mail-waitlist", icon: Inbox, section: "Analytics" },
  { title: "Blog Analytics", url: "/blog-analytics", icon: TrendingUp, section: "Analytics" },
  { title: "Usage Analytics", url: "/usage-analytics", icon: Activity, section: "Analytics" },
  { title: "Target", url: "/target", icon: Target, section: "Content" },
  { title: "Strategy", url: "/strategy", icon: Blocks, section: "Content" },
  { title: "Seed Playground", url: "/seed-playground", icon: Sprout, section: "Content" },
  { title: "Content Curation", url: "/content-curation", icon: Blocks, section: "Content" },
  { title: "Blogs", url: "/blogs", icon: Library, section: "Content" },
  { title: "Posts", url: "/posts", icon: Globe, section: "Content" },
  { title: "Connections", url: "/connections", icon: Share2, section: "Manage" },
  { title: "Image Playground", url: "/image-playground", icon: ImageIcon, section: "Content" },
  { title: "Plans", url: "/plans", icon: CreditCard, section: "Manage" },
  { title: "Users", url: "/users", icon: Users, section: "Manage" },
  { title: "Products", url: "/products", icon: Package, section: "Manage" },
  { title: "Usage Logs", url: "/usage-logs", icon: Activity, section: "Developer" },
];

const groupedNavItems = navItems.reduce((acc, item) => {
  if (!acc[item.section]) acc[item.section] = [];
  acc[item.section].push(item);
  return acc;
}, {} as Record<string, typeof navItems>);

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        router.push("/login");
        router.refresh();
      }
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 flex items-center px-4 border-b border-border group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:justify-center">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex aspect-square h-9 w-9 items-center justify-center rounded-xl bg-background border border-border shadow-sm shrink-0">
            <Image
              src="/logo.png"
              alt="Browsenote Logo"
              width={24}
              height={24}
              className="h-6 w-6 object-contain"
              priority
            />
          </div>
          <div className="flex flex-col gap-0.5 leading-none group-data-[collapsible=icon]:hidden">
            <span className="text-[13px] font-bold uppercase tracking-[0.1em] text-foreground">
              Browsenote
            </span>
            <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">
              Admin Console
            </span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {Object.entries(groupedNavItems).map(([section, items]) => (
          <Collapsible key={section} asChild defaultOpen className="group/collapsible">
            <SidebarGroup>
              <SidebarGroupLabel asChild>
                <CollapsibleTrigger className="flex w-full items-center cursor-pointer hover:bg-sidebar-accent/50 rounded-md transition-colors">
                  {section}
                  <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                </CollapsibleTrigger>
              </SidebarGroupLabel>
              <CollapsibleContent>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {items.map((item) => (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton asChild isActive={pathname === item.url} tooltip={item.title}>
                          <Link href={item.url}>
                            <item.icon />
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </CollapsibleContent>
            </SidebarGroup>
          </Collapsible>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={pathname === "/settings"} tooltip="Settings">
              <Link href="/settings">
                <Settings />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={handleLogout} tooltip="Logout">
              <LogOut />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
