import { LockIcon } from "lucide-react";
import { PageContainer } from "@/components/ui/complex/layout/page-header/page-header";
import { Separator } from "@/components/ui/separator";
import { useTranslation } from "@/hooks/common/useTranslation";
import LoginSection from "./LoginSection/ui";
import BpiExplainSection from "./BpiExplainSection/ui";
import {
  ShowcaseSection,
  MockBpiHistoryChart,
  MockCurrentBpiCard,
  MockRadarChart,
  MockBpmBars,
  MockBpiDistribution,
  MockActivityCalendar,
  MockRivalBars,
  MockArenaAverage,
  MockAaaTable,
} from "./ShowcaseSection/ui";
import ApiSection from "./ApiSection/ui";
import PrivacySection from "./PrivacySection/ui";
import AccessibleSection from "./AccessibleSection/ui";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

const LoginPageBody = ({
  requiredMessage,
}: {
  requiredMessage?: string;
} = {}) => {
  const { t } = useTranslation();

  return (
    <Box minH="screen" py={16} color="bpim-text">
      <PageContainer>
        {requiredMessage && (
          <Flex
            mb={10}
            align="start"
            gap={3}
            rounded="xl"
            border
            borderColor="bpim-primary/30"
            bg="bpim-primary/8"
            px={4}
            py={3}
            color="bpim-primary"
          >
            <Box as={LockIcon} mt={0.5} h={4} w={4} shrink={0} />
            <Text fontSize="sm" fontWeight="bold">
              {requiredMessage}
            </Text>
          </Flex>
        )}
        <Flex direction="col" align="center" gap={6} textAlign="center">
          <Text
            as="h1"
            fontSize={{ base: "6xl", md: "8xl" }}
            fontWeight="bold"
            leading="none"
            color="bpim-text"
          >
            {t("login.title")}
          </Text>
          <Text
            as="p"
            maxW="2xl"
            fontSize={{ base: "base", md: "lg" }}
            color="bpim-muted"
          >
            {t("login.subTitle")}
          </Text>
        </Flex>

        <Box my={10}>
          <LoginSection />
        </Box>

        <Box asChild mb={20} bg="bpim-overlay/60">
          <Separator />
        </Box>

        <BpiExplainSection />

        <Box asChild my={20} bg="bpim-overlay/30">
          <Separator />
        </Box>

        <ShowcaseSection
          tag={t("login.showcase.growth.tag")}
          title={t("login.showcase.growth.title")}
          visual={
            <Flex direction="col" gap={4}>
              <MockBpiHistoryChart />
              <MockCurrentBpiCard />
            </Flex>
          }
        >
          {t("login.showcase.growth.desc1")
            .split("<br />")
            .map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          <p>{t("login.showcase.growth.desc2")}</p>
        </ShowcaseSection>

        <Box asChild my={20} bg="bpim-overlay/30">
          <Separator />
        </Box>

        <ShowcaseSection
          tag={t("login.showcase.weakness.tag")}
          title={t("login.showcase.weakness.title")}
          flip
          visual={
            <Box
              display={{ base: "flex", md: "grid" }}
              direction="col"
              gap={4}
              cols={{ md: 2 }}
            >
              <MockRadarChart />
              <MockBpmBars />
            </Box>
          }
        >
          <p>{t("login.showcase.weakness.desc1")}</p>
          <p>{t("login.showcase.weakness.desc2")}</p>
          <p>{t("login.showcase.weakness.desc3")}</p>
        </ShowcaseSection>

        <Box asChild my={20} bg="bpim-overlay/30">
          <Separator />
        </Box>

        <ShowcaseSection
          tag={t("login.showcase.dist.tag")}
          title={t("login.showcase.dist.title")}
          visual={
            <Box
              display={{ base: "flex", md: "grid" }}
              direction="col"
              gap={4}
              cols={{ md: 2 }}
            >
              <MockBpiDistribution />
              <MockActivityCalendar />
            </Box>
          }
        >
          <p>{t("login.showcase.dist.desc1")}</p>
          <p>{t("login.showcase.dist.desc2")}</p>
        </ShowcaseSection>

        <Box asChild my={20} bg="bpim-overlay/30">
          <Separator />
        </Box>

        <ShowcaseSection
          tag={t("login.showcase.rivals.tag")}
          title={t("login.showcase.rivals.title")}
          flip
          visual={<MockRivalBars />}
        >
          <p>{t("login.showcase.rivals.desc1")}</p>
          <p>{t("login.showcase.rivals.desc2")}</p>
        </ShowcaseSection>

        <Box asChild my={20} bg="bpim-overlay/30">
          <Separator />
        </Box>

        <ShowcaseSection
          tag={t("login.showcase.arena.tag")}
          title={t("login.showcase.arena.title")}
          visual={<MockArenaAverage />}
        >
          <p>{t("login.showcase.arena.desc1")}</p>
          <p>{t("login.showcase.arena.desc2")}</p>
        </ShowcaseSection>

        <Box asChild my={20} bg="bpim-overlay/30">
          <Separator />
        </Box>

        <ShowcaseSection
          tag={t("login.showcase.aaa.tag")}
          title={t("login.showcase.aaa.title")}
          flip
          visual={<MockAaaTable />}
        >
          <p>{t("login.showcase.aaa.desc1")}</p>
          <p>{t("login.showcase.aaa.desc2")}</p>
        </ShowcaseSection>

        <Box asChild my={20} bg="bpim-overlay/30">
          <Separator />
        </Box>

        <AccessibleSection />

        <Box asChild my={20} bg="bpim-overlay/30">
          <Separator />
        </Box>

        <Grid cols={{ base: 1, md: 2 }} gap={12}>
          <ApiSection />
          <PrivacySection />
        </Grid>
      </PageContainer>
    </Box>
  );
};

export default LoginPageBody;
