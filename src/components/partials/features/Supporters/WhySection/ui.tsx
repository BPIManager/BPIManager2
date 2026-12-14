import {
  Heart,
  Sparkles,
  ShieldCheck,
  GitPullRequest,
  HandHeart,
} from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Grid, Stack } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

const WhySection = () => {
  const { t } = useTranslation();

  return (
    <Stack asChild gap="3xl">
      <section>
        <Inline gap="lg" align="center">
          <Inline
            height="10"
            width="10"
            background="primary-soft"
            shadow="inner"
            foreground="primary"
            gap="none"
            align="center"
            justify="center"
            radius="card"
          >
            <HandHeart className="h-6 w-6" />
          </Inline>
          <Text
            variant="inherit"
            as="h2"
            size="xl"
            weight="bold"
            color="text"
            tracking="tight"
          >
            {t("support.whyTitle")}
          </Text>
        </Inline>

        <div className="relative overflow-hidden rounded-2xl border border-bpim-border bg-bpim-surface p-6 md:p-8">
          <Sparkles className="absolute -right-4 -top-4 h-24 w-24 opacity-[0.03] text-bpim-primary" />

          <Grid gap="4xl" lgColumns={2}>
            <Text
              className="space-y-4"
              as="div"
              variant="muted"
              leading="relaxed"
            >
              <p>{t("support.whyDesc1")}</p>
              <p>{t("support.whyDesc2")}</p>
              <Inline paddingTop="md" gap="lg" wrap align="stretch">
                <Button
                  variant="unstyled"
                  radius="control"
                  type="button"
                  onClick={() =>
                    document
                      .getElementById("section-donation")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  borderSide="all"
                  borderColor="primary-soft"
                  background="primary-faint"
                  textSize="sm"
                  foreground="primary"
                  transition="colors"
                  hoverBackground="primary-soft"
                  display="flex"
                  align="center"
                  gap="md"
                  paddingX="xl"
                  paddingY="md"
                  weight="bold"
                >
                  <Heart className="h-3.5 w-3.5" />
                  {t("support.btnDonate")}
                </Button>
                <Button
                  variant="unstyled"
                  radius="control"
                  type="button"
                  onClick={() =>
                    document
                      .getElementById("section-oss")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  borderSide="all"
                  borderColor="emerald-soft"
                  background="emerald-faint"
                  textSize="sm"
                  foreground="emerald-400"
                  transition="colors"
                  hoverBackground="emerald-soft"
                  display="flex"
                  align="center"
                  gap="md"
                  paddingX="xl"
                  paddingY="md"
                  weight="bold"
                >
                  <GitPullRequest className="h-3.5 w-3.5" />
                  {t("support.btnOss")}
                </Button>
              </Inline>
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
              <Inline gap="lg" align="start">
                <Inline
                  height="5"
                  width="5"
                  background="primary"
                  foreground="background"
                  gap="none"
                  align="center"
                  justify="center"
                  noShrink
                  radius="full"
                  marginTop="xs"
                >
                  <ShieldCheck className="h-3 w-3" />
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
                      {t("support.fairnessTitle")}
                    </Text>
                    <Text as="p" variant="muted">
                      {t("support.fairnessDesc1")}
                      <Text variant="inherit" weight="bold" color="primary">
                        {t("support.fairnessHighlight")}
                      </Text>
                      {t("support.fairnessDesc2")}
                    </Text>
                  </div>
                </Stack>
              </Inline>

              <Inline
                borderSide="top"
                paddingTop="xl"
                gap="lg"
                align="start"
                border="default"
              >
                <Inline
                  height="5"
                  width="5"
                  background="primary"
                  foreground="background"
                  gap="none"
                  align="center"
                  justify="center"
                  noShrink
                  radius="full"
                  marginTop="xs"
                >
                  <Heart className="h-3 w-3" />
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
                      {t("support.howTitle")}
                    </Text>
                    <Text as="p" variant="muted">
                      {t("support.howDesc")}
                    </Text>
                  </div>
                </Stack>
              </Inline>
            </Stack>
          </Grid>
        </div>
      </section>
    </Stack>
  );
};

export default WhySection;
