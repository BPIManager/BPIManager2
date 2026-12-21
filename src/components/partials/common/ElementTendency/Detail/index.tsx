import { useMemo, useState } from "react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import SongsTable from "@/components/partials/common/Table";
import RivalSongsTable from "@/components/partials/common/Rivals/Table";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { useElementTendency } from "@/hooks/stats/useElementTendency";
import { useIsOwnProfile } from "@/hooks/users/useIsOwnProfile";
import { goalCandidates } from "@/utils/goals/tendencyGoal";
import {
  tendencyHref,
  toSongTendencies,
  type TendencyHrefOf,
} from "@/utils/stats/elementTendency";
import type { TendencyCompareTarget } from "@/types/stats/elementTendency";
import ContributionDialog from "../ContributionDialog";
import ElementPicker from "../ElementPicker";
import GoalImport from "../GoalImport";
import PracticeDialog from "../PracticeDialog";
import RankingDialog from "../RankingDialog";
import TendencyDetailSkeleton from "./skeleton";
import { tendencyGoalName } from "@/utils/goals/name";
import TendencyDetailView, { SongListActions } from "./ui";
import Box from "@/components/ui/complex/layout/box/box";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Flex from "@/components/ui/complex/layout/box/flex";

interface TendencyDetailProps {
  userId: string;
  version: string;
  element: ElementId;
  /** 渡すと、その人の同じ傾向と並べ、曲の一覧も 2 人のスコアの比較にする */
  rival?: TendencyCompareTarget;
  /** ほかの傾向へ移るときの行き先 */
  hrefOf?: TendencyHrefOf;
}

/** 個別の傾向。その傾向の曲を、要素の強さと予想スコアを付けて一覧にする */
function TendencyDetail({
  userId,
  version,
  element,
  rival,
  hrefOf = (v, e) => tendencyHref(userId, v, e),
}: TendencyDetailProps) {
  const { tFormat } = useTranslation();
  const isOwn = useIsOwnProfile(userId);
  const { data, isLoading, isError, mutate } = useElementTendency(
    userId,
    version,
    element,
  );
  const theirs = useElementTendency(rival?.userId, version);
  const rivalName = rival?.name ?? "RIVAL";
  const rivalTendency = theirs.data?.elements.find(
    (e) => e.element === element,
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
  const verdict = data?.elements.find((e) => e.element === element)?.verdict;
  const goalName =
    verdict === "strong" || verdict === "weak"
      ? tendencyGoalName(verdict, [label], [12])
      : tFormat("tendency.detail.aim", { label });
  const candidates = useMemo(() => goalCandidates(songs), [songs]);
  // 目標の進捗は最新バージョンのスコアで測るため、ほかのバージョンからは追加させない
  const canImport = isOwn && version === latestVersion && candidates.length > 0;

  const error = isError || (rival && theirs.isError);
  if (error)
    return (
      <Box asChild minH={64}>
        <FetchErrorState error={error} />
      </Box>
    );
  if (isLoading || !data || (rival && !theirs.data))
    return <TendencyDetailSkeleton />;
  return (
    <Flex direction="col" gap={4}>
      <TendencyDetailView
        data={data}
        element={element}
        rival={rivalTendency && { tendency: rivalTendency, name: rivalName }}
        onRanking={() => setDialog("ranking")}
        onContribution={() => setDialog("contribution")}
        onPick={() => setDialog("pick")}
      />
      <SongListActions
        needsMoreScores={!rival && !songs.some((s) => s.predicted)}
        onPractice={() => setDialog("practice")}
        onImport={canImport ? () => setDialog("import") : undefined}
      />
      {rival ? (
        <Box asChild overflow="hidden">
          <DashCard padding="sm">
            <RivalSongsTable
              myUserId={userId}
              rivalUserId={rival.userId}
              version={version}
              rivalName={rival.name}
              tendencies={tendencies}
            />
          </DashCard>
        </Box>
      ) : (
        <SongsTable
          userId={userId}
          version={version}
          tendencies={tendencies}
          onScoreSaved={() => void mutate()}
        />
      )}
      {dialog === "import" && (
        <GoalImport
          label={label}
          goalName={goalName}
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
          hrefOf={hrefOf}
          version={version}
          element={element}
          elements={data.elements}
          rival={
            theirs.data && { elements: theirs.data.elements, name: rivalName }
          }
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
