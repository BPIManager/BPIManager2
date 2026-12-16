"use client";

import { useEffect, useState } from "react";
import { safeGetItem, safeSetItem } from "@/utils/common/safeStorage";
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
  const [sidebarHovered, setSidebarHovered] = useState(false);
  const [sidebarPinned, setSidebarPinned] = useState(false);

  useEffect(() => {
    // localStorage は SSR で無いため、hydration 後にのみ読み込んでハイドレーションミスマッチを避ける。
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSidebarPinned(safeGetItem("sidebar-pinned") === "true");
  }, []);

  const togglePin = () => {
    const next = !sidebarPinned;
    setSidebarPinned(next);
    safeSetItem("sidebar-pinned", String(next));
  };

  return (
    <AppShell
      sidebarPinned={sidebarPinned}
      onSidebarHoverChange={setSidebarHovered}
      sidebar={
        <SidebarContent
          expanded={sidebarPinned || sidebarHovered}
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
              <Box
                asChild
                w={70}
                borderRColor="bpim-border"
                bg="bpim-surface"
                pad="none"
              >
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
