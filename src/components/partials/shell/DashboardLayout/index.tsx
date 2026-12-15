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
import AppBrand from "@/components/ui/complex/app/app-brand";
import { useCurrentThemeId } from "@/hooks/common/useTheme";
import { cn } from "@/lib/utils";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const [open, setOpen] = useState(false);
  const [sidebarHovered, setSidebarHovered] = useState(false);
  const [sidebarPinned, setSidebarPinned] = useState(false);
  const themeId = useCurrentThemeId();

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

  const isExpanded = sidebarPinned || sidebarHovered;

  return (
    <Inline overflow="hidden" height="svh" gap="none" align="stretch" fullWidth>
      <aside
        className={cn(
          "relative hidden shrink-0 md:block",
          sidebarPinned ? "w-70" : "w-14",
        )}
      >
        <div
          className={cn(
            "group/sidebar absolute left-0 top-0 z-1000 flex h-full flex-col overflow-hidden border-r border-bpim-border bg-bpim-surface transition-[width] duration-200 ease-in-out",
            sidebarPinned ? "w-70" : "w-14 hover:w-70 hover:shadow-xl",
          )}
          onMouseEnter={() => setSidebarHovered(true)}
          onMouseLeave={() => setSidebarHovered(false)}
        >
          <SidebarContent
            expanded={isExpanded}
            pinned={sidebarPinned}
            onTogglePin={togglePin}
          />
        </div>
      </aside>

      <Stack overflow="hidden" gap="none" grow>
        <header
          data-slot="app-header"
          className="flex h-16 shrink-0 items-center justify-between border-b border-bpim-border bg-bpim-surface px-4"
        >
          <Inline gap="xl" align="center">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  mdDisplay="hidden"
                  aria-label="Open Menu"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-70 border-r-bpim-border bg-bpim-surface p-0"
              >
                <SidebarContent
                  onClose={() => setOpen(false)}
                  expanded={true}
                />
              </SheetContent>
            </Sheet>

            <AppBrand label="BPIM2" themeId={themeId ?? "dark-blue"} />
          </Inline>

          <Inline gap="md" align="center">
            <NotificationBell />
            <AnnouncementBell />
            <UserMenu />
          </Inline>
        </header>

        <div className="relative flex-1 overflow-y-auto outline-none">
          <div className="mx-auto w-full max-w-full">{children}</div>
        </div>
      </Stack>
    </Inline>
  );
};

export default DashboardLayout;
