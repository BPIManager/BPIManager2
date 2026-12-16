import Link from "next/link";
import type { UpdateLog } from "@/types/logs/batches";
import dayjs from "@/lib/dayjs";
import { useRouter } from "next/router";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Calendar, ListMusic } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

const LogsCard = ({ log }: { log: UpdateLog }) => {
  const router = useRouter();
  const { t } = useTranslation();
  const userId = router.query.userId as string;
  const groupedBy = (router.query.groupedBy as string) || "lastPlayed";
  const isPositive = log.diff >= 0;

  const linkHref = useMemo(() => {
    const basePath = `/users/${userId}/logs/${log.version}`;
    const targetPath =
      groupedBy === "lastPlayed"
        ? `${basePath}/summary/${log.batchId}`
        : `${basePath}/${log.batchId}`;

    return {
      pathname: targetPath,
      query: { groupedBy },
    };
  }, [userId, log.version, log.batchId, groupedBy]);

  return (
    <Box asChild display="block" mb={4} group>
      <Link href={linkHref}>
        <Flex
          direction="col"
          gap={3}
          position="relative"
          overflow="hidden"
          rounded="xl"
          border
          borderColor="bpim-border"
          bg="bpim-bg"
          p={4}
          transition="all"
          duration={200}
          cursor="pointer"
          _hover={{
            translateY: -0.5,
            borderColor: "bpim-primary",
            bg: "bpim-bg",
            shadow: "lg",
            shadowColor: "bpim-primary/10",
          }}
        >
          <Flex align="start" justify="between">
            <Flex direction="col" gap={0}>
              <Flex align="center" gap={1} tone="muted">
                <Box as={Calendar} w={3} h={3} />
                <Text textStyle="label">
                  {dayjs(log.createdAt).tz().format("YYYY/MM/DD HH:mm")}
                </Text>
              </Flex>
              <Flex align="center" gap={2}>
                <Text textStyle="title" numeric tone="default">
                  {t("logs.totalBpiLabel")} {log.totalBpi.toFixed(2)}
                </Text>
                <Box
                  asChild
                  px={2}
                  py={0}
                  textStyle="strong"
                  tone={isPositive ? "primary" : "danger"}
                  borderStyle="none"
                  bg={isPositive ? "bpim-primary/10" : "bpim-danger/10"}
                >
                  <Badge>
                    {isPositive ? "+" : ""}
                    {log.diff.toFixed(2)}
                  </Badge>
                </Box>
              </Flex>
            </Flex>

            <Flex
              align="center"
              gap={2}
              px={3}
              py={1}
              rounded="md"
              bg="bpim-bg"
              border
              borderColor="bpim-border"
            >
              <Box as={ListMusic} w={3.5} h={3.5} tone="muted" />
              <Text textStyle="heading" tone="default">
                {log.songCount}
              </Text>
              <Text textStyle="label" tone="subtle">
                SONGS
              </Text>
            </Flex>
          </Flex>

          <Box asChild>
            <Separator />
          </Box>

          <Flex direction="col" gap={1.5}>
            <Text textStyle="label" tone="subtle">
              Top Updates
            </Text>
            <Grid cols={{ base: 1, md: 2 }} gap={2}>
              {log.topScores.map((score, i) => (
                <Flex
                  key={i}
                  align="center"
                  justify="between"
                  gap={3}
                  p={2}
                  rounded="sm"
                  border
                  borderColor="white/[0.02]"
                >
                  <Text flex={1} textStyle="bodyStrong" tone="default" truncate>
                    {score.title}
                  </Text>
                  <Box w={11.25} shrink={0} textAlign="right" numeric>
                    <Box textStyle="label" tone="default">
                      BPI
                    </Box>
                    <Box textStyle="bodyStrong" tone="primary">
                      {score.bpi.toFixed(1)}
                    </Box>
                  </Box>
                </Flex>
              ))}
            </Grid>
          </Flex>
        </Flex>
      </Link>
    </Box>
  );
};

export default LogsCard;
