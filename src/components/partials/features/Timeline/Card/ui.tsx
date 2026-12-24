import dayjs from "@/lib/dayjs";
import { TimelineEntry } from "@/types/social/timeline";
import Link from "next/link";
import ScoreLine from "@/components/partials/common/Rivals/ScoreLine";
import UserAvatar from "@/components/ui/complex/user/user-avatar/user-avatar";
import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

/** 自分から見た EX の差。勝っていればカードの色、負けていれば文字の色で出す */
const Margin = ({ entry }: { entry: TimelineEntry }) => {
  const { t } = useTranslation();
  const { viewerScore: viewer, opponentScore: opp, isOvertaken } = entry;
  if (!viewer) return null;
  const diff = viewer.exScore - opp.currentEx;
  return (
    <Flex direction="col" align="end" shrink={0}>
      <Text
        textStyle="display"
        numeric
        tone={diff >= 0 ? "primary" : "default"}
      >
        {diff > 0 ? "+" : ""}
        {diff}
      </Text>
      <Text textStyle="label" tone={isOvertaken ? "danger" : "muted"}>
        {t(
          isOvertaken
            ? "timeline.overtaken"
            : diff >= 0
              ? "rivals.card.win"
              : "rivals.card.lose",
        )}
      </Text>
    </Flex>
  );
};

const TimelineItem = ({ entry }: { entry: TimelineEntry }) => {
  const { opponentScore: opp, viewerScore: viewer } = entry;

  return (
    <DashCard hue="rival" padding="sm" gap={2}>
      <Flex align="start" justify="between" gap={3}>
        <Flex direction="col" gap={1.5} minW={0} flex={1}>
          <Flex align="center" gap={2} minW={0}>
            <UserAvatar
              name={entry.userName}
              src={entry.profileImage}
              size={5}
            />
            <TextLink
              asChild
              variant="quiet"
              textStyle="bodyStrong"
              tone="default"
              truncate
            >
              <Link href={`/rivals/${entry.userId}`}>{entry.userName}</Link>
            </TextLink>
            <Text textStyle="caption" tone="muted" shrink={0}>
              {dayjs(entry.lastPlayed).fromNow()}
            </Text>
          </Flex>
          <Flex align="center" gap={2} minW={0}>
            <DifficultyChip difficulty={entry.difficulty} shape="level">
              {entry.difficultyLevel}
            </DifficultyChip>
            <Text textStyle="bodyStrong" tone="muted" shrink={0}>
              {entry.difficulty.charAt(0)}
            </Text>
            <Text truncate textStyle="heading" tone="default">
              {entry.title}
            </Text>
          </Flex>
        </Flex>
        <Margin entry={entry} />
      </Flex>
      <Flex direction="col" gap={1}>
        <ScoreLine
          withDiff
          label={entry.userName}
          tone="warning"
          ex={opp.currentEx}
          bpi={opp.currentBpi}
          diff={{ ex: opp.diffEx || null, bpi: opp.diffBpi || null }}
        />
        {viewer && (
          <ScoreLine
            withDiff
            label="YOU"
            tone="primary"
            ex={viewer.exScore}
            bpi={viewer.bpi}
          />
        )}
      </Flex>
    </DashCard>
  );
};

export default TimelineItem;
