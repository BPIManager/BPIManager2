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
import Text from "@/components/ui/complex/layout/box/text";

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
      p={3}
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
            <Box asChild h={8} w={8} border borderColor="bpim-border">
              <Avatar>
                <AvatarImage src={entry.profileImage ?? ""} />
                <AvatarFallback>{entry.userName.slice(0, 2)}</AvatarFallback>
              </Avatar>
            </Box>
          </Link>
        </div>

        <Box minW={0}>
          <Flex direction="col" gap={1.5}>
            <Flex align="center" justify="between">
              <Flex align="center" gap={2} fontSize="xs">
                <Box
                  asChild
                  fontWeight="bold"
                  color="bpim-text"
                  truncate
                  maxW={30}
                  _hover={{ underline: true }}
                >
                  <Link href={`/rivals/${entry.userId}`}>{entry.userName}</Link>
                </Box>

                {isCurrentlyLosing && (
                  <Box
                    asChild
                    h={4}
                    px={1.5}
                    fontSize="2xs"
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
                    px={1.5}
                    fontSize="2xs"
                    rounded="full"
                    gap={1}
                    bg="green-600"
                    color="bpim-text"
                    borderStyle="none"
                    _hover={{ bg: "green-600" }}
                  >
                    <Badge>
                      <Box as={Crown} h={2.5} w={2.5} /> {t("rivals.card.win")}
                    </Badge>
                  </Box>
                )}
              </Flex>
              <Text fontSize="2xs" color="bpim-muted">
                {dayjs(entry.lastPlayed).fromNow()}
              </Text>
            </Flex>

            <Flex
              direction="col"
              gap={2}
              rounded="md"
              border
              borderColor="bpim-border"
              bg="bpim-bg/40"
              p={2}
            >
              <Flex align="center" justify="between">
                <Text
                  truncate
                  fontSize="xs"
                  fontWeight="bold"
                  color="bpim-text"
                >
                  {entry.title}
                </Text>
                <Text
                  px={1.5}
                  py={0.5}
                  rounded="sm"
                  fontSize="2xs"
                  fontWeight="bold"
                  color="bpim-text"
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
            </Flex>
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
      fontFamily="mono"
    >
      <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
        {label}
      </Text>

      <Text fontSize="xs" fontWeight="bold" textAlign="right" className={color}>
        {format(oppValue)}
      </Text>

      <Flex justify="end" color="bpim-success">
        {oppGrowth && oppGrowth > 0 ? (
          <Text fontSize="2xs" fontWeight="bold">
            +{format(oppGrowth)}
          </Text>
        ) : (
          <Text fontSize="2xs" opacity={20}>
            -
          </Text>
        )}
      </Flex>

      <Text
        fontSize="xs"
        fontWeight="bold"
        textAlign="right"
        color={hasViewer ? "bpim-muted" : "bpim-subtle"}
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
            px={1}
            rounded="sm"
            fontSize="2xs"
            fontWeight="bold"
            border
            borderColor={(diff ?? 0) >= 0 ? "green-900" : "red-900"}
            color={(diff ?? 0) >= 0 ? "bpim-success" : "bpim-danger"}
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
