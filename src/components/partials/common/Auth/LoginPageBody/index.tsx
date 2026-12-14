import { LockIcon } from "lucide-react";
import { PageContainer } from "@/components/partials/common/PageChrome/Header";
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
import { Inline, Stack, Grid } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

const LoginPageBody = ({
  requiredMessage,
}: {
  requiredMessage?: string;
} = {}) => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen py-16 text-bpim-text">
      <PageContainer>
        {requiredMessage && (
          <Inline
            borderColor="primary-soft"
            background="primary-subtle"
            foreground="primary"
            gap="lg"
            align="start"
            radius="card"
            border="default"
            paddingX="xl"
            paddingY="lg"
            marginBottom="5xl"
          >
            <LockIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <Text variant="inherit" size="sm" weight="bold">
              {requiredMessage}
            </Text>
          </Inline>
        )}
        <Stack gap="3xl" align="center" textAlign="center">
          <Text
            as="h1"
            variant="inherit"
            size="6xl"
            weight="bold"
            tracking="tighter"
            leading="none"
            mdSize="8xl"
            className="bg-linear-to-br from-bpim-text to-gray-600 bg-clip-text text-transparent"
          >
            {t("login.title")}
          </Text>
          <Text
            mdSize="lg"
            maxWidth="2xl"
            variant="inherit"
            as="p"
            size="base"
            color="muted"
          >
            {t("login.subTitle")}
          </Text>
        </Stack>

        <div className="my-10">
          <LoginSection />
        </div>

        <Separator className="mb-20 bg-bpim-overlay/60" />

        <BpiExplainSection />

        <Separator className="my-20 bg-bpim-overlay/30" />

        <ShowcaseSection
          tag={t("login.showcase.growth.tag")}
          title={t("login.showcase.growth.title")}
          visual={
            <Stack gap="xl">
              <MockBpiHistoryChart />
              <MockCurrentBpiCard />
            </Stack>
          }
        >
          {t("login.showcase.growth.desc1")
            .split("<br />")
            .map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          <p>{t("login.showcase.growth.desc2")}</p>
        </ShowcaseSection>

        <Separator className="my-20 bg-bpim-overlay/30" />

        <ShowcaseSection
          tag={t("login.showcase.weakness.tag")}
          title={t("login.showcase.weakness.title")}
          flip
          visual={
            <Stack mdColumns={2} mdDisplay="grid" gap="xl">
              <MockRadarChart />
              <MockBpmBars />
            </Stack>
          }
        >
          <p>{t("login.showcase.weakness.desc1")}</p>
          <p>{t("login.showcase.weakness.desc2")}</p>
          <p>{t("login.showcase.weakness.desc3")}</p>
        </ShowcaseSection>

        <Separator className="my-20 bg-bpim-overlay/30" />

        <ShowcaseSection
          tag={t("login.showcase.dist.tag")}
          title={t("login.showcase.dist.title")}
          visual={
            <Stack mdColumns={2} mdDisplay="grid" gap="xl">
              <MockBpiDistribution />
              <MockActivityCalendar />
            </Stack>
          }
        >
          <p>{t("login.showcase.dist.desc1")}</p>
          <p>{t("login.showcase.dist.desc2")}</p>
        </ShowcaseSection>

        <Separator className="my-20 bg-bpim-overlay/30" />

        <ShowcaseSection
          tag={t("login.showcase.rivals.tag")}
          title={t("login.showcase.rivals.title")}
          flip
          visual={<MockRivalBars />}
        >
          <p>{t("login.showcase.rivals.desc1")}</p>
          <p>{t("login.showcase.rivals.desc2")}</p>
        </ShowcaseSection>

        <Separator className="my-20 bg-bpim-overlay/30" />

        <ShowcaseSection
          tag={t("login.showcase.arena.tag")}
          title={t("login.showcase.arena.title")}
          visual={<MockArenaAverage />}
        >
          <p>{t("login.showcase.arena.desc1")}</p>
          <p>{t("login.showcase.arena.desc2")}</p>
        </ShowcaseSection>

        <Separator className="my-20 bg-bpim-overlay/30" />

        <ShowcaseSection
          tag={t("login.showcase.aaa.tag")}
          title={t("login.showcase.aaa.title")}
          flip
          visual={<MockAaaTable />}
        >
          <p>{t("login.showcase.aaa.desc1")}</p>
          <p>{t("login.showcase.aaa.desc2")}</p>
        </ShowcaseSection>

        <Separator className="my-20 bg-bpim-overlay/30" />

        <AccessibleSection />

        <Separator className="my-20 bg-bpim-overlay/30" />

        <Grid gap="6xl" columns={1} mdColumns={2}>
          <ApiSection />
          <PrivacySection />
        </Grid>
      </PageContainer>
    </div>
  );
};

export default LoginPageBody;
