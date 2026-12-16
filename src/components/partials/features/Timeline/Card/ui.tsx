import { Swords, Crown } from "lucide-react";
import dayjs from "@/lib/dayjs";
import { TimelineEntry } from "@/types/social/timeline";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { DIFF_COLORS as diffColors } from "@/constants/theme/difficultyColors";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

const TimelineItem = ({ entry }: { entry: TimelineEntry }) => {
  const { t } = useTranslation();
  const { opponentScore: opp, viewerScore: viewer, isOvertaken } = entry;

  const hasViewerScore = !!viewer;

  const vsEx = hasViewerScore ? viewer.exScore - opp.currentEx : 0;
  const vsBpi = hasViewerScore ? viewer.bpi - opp.currentBpi : 0;

  const isCurrentlyWinning = hasViewerScore && vsEx >= 0;
  const isCurrentlyLosing = hasViewerScore && vsEx < 0;

  return (
    <Box
      pad="md"
      borderB
      transition="all"
      duration={200}
      bg={
        isOvertaken
          ? "bpim-danger/10"
          : isCurrentlyLosing
            ? "bpim-danger/5"
            : isCurrentlyWinning
              ? "green-500/5"
              : "bpim-bg/60"
      }
      borderColor={
        isOvertaken
          ? "red-900/50"
          : isCurrentlyLosing
            ? "red-900/30"
            : isCurrentlyWinning
              ? "green-900/30"
              : "bpim-border"
      }
    >
      <Grid cols="[auto_1fr]" gap={3}>
        <div>
          <Link href={`/rivals/${entry.userId}`}>
            <Box asChild h={8} w={8}>
              <Avatar frame="bordered">
                <AvatarImage src={entry.profileImage ?? ""} />
                <AvatarFallback>{entry.userName.slice(0, 2)}</AvatarFallback>
              </Avatar>
            </Box>
          </Link>
        </div>

        <Box minW={0}>
          <Flex direction="col" gap={1.5}>
            <Flex align="center" justify="between">
              <Flex align="center" gap={2} textStyle="body">
                <TextLink
                  asChild
                  textStyle="strong"
                  tone="default"
                  truncate
                  maxW={30}
                >
                  <Link href={`/rivals/${entry.userId}`}>{entry.userName}</Link>
                </TextLink>

                {isCurrentlyLosing && (
                  <Box
                    asChild
                    h={4}
                    padX="sm"
                    textStyle="caption"
                    rounded="full"
                    gap={1}
                  >
                    <Badge variant="destructive">
                      <Box as={Swords} h={2.5} w={2.5} />{" "}
                      {t("rivals.card.lose")}
                    </Badge>
                  </Box>
                )}
                {isCurrentlyWinning && (
                  <Box
                    asChild
                    h={4}
                    padX="sm"
                    textStyle="caption"
                    tone="default"
                    rounded="full"
                    gap={1}
                    bg="green-600"
                    borderStyle="none"
                    _hover={{ bg: "green-600" }}
                  >
                    <Badge>
                      <Box as={Crown} h={2.5} w={2.5} /> {t("rivals.card.win")}
                    </Badge>
                  </Box>
                )}
              </Flex>
              <Text textStyle="caption" tone="muted">
                {dayjs(entry.lastPlayed).fromNow()}
              </Text>
            </Flex>

            <Surface
              display="flex"
              variant="sunken"
              padding="md"
              direction="col"
              gap={2}
            >
              <Flex align="center" justify="between">
                <Text truncate textStyle="bodyStrong" tone="default">
                  {entry.title}
                </Text>
                <Text
                  padX="sm"
                  padY="xs"
                  rounded="sm"
                  textStyle="label"
                  tone="default"
                  bg={!diffColors[entry.difficulty] ? "slate-700" : undefined}
                  className={diffColors[entry.difficulty]}
                >
                  {entry.difficulty}
                </Text>
              </Flex>

              <ComparisonRow
                label="BPI"
                oppValue={opp.currentBpi}
                oppGrowth={opp.diffBpi}
                viewerValue={viewer?.bpi}
                diff={vsBpi}
                color="text-bpim-warning"
                isFloat
              />

              <ComparisonRow
                label="EX"
                oppValue={opp.currentEx}
                oppGrowth={opp.diffEx}
                viewerValue={viewer?.exScore}
                diff={vsEx}
                color="text-bpim-text"
              />
            </Surface>
          </Flex>
        </Box>
      </Grid>
    </Box>
  );
};

const ComparisonRow = ({
  label,
  oppValue,
  oppGrowth,
  viewerValue,
  diff,
  color,
  isFloat = false,
}: {
  label: string;
  oppValue: number;
  oppGrowth?: number | null;
  viewerValue?: number;
  diff?: number | null;
  color: string;
  isFloat?: boolean;
}) => {
  const format = (v: number) => (isFloat ? v.toFixed(2) : v);
  const hasViewer = viewerValue !== undefined;

  return (
    <Grid
      cols="[28px_1.5fr_1fr_1fr_1.2fr]"
      gap={1}
      align="center"
      w="full"
      numeric
    >
      <Text textStyle="label" tone="muted">
        {label}
      </Text>

      <Text textStyle="bodyStrong" textAlign="right" className={color}>
        {format(oppValue)}
      </Text>

      <Flex justify="end" tone="success">
        {oppGrowth && oppGrowth > 0 ? (
          <Text textStyle="label">+{format(oppGrowth)}</Text>
        ) : (
          <Text textStyle="caption" opacity={20}>
            -
          </Text>
        )}
      </Flex>

      <Text
        textStyle="bodyStrong"
        tone={hasViewer ? "muted" : "subtle"}
        textAlign="right"
      >
        {hasViewer ? format(viewerValue) : "---"}
      </Text>

      <Flex justify="end">
        {hasViewer ? (
          <Flex
            as="span"
            inline
            align="center"
            justify="center"
            h={3.5}
            minW={9.5}
            padX="xs"
            rounded="sm"
            textStyle="label"
            tone={(diff ?? 0) >= 0 ? "success" : "danger"}
            border
            borderColor={(diff ?? 0) >= 0 ? "green-900" : "red-900"}
            bg={(diff ?? 0) >= 0 ? "green-500/5" : "bpim-danger/5"}
          >
            {(diff ?? 0) >= 0 ? "+" : ""}
            {format(diff ?? 0)}
          </Flex>
        ) : (
          <Box w={9.5} />
        )}
      </Flex>
    </Grid>
  );
};

export default TimelineItem;
