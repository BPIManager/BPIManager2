import { useMemo, useState } from "react";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import SongsTable from "@/components/partials/common/Table";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { useElementTendency } from "@/hooks/stats/useElementTendency";
import { useIsOwnProfile } from "@/hooks/users/useIsOwnProfile";
import { goalCandidates } from "@/utils/goals/tendencyGoal";
import { toSongTendencies } from "@/utils/stats/elementTendency";
import ContributionDialog from "../ContributionDialog";
import ElementPicker from "../ElementPicker";
import GoalImport from "../GoalImport";
import PracticeDialog from "../PracticeDialog";
import RankingDialog from "../RankingDialog";
import TendencyDetailSkeleton from "./skeleton";
import TendencyDetailView, { SongListActions } from "./ui";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

interface TendencyDetailProps {
  userId: string;
  version: string;
  element: ElementId;
}

/** 個別の傾向。その傾向の曲を、要素の強さと予想スコアを付けて一覧にする */
function TendencyDetail({ userId, version, element }: TendencyDetailProps) {
  const isOwn = useIsOwnProfile(userId);
  const { data, isLoading, isError, mutate } = useElementTendency(
    userId,
    version,
    element,
  );
  const [dialog, setDialog] = useState<
    "import" | "practice" | "ranking" | "contribution" | "pick" | null
  >(null);
  const close = () => setDialog(null);
  const label = ELEMENT_LABELS[element];
  const songs = useMemo(() => data?.songs ?? [], [data]);
  const tendencies = useMemo(
    () => toSongTendencies(songs, label),
    [songs, label],
  );
  const candidates = useMemo(() => goalCandidates(songs), [songs]);
  // 目標の進捗は最新バージョンのスコアで測るため、ほかのバージョンからは追加させない
  const canImport = isOwn && version === latestVersion && candidates.length > 0;

  if (isError)
    return (
      <Box asChild minH={64}>
        <FetchErrorState error={isError} />
      </Box>
    );
  if (isLoading || !data) return <TendencyDetailSkeleton />;
  return (
    <Flex direction="col" gap={4}>
      <TendencyDetailView
        data={data}
        element={element}
        onRanking={() => setDialog("ranking")}
        onContribution={() => setDialog("contribution")}
        onPick={() => setDialog("pick")}
      />
      <SongListActions
        needsMoreScores={!songs.some((s) => s.predicted)}
        onPractice={() => setDialog("practice")}
        onImport={canImport ? () => setDialog("import") : undefined}
      />
      <SongsTable
        userId={userId}
        version={version}
        tendencies={tendencies}
        onScoreSaved={() => void mutate()}
      />
      {dialog === "import" && (
        <GoalImport
          label={label}
          candidates={candidates}
          tendencies={tendencies}
          onClose={close}
        />
      )}
      {dialog === "practice" && (
        <PracticeDialog element={element} onClose={close} />
      )}
      {dialog === "contribution" && (
        <ContributionDialog
          element={element}
          songs={songs}
          totalBpi={data.elements.find((e) => e.element === element)!.totalBpi}
          onClose={close}
        />
      )}
      {dialog === "pick" && (
        <ElementPicker
          userId={userId}
          version={version}
          element={element}
          elements={data.elements}
          onClose={close}
        />
      )}
      {dialog === "ranking" && (
        <RankingDialog
          userId={userId}
          version={version}
          element={element}
          onClose={close}
        />
      )}
    </Flex>
  );
}

export default TendencyDetail;
