import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import NextLink from "next/link";
import { Import, Settings, BookOpenText } from "lucide-react";
import { LordiconAnimation } from "@/components/ui/lordicon-animation";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

const NoDataAlert = () => {
  const { t } = useTranslation();
  const DOCS_URL =
    "https://www.notion.so/BPIM2-32a9989ca87a80829561f4b9618f1d6f";

  return (
    <Box
      asChild
      my={6}
      border={2}
      borderStyle="dashed"
      borderColor="bpim-primary/30"
      bg="bpim-primary/5"
      textAlign="center"
      _hover={{ borderColor: "bpim-primary/50" }}
    >
      <DashCard padding="xl">
        <Flex gap={3} direction="col" align="center">
          <Swatch
            display="flex"
            paint="primarySoft"
            position="relative"
            h={18}
            w={18}
            align="center"
            justify="center"
            overflow="hidden"
          >
            <LordiconAnimation
              src="/lottie/ghost.json"
              trigger="loop"
              size={40}
            />
          </Swatch>

          <Text as="h3" textStyle="display" tone="default">
            {t("dashboard.noData.title")}
          </Text>

          <Text as="p" maxW="lg" textStyle="lead" prose tone="muted">
            {t("dashboard.noData.desc")}
          </Text>

          <Text as="p" maxW="lg" textStyle="body" prose tone="muted">
            {t("dashboard.noData.desc2")}
          </Text>

          <Grid w="full" maxW="2xl" gap={4} cols={{ sm: 2, lg: 3 }}>
            <ActionLink
              href="/import"
              icon={<Box as={Import} h={5} w={5} />}
              title={t("dashboard.noData.import")}
              description={t("dashboard.noData.importDesc")}
            />
            <ActionLink
              href="/settings"
              icon={<Box as={Settings} h={5} w={5} />}
              title={t("dashboard.noData.migrate")}
              description={t("dashboard.noData.migrateDesc")}
            />
            <Surface
              display="flex"
              padding="lg"
              interactive
              as="a"
              href={DOCS_URL}
              target="_blank"
              rel="noopener noreferrer"
              group
              direction="col"
              align="center"
              gap={2}
            >
              <Box
                tone="info"
                transition="transform"
                _groupHover={{ scale: 110 }}
              >
                <Box as={BookOpenText} h={5} w={5} />
              </Box>
              <Text textStyle="heading" tone="default">
                {t("dashboard.noData.docs")}
              </Text>
              <Text textStyle="caption" tone="muted">
                {t("dashboard.noData.docsDesc")}
              </Text>
            </Surface>
          </Grid>
        </Flex>
      </DashCard>
    </Box>
  );
};

const ActionLink = ({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}) => (
  <Flex
    asChild
    group
    direction="col"
    align="center"
    gap={2}
    rounded="xl"
    border
    borderColor="bpim-border"
    bg="bpim-surface-2/40"
    p={4}
    transition="all"
    _hover={{ bg: "bpim-surface-2", ring: 2, ringColor: "bpim-primary/50" }}
  >
    <NextLink href={href}>
      <Box tone="primary" transition="transform" _groupHover={{ scale: 110 }}>
        {icon}
      </Box>
      <Text textStyle="heading" tone="default">
        {title}
      </Text>
      <Text textStyle="caption" tone="muted">
        {description}
      </Text>
    </NextLink>
  </Flex>
);

export default NoDataAlert;
