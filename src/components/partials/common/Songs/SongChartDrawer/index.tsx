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
import Box from "@/components/ui/complex/layout/box/box";
import Text from "@/components/ui/complex/layout/box/text";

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
      <Box asChild z={1007}>
        <DrawerContent overlayClassName="z-1006" tall>
          {target && (
            <>
              <DrawerHandle />
              <DrawerHeader row>
                <Box asChild minW={0} flex={1} truncate textStyle="strong">
                  <DrawerTitle>
                    {target.title}{" "}
                    <Text tone="muted">[{target.difficulty.charAt(0)}]</Text>
                  </DrawerTitle>
                </Box>
                <Box asChild srOnly>
                  <DrawerDescription>
                    譜面と、要素ごとの強い区間
                  </DrawerDescription>
                </Box>
                {shownTicket && (
                  <Text shrink={0} textStyle="heading" numeric tone="default">
                    {shownTicket}
                  </Text>
                )}
                {target.songId !== null && (
                  <Box
                    asChild
                    shrink={0}
                    rounded="md"
                    padX="sm"
                    padY="xs"
                    textStyle="bodyStrong"
                    tone="primary"
                    transition="colors"
                    _hover={{ bg: "bpim-primary/10" }}
                    _focusVisible={{ outline: 2, outlineColor: "bpim-primary" }}
                  >
                    <Link href={`/songs/${target.songId}/chart`}>
                      楽曲ページ
                    </Link>
                  </Box>
                )}
                <DrawerClose asChild>
                  <Button variant="ghost" size="icon-sm" aria-label="閉じる">
                    <XIcon />
                  </Button>
                </DrawerClose>
              </DrawerHeader>
              <Box
                minH={0}
                flex={1}
                overflowY="auto"
                overscroll="contain"
                padX="lg"
                padB="xl"
              >
                <SongChart
                  songId={target.songId}
                  textage={target.textage}
                  difficulty={target.difficulty}
                  element={target.element}
                  measure={target.measure}
                  pattern={target.pattern}
                  ticket={target.ticket}
                />
              </Box>
            </>
          )}
        </DrawerContent>
      </Box>
    </Drawer>
  );
}

export default SongChartDrawer;
