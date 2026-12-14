import {
  HelpCircle,
  History,
  Lightbulb,
  Save,
  Star,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Grid, Stack } from "@/components/ui/complex/layout/layout";

const OptimizerGuide = () => {
  const { t } = useTranslation();
  return (
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem
        value="guide"
        className="border border-bpim-border bg-bpim-surface/50 rounded-xl px-4 overflow-hidden"
      >
        <AccordionTrigger className="text-sm font-bold text-bpim-muted hover:text-bpim-text py-4">
          <Inline gap="md" align="center">
            <HelpCircle className="h-4 w-4 text-bpim-primary" />
            {t("optimizer.guide.title")}
          </Inline>
        </AccordionTrigger>
        <AccordionContent className="pb-6 space-y-6 text-bpim-text">
          <Stack asChild gap="md">
            <section>
              <Inline asChild align="center" gap="md">
                <Text
                  variant="inherit"
                  as="h4"
                  size="xs"
                  weight="black"
                  color="primary"
                  tracking="widest"
                  transform="uppercase"
                >
                  <Target className="h-3.5 w-3.5" />{" "}
                  {t("optimizer.guide.conceptTitle")}
                </Text>
              </Inline>
              <Text as="p" variant="supporting-relaxed">
                {t("optimizer.guide.concept")}
              </Text>
            </section>
          </Stack>

          <Grid gap="3xl" columns={1} mdColumns={2}>
            <Stack asChild gap="lg">
              <section>
                <Text
                  variant="inherit"
                  as="h4"
                  size="xs"
                  weight="black"
                  color="subtle"
                  tracking="widest"
                  transform="uppercase"
                >
                  {t("optimizer.guide.settingsTitle")}
                </Text>
                <Stack asChild gap="lg">
                  <ul>
                    <Inline asChild gap="lg" align="stretch">
                      <li>
                        <Zap className="h-4 w-4 text-yellow-500 shrink-0" />
                        <Stack asChild gap="xs">
                          <div>
                            <Text
                              variant="inherit"
                              as="p"
                              size="xs"
                              weight="bold"
                            >
                              {t("optimizer.guide.fastestLabel")}
                            </Text>
                            <Text as="p" variant="supporting" leading="snug">
                              <b>{t("optimizer.guide.fastestTerm")}</b>
                              {t("optimizer.guide.fastestDesc")}
                              <b>{t("optimizer.guide.flexibleTerm")}</b>
                              {t("optimizer.guide.flexibleDesc")}
                            </Text>
                          </div>
                        </Stack>
                      </li>
                    </Inline>
                    <Inline asChild gap="lg" align="stretch">
                      <li>
                        <Star className="h-4 w-4 text-bpim-primary shrink-0" />
                        <Stack asChild gap="xs">
                          <div>
                            <Text
                              variant="inherit"
                              as="p"
                              size="xs"
                              weight="bold"
                            >
                              {t("optimizer.guide.strengthLabel")}
                            </Text>
                            <Text as="p" variant="supporting" leading="snug">
                              {t("optimizer.guide.strengthDesc")}
                            </Text>
                          </div>
                        </Stack>
                      </li>
                    </Inline>
                    <Inline asChild gap="lg" align="stretch">
                      <li>
                        <TrendingUp className="h-4 w-4 text-bpim-primary shrink-0" />
                        <Stack asChild gap="xs">
                          <div>
                            <Text
                              variant="inherit"
                              as="p"
                              size="xs"
                              weight="bold"
                            >
                              {t("optimizer.guide.considerBpiLabel")}
                            </Text>
                            <Text as="p" variant="supporting" leading="snug">
                              {t("optimizer.guide.considerBpiDesc")}
                            </Text>
                          </div>
                        </Stack>
                      </li>
                    </Inline>
                  </ul>
                </Stack>
              </section>
            </Stack>

            <Stack asChild gap="lg">
              <section>
                <Text
                  variant="inherit"
                  as="h4"
                  size="xs"
                  weight="black"
                  color="subtle"
                  tracking="widest"
                  transform="uppercase"
                >
                  {t("optimizer.guide.resultsTitle")}
                </Text>
                <Stack asChild gap="md">
                  <div className="bg-bpim-bg p-3 rounded-lg border border-bpim-border">
                    <Inline gap="md" align="center">
                      <div className="h-2 w-full bg-bpim-primary/20 rounded-full overflow-hidden">
                        <div className="h-full bg-bpim-primary w-2/3" />
                      </div>
                      <Text variant="inherit" size="xs" weight="bold" noShrink>
                        Impact
                      </Text>
                    </Inline>
                    <Text as="p" variant="supporting" leading="snug">
                      {t("optimizer.guide.impactDesc")}
                    </Text>
                  </div>
                </Stack>
              </section>
            </Stack>
          </Grid>

          <Stack asChild gap="md">
            <section>
              <Inline asChild align="center" gap="md">
                <Text
                  variant="inherit"
                  as="h4"
                  size="xs"
                  weight="black"
                  color="primary"
                  tracking="widest"
                  transform="uppercase"
                >
                  <Save className="h-3.5 w-3.5" />{" "}
                  {t("optimizer.guide.saveTitle")}
                </Text>
              </Inline>
              <Text as="p" variant="supporting-relaxed">
                {t("optimizer.guide.saveDesc")}
              </Text>
              <Inline
                gap="md"
                align="start"
                surface="background"
                border="default"
                radius="lg"
                padding="lg"
                marginTop="xs"
              >
                <History className="h-3.5 w-3.5 text-bpim-muted shrink-0 mt-0.5" />
                <Text as="p" variant="supporting" leading="snug">
                  {t("optimizer.guide.multiPlanNote")}
                </Text>
              </Inline>
            </section>
          </Stack>

          <Inline
            background="primary-faint"
            borderColor="primary-faint-20"
            gap="lg"
            align="stretch"
            border="default"
            radius="lg"
            padding="xl"
          >
            <Lightbulb className="h-5 w-5 text-bpim-primary shrink-0" />
            <Stack asChild gap="xs">
              <div>
                <Text
                  variant="inherit"
                  as="p"
                  size="xs"
                  weight="bold"
                  color="primary"
                >
                  {t("optimizer.guide.tipTitle")}
                </Text>
                <Text as="p" variant="supporting-relaxed">
                  {t("optimizer.guide.tipDesc")}
                </Text>
              </div>
            </Stack>
          </Inline>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

export default OptimizerGuide;
