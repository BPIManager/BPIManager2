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
import Text from "@/components/ui/complex/layout/box/text";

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

const OssSection = ({ data, isLoading, isError }: UseSupportersResult) => {
  const { t } = useTranslation();

  return (
    <Flex as="section" id="section-oss" direction="col" gap={6}>
      <Flex align="center" gap={3}>
        <Flex
          h={10}
          w={10}
          align="center"
          justify="center"
          rounded="xl"
          bg="emerald-400/10"
          color="emerald-400"
          shadow="inner"
        >
          <Box as={GitPullRequest} h={6} w={6} />
        </Flex>
        <Text as="h2" fontSize="xl" fontWeight="bold" color="bpim-text">
          {t("support.ossSectionTitle")}
        </Text>
      </Flex>

      <Box asChild position="relative" overflow="hidden" p={{ base: 6, md: 8 }}>
        <DashCard>
          <Box
            as={Sparkles}
            position="absolute"
            right={-4}
            top={-4}
            h={24}
            w={24}
            opacity="[0.03]"
            color="emerald-400"
          />

          <Grid gap={8} cols={{ lg: 2 }}>
            <Flex
              fontSize="sm"
              leading="relaxed"
              color="bpim-muted"
              direction="col"
              gap={4}
            >
              <p>{t("support.ossDesc1")}</p>
              <p>{t("support.ossDesc2")}</p>
              <Flex wrap="wrap" gap={4}>
                <Flex
                  as="a"
                  href="https://forms.gle/VfMJpFrKfSJqRYLA8"
                  target="_blank"
                  rel="noopener noreferrer"
                  align="center"
                  gap={1.5}
                  fontSize="xs"
                  fontWeight="bold"
                  color="emerald-400"
                  _hover={{ underline: true }}
                >
                  <Box as={ExternalLink} h={3} w={3} /> {t("support.form")}
                </Flex>
                <Flex
                  as="a"
                  href="https://twitter.com/BPIManager"
                  target="_blank"
                  rel="noopener noreferrer"
                  align="center"
                  gap={1.5}
                  fontSize="xs"
                  fontWeight="bold"
                  color="emerald-400"
                  _hover={{ underline: true }}
                >
                  <Box asChild h={3} w={3}>
                    <XIcon />
                  </Box>{" "}
                  @BPIManager
                </Flex>
                <Flex
                  as="a"
                  href="mailto:msqkn310+bpim@gmail.com"
                  align="center"
                  gap={1.5}
                  fontSize="xs"
                  fontWeight="bold"
                  color="emerald-400"
                  _hover={{ underline: true }}
                >
                  <Box as={Mail} h={3} w={3} /> Email
                </Flex>
              </Flex>
              <Flex
                as="a"
                inline
                href="https://github.com/BPIManager/BPIManager2"
                target="_blank"
                rel="noopener noreferrer"
                align="center"
                gap={1.5}
                fontWeight="bold"
                color="emerald-400"
                _hover={{ underline: true }}
              >
                github.com/BPIManager/BPIManager2
                <Box as={ExternalLink} h={3} w={3} />
              </Flex>
            </Flex>

            <Flex
              direction="col"
              justify="center"
              gap={4}
              rounded="xl"
              bg="bpim-bg/40"
              p={5}
              border
              borderColor="bpim-border/50"
            >
              {OSS_ITEMS.map(({ icon: Icon, titleKey, descKey }, i) => (
                <Flex
                  key={titleKey}
                  align="start"
                  gap={3}
                  borderT={i > 0 ? true : undefined}
                  borderColor={i > 0 ? "bpim-border" : undefined}
                  pt={i > 0 ? 4 : undefined}
                >
                  <Flex
                    mt={1}
                    h={5}
                    w={5}
                    shrink={0}
                    align="center"
                    justify="center"
                    rounded="full"
                    bg="emerald-400"
                    color="bpim-bg"
                  >
                    <Box asChild h={3} w={3}>
                      <Icon />
                    </Box>
                  </Flex>
                  <Flex direction="col" gap={1}>
                    <Text
                      as="p"
                      fontSize="sm"
                      fontWeight="bold"
                      color="bpim-text"
                    >
                      {t(titleKey)}
                    </Text>
                    <Text as="p" fontSize="sm" color="bpim-muted">
                      {t(descKey)}
                    </Text>
                  </Flex>
                </Flex>
              ))}
            </Flex>
          </Grid>
        </DashCard>
      </Box>

      <Box py={1}>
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
