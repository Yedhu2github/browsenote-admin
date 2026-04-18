"use client";

import { usePathname } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { CollectModeProvider } from "@/components/collect-mode-context";

export function ClientLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/login";

  // If we are on the login page, just return the content without the sidebar wrapper
  if (isLoginPage) {
    return <main className="flex-1">{children}</main>;
  }

  // Otherwise, render the full admin dashboard layout
  return (
    <CollectModeProvider>
      <SidebarProvider>
        <AppSidebar />
        <main className="flex-1 overflow-y-auto">
          <div className="flex h-16 items-center px-4 border-b border-border mb-4">
            <SidebarTrigger />
          </div>
          {children}
        </main>
      </SidebarProvider>
    </CollectModeProvider>
  );
}