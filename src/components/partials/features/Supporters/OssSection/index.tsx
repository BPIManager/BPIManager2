import RoleWatermark from "@/components/ui/complex/user/role-watermark/role-watermark";
import {
  ExternalLink,
  Sparkles,
  Mail,
  GitPullRequest,
  Bug,
  Code2,
  Globe,
} from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { XIcon } from "@/components/partials/common/Auth/Buttons";
import { ContributorListView } from "@/components/partials/common/UserList/Supporters/ui";
import UserRecommendationCardSkeleton from "@/components/partials/common/UserList/Card/skeleton";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { useSupporters } from "@/hooks/users/useSupporters";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

type UseSupportersResult = ReturnType<typeof useSupporters>;

const OSS_ITEMS = [
  {
    icon: Code2,
    titleKey: "support.ossCodeTitle",
    descKey: "support.ossCodeDesc",
  },
  {
    icon: Bug,
    titleKey: "support.ossBugTitle",
    descKey: "support.ossBugDesc",
  },
  {
    icon: Globe,
    titleKey: "support.ossFeedbackTitle",
    descKey: "support.ossFeedbackDesc",
  },
] as const;

const OSS_REPOS = [
  { name: "BPIManager2", descKey: "support.repo.main" },
  { name: "BPIM-bpicalc", descKey: "support.repo.bpicalc" },
  { name: "BPIM-textage", descKey: "support.repo.textage" },
  { name: "BPIM-chart-detect", descKey: "support.repo.chartDetect" },
  { name: "BPIM-lane-ticket", descKey: "support.repo.laneTicket" },
  { name: "BPIM-ocr", descKey: "support.repo.ocr" },
  { name: "BPIM2-Camera", descKey: "support.repo.camera" },
  { name: "BPIM2-Flutter", descKey: "support.repo.flutter" },
] as const;

const OssSection = ({ data, isLoading, isError }: UseSupportersResult) => {
  const { t } = useTranslation();

  return (
    <Flex as="section" id="section-oss" direction="col" gap={6}>
      <Flex align="center" gap={3}>
        <Surface
          display="flex"
          variant="success"
          h={10}
          w={10}
          align="center"
          justify="center"
          tone="success"
        >
          <Box as={GitPullRequest} h={6} w={6} />
        </Surface>
        <Text as="h2" textStyle="display" tone="default">
          {t("support.ossSectionTitle")}
        </Text>
      </Flex>

      <Box asChild position="relative" overflow="hidden">
        <DashCard padding="xl">
          <RoleWatermark
            icon={Sparkles}
            color="text-bpim-success"
            size="corner"
          />

          <Grid gap={8} cols={{ lg: 2 }}>
            <Flex textStyle="lead" prose tone="muted" direction="col" gap={4}>
              <p>{t("support.ossDesc1")}</p>
              <p>{t("support.ossDesc2")}</p>
              <Flex wrap="wrap" gap={4}>
                <TextLink
                  href="https://forms.gle/VfMJpFrKfSJqRYLA8"
                  target="_blank"
                  rel="noopener noreferrer"
                  align="center"
                  gap={1.5}
                  textStyle="bodyStrong"
                  tone="success"
                >
                  <Box as={ExternalLink} h={3} w={3} /> {t("support.form")}
                </TextLink>
                <TextLink
                  href="https://twitter.com/BPIManager"
                  target="_blank"
                  rel="noopener noreferrer"
                  align="center"
                  gap={1.5}
                  textStyle="bodyStrong"
                  tone="success"
                >
                  <Box asChild h={3} w={3}>
                    <XIcon />
                  </Box>{" "}
                  @BPIManager
                </TextLink>
                <TextLink
                  href="mailto:msqkn310+bpim@gmail.com"
                  align="center"
                  gap={1.5}
                  textStyle="bodyStrong"
                  tone="success"
                >
                  <Box as={Mail} h={3} w={3} /> Email
                </TextLink>
              </Flex>
              <Flex direction="col" gap={2}>
                <Text as="h3" textStyle="heading" tone="default">
                  {t("support.ossReposTitle")}
                </Text>
                {OSS_REPOS.map(({ name, descKey }) => (
                  <Flex key={name} direction="col" gap={0.5}>
                    <TextLink
                      href={`https://github.com/BPIManager/${name}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      align="center"
                      gap={1.5}
                      textStyle="strong"
                      tone="success"
                    >
                      {name}
                      <Box as={ExternalLink} h={3} w={3} />
                    </TextLink>
                    <Text as="p" textStyle="body" tone="muted">
                      {t(descKey)}
                    </Text>
                  </Flex>
                ))}
              </Flex>
            </Flex>

            <Surface
              display="flex"
              variant="sunken"
              padding="lg"
              direction="col"
              justify="center"
              gap={4}
            >
              {OSS_ITEMS.map(({ icon: Icon, titleKey, descKey }, i) => (
                <Flex
                  key={titleKey}
                  align="start"
                  gap={3}
                  rule={i > 0 ? "top" : undefined}
                  padT={i > 0 ? "lg" : undefined}
                >
                  <Swatch
                    display="flex"
                    paint="success"
                    mt={1}
                    h={5}
                    w={5}
                    shrink={0}
                    align="center"
                    justify="center"
                    tone="inverse"
                  >
                    <Box asChild h={3} w={3}>
                      <Icon />
                    </Box>
                  </Swatch>
                  <Flex direction="col" gap={1}>
                    <Text as="p" textStyle="heading" tone="default">
                      {t(titleKey)}
                    </Text>
                    <Text as="p" textStyle="lead" tone="muted">
                      {t(descKey)}
                    </Text>
                  </Flex>
                </Flex>
              ))}
            </Surface>
          </Grid>
        </DashCard>
      </Box>

      <Box padY="xs">
        {isLoading ? (
          <Grid cols={{ base: 1, sm: 2 }} gap={4}>
            {Array.from({ length: 2 }).map((_, i) => (
              <UserRecommendationCardSkeleton key={i} />
            ))}
          </Grid>
        ) : isError ? (
          <FetchErrorState error={isError} />
        ) : (
          <ContributorListView users={data?.supporters ?? []} />
        )}
      </Box>
    </Flex>
  );
};

export default OssSection;
