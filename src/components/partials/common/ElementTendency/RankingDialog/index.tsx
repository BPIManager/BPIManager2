import { useState } from "react";
import type { ElementId } from "@bpim/chart-detect";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import RivalComparisonModal from "@/components/partials/modal/RivalComparison";
import { SectionLoader } from "@/components/ui/loading-spinner";
import { useUser } from "@/contexts/users/UserContext";
import { useElementRanking } from "@/hooks/stats/useElementRanking";
import { useRadar } from "@/hooks/stats/useRadar";
import RankingDialogView, { RankingPanel } from "./ui";
import Box from "@/components/ui/complex/layout/box/box";

interface RankingDialogProps {
  userId: string;
  version: string;
  element: ElementId;
  onClose: () => void;
}

/** その傾向の総合 BPI の、ライバル内と全体のランキング */
function RankingDialog({
  userId,
  version,
  element,
  onClose,
}: RankingDialogProps) {
  const { fbUser } = useUser();
  const { data, isLoading, isError } = useElementRanking(
    userId,
    version,
    element,
  );
  const { radar } = useRadar(fbUser?.uid, [], [], version);
  const [rivalId, setRivalId] = useState<string | null>(null);

  return (
    <RankingDialogView
      element={element}
      hasRivals={!!data?.rivals}
      onClose={onClose}
      render={(scope) =>
        isError ? (
          <Box asChild minH={64}>
            <FetchErrorState error={isError} />
          </Box>
        ) : isLoading || !data ? (
          <Box asChild padY="2xl">
            <SectionLoader color="text-bpim-info" />
          </Box>
        ) : (
          <RankingPanel rankings={data[scope] ?? []} onOpen={setRivalId} />
        )
      }
    >
      {rivalId && (
        <RivalComparisonModal
          rivalId={rivalId}
          isOpen
          onClose={() => setRivalId(null)}
          viewerRadar={radar ?? {}}
        />
      )}
    </RankingDialogView>
  );
}

export default RankingDialog;
