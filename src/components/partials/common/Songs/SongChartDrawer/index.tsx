import Link from "next/link";
import { XIcon } from "lucide-react";
import SongChart from "@/components/partials/common/Songs/SongChart";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHandle,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { usePlaySide } from "@/hooks/songs/usePlaySide";
import type { ChartTarget } from "@/types/songs/chartTarget";
import { ticketOf } from "@/utils/songs/laneLayout";
import Text from "@/components/ui/complex/typography/text";

interface SongChartDrawerProps {
  target: ChartTarget | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** 譜面を画面の下から開くドロワー。譜面を横に動かせるよう、上のつまみだけで閉じる動きをする */
function SongChartDrawer({ target, open, onOpenChange }: SongChartDrawerProps) {
  const [side] = usePlaySide();
  const shownTicket =
    target?.ticket ?? (target?.pattern && ticketOf(target.pattern, side));
  return (
    <Drawer
      open={open && target !== null}
      onOpenChange={onOpenChange}
      handleOnly
      repositionInputs={false}
    >
      <DrawerContent
        overlayClassName="z-1006"
        className="z-1007 data-[vaul-drawer-direction=bottom]:mt-0 data-[vaul-drawer-direction=bottom]:h-[92svh] data-[vaul-drawer-direction=bottom]:max-h-[92svh]"
      >
        {target && (
          <>
            <DrawerHandle />
            <DrawerHeader className="flex-row items-center gap-3 py-3 text-left group-data-[vaul-drawer-direction=bottom]/drawer-content:text-left">
              <DrawerTitle className="min-w-0 flex-1 truncate font-bold">
                {target.title}{" "}
                <Text variant="inherit" color="muted">
                  [{target.difficulty.charAt(0)}]
                </Text>
              </DrawerTitle>
              <DrawerDescription className="sr-only">
                譜面と、要素ごとの強い区間
              </DrawerDescription>
              {shownTicket && (
                <Text variant="strong" tracking="widest" family="mono" noShrink>
                  {shownTicket}
                </Text>
              )}
              {target.songId !== null && (
                <Link
                  href={`/songs/${target.songId}/chart`}
                  className="shrink-0 rounded-md px-2 py-1 text-xs font-bold text-bpim-primary transition-colors hover:bg-bpim-primary/10 focus-visible:outline-2 focus-visible:outline-bpim-primary"
                >
                  楽曲ページ
                </Link>
              )}
              <DrawerClose asChild>
                <Button variant="ghost" size="icon-sm" aria-label="閉じる">
                  <XIcon />
                </Button>
              </DrawerClose>
            </DrawerHeader>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-6">
              <SongChart
                songId={target.songId}
                textage={target.textage}
                difficulty={target.difficulty}
                element={target.element}
                measure={target.measure}
                pattern={target.pattern}
                ticket={target.ticket}
              />
            </div>
          </>
        )}
      </DrawerContent>
    </Drawer>
  );
}

export default SongChartDrawer;
