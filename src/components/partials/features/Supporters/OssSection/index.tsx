import {
  ExternalLink,
  Sparkles,
  Mail,
  GitPullRequest,
  Bug,
  Code2,
  Globe,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import { XIcon } from "@/components/partials/common/Auth/Buttons";
import { ContributorListView } from "@/components/partials/common/UserList/Supporters/ui";
import UserRecommendationCardSkeleton from "@/components/partials/common/UserList/Card/skeleton";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import { useSupporters } from "@/hooks/users/useSupporters";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Grid, Stack } from "@/components/ui/complex/layout/layout";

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
    <Stack asChild gap="3xl">
      <section id="section-oss">
        <Inline gap="lg" align="center">
          <Inline
            height="10"
            width="10"
            background="green-soft"
            shadow="inner"
            foreground="emerald-400"
            gap="none"
            align="center"
            justify="center"
            radius="card"
          >
            <GitPullRequest className="h-6 w-6" />
          </Inline>
          <Text
            variant="inherit"
            as="h2"
            size="xl"
            weight="bold"
            color="text"
            tracking="tight"
          >
            {t("support.ossSectionTitle")}
          </Text>
        </Inline>

        <div className="relative overflow-hidden rounded-2xl border border-bpim-border bg-bpim-surface p-6 md:p-8">
          <Sparkles className="absolute -right-4 -top-4 h-24 w-24 opacity-[0.03] text-emerald-400" />

          <Grid gap="4xl" lgColumns={2}>
            <Text
              className="space-y-4"
              as="div"
              variant="muted"
              leading="relaxed"
            >
              <p>{t("support.ossDesc1")}</p>
              <p>{t("support.ossDesc2")}</p>
              <Inline gap="xl" wrap align="stretch">
                <a
                  href="https://forms.gle/VfMJpFrKfSJqRYLA8"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 hover:underline"
                >
                  <ExternalLink className="h-3 w-3" /> {t("support.form")}
                </a>
                <a
                  href="https://twitter.com/BPIManager"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 hover:underline"
                >
                  <XIcon className="h-3 w-3" /> @BPIManager
                </a>
                <a
                  href="mailto:msqkn310+bpim@gmail.com"
                  className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 hover:underline"
                >
                  <Mail className="h-3 w-3" /> Email
                </a>
              </Inline>
              <a
                href="https://github.com/BPIManager/BPIManager2"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-bold text-emerald-400 hover:underline"
              >
                github.com/BPIManager/BPIManager2
                <ExternalLink className="h-3 w-3" />
              </a>
            </Text>

            <Stack
              background="background-soft"
              borderColor="muted"
              gap="xl"
              justify="center"
              radius="card"
              padding="2xl"
              border="default"
            >
              {OSS_ITEMS.map(({ icon: Icon, titleKey, descKey }, i) => (
                <div
                  key={titleKey}
                  className={cn(
                    "flex items-start gap-3",
                    i > 0 && "border-t border-bpim-border pt-4",
                  )}
                >
                  <Inline
                    height="5"
                    width="5"
                    background="emerald"
                    foreground="background"
                    gap="none"
                    align="center"
                    justify="center"
                    noShrink
                    radius="full"
                    marginTop="xs"
                  >
                    <Icon className="h-3 w-3" />
                  </Inline>
                  <Stack asChild gap="xs">
                    <div>
                      <Text
                        variant="inherit"
                        as="p"
                        size="13px"
                        weight="bold"
                        color="text"
                      >
                        {t(titleKey)}
                      </Text>
                      <Text as="p" variant="muted">
                        {t(descKey)}
                      </Text>
                    </div>
                  </Stack>
                </div>
              ))}
            </Stack>
          </Grid>
        </div>

        <div className="py-1">
          {isLoading ? (
            <Grid gap="xl" columns={1} smColumns={2}>
              {Array.from({ length: 2 }).map((_, i) => (
                <UserRecommendationCardSkeleton key={i} />
              ))}
            </Grid>
          ) : isError ? (
            <FetchErrorState error={isError} />
          ) : (
            <ContributorListView users={data?.supporters ?? []} />
          )}
        </div>
      </section>
    </Stack>
  );
};

export default OssSection;
