"use client";

import { useState } from "react";
import {
  useSidebarHovered,
  useSidebarPinned,
} from "@/hooks/common/useSidebarState";
import { Menu } from "lucide-react";
import SidebarContent from "@/components/partials/common/Sidebar";
import NotificationBell from "@/components/partials/common/Notifications";
import AnnouncementBell from "@/components/partials/common/Announcements";
import UserMenu from "@/components/partials/common/UserMenu";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import AppShell, {
  AppHeader,
} from "@/components/ui/complex/layout/app-shell/app-shell";
import Box from "@/components/ui/complex/layout/box/box";

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const [open, setOpen] = useState(false);
  const [sidebarHovered, sidebarRef] = useSidebarHovered();
  const [sidebarPinned, setSidebarPinned] = useSidebarPinned();

  const sidebarOpen = sidebarPinned || sidebarHovered;

  const togglePin = () => setSidebarPinned(!sidebarPinned);

  return (
    <AppShell
      sidebarPinned={sidebarPinned}
      sidebarOpen={sidebarOpen}
      sidebarRef={sidebarRef}
      sidebar={
        <SidebarContent
          expanded={sidebarOpen}
          pinned={sidebarPinned}
          onTogglePin={togglePin}
        />
      }
      header={
        <AppHeader
          menu={
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Box asChild display={{ md: "hidden" }}>
                  <Button variant="ghost" size="icon" aria-label="Open Menu">
                    <Box as={Menu} h={5} w={5} />
                  </Button>
                </Box>
              </SheetTrigger>
              <Box asChild w={70}>
                <SheetContent side="left">
                  <SidebarContent
                    onClose={() => setOpen(false)}
                    expanded={true}
                  />
                </SheetContent>
              </Box>
            </Sheet>
          }
          actions={
            <>
              <NotificationBell />
              <AnnouncementBell />
              <UserMenu />
            </>
          }
        />
      }
    >
      {children}
    </AppShell>
  );
};

export default DashboardLayout;
