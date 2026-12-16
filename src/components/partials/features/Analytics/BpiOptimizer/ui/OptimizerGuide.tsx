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
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";

const OptimizerGuide = () => {
  const { t } = useTranslation();
  return (
    <Box asChild w="full">
      <Accordion type="single" collapsible>
        <Box
          asChild
          border
          borderColor="bpim-border"
          bg="bpim-surface/50"
          rounded="xl"
          padX="lg"
          overflow="hidden"
        >
          <AccordionItem value="guide">
            <Box
              asChild
              textStyle="heading"
              tone="muted"
              padY="lg"
              _hover={{ color: "bpim-text" }}
            >
              <AccordionTrigger>
                <Flex align="center" gap={2}>
                  <Box as={HelpCircle} h={4} w={4} tone="primary" />
                  {t("optimizer.guide.title")}
                </Flex>
              </AccordionTrigger>
            </Box>
            <Flex asChild padB="xl" tone="default" direction="col" gap={6}>
              <AccordionContent>
                <Flex as="section" direction="col" gap={2}>
                  <Flex
                    as="h4"
                    textStyle="bodyStrong"
                    tone="primary"
                    align="center"
                    gap={2}
                  >
                    <Box as={Target} h={3.5} w={3.5} />{" "}
                    {t("optimizer.guide.conceptTitle")}
                  </Flex>
                  <Text as="p" textStyle="body" prose tone="muted">
                    {t("optimizer.guide.concept")}
                  </Text>
                </Flex>

                <Grid cols={{ base: 1, md: 2 }} gap={6}>
                  <Flex as="section" direction="col" gap={3}>
                    <Text as="h4" textStyle="bodyStrong" tone="subtle">
                      {t("optimizer.guide.settingsTitle")}
                    </Text>
                    <Flex as="ul" direction="col" gap={3}>
                      <Flex as="li" gap={3}>
                        <Box as={Zap} h={4} w={4} tone="warning" shrink={0} />
                        <Flex direction="col" gap={1}>
                          <Text as="p" textStyle="bodyStrong">
                            {t("optimizer.guide.fastestLabel")}
                          </Text>
                          <Text as="p" textStyle="body" tone="muted">
                            <b>{t("optimizer.guide.fastestTerm")}</b>
                            {t("optimizer.guide.fastestDesc")}
                            <b>{t("optimizer.guide.flexibleTerm")}</b>
                            {t("optimizer.guide.flexibleDesc")}
                          </Text>
                        </Flex>
                      </Flex>
                      <Flex as="li" gap={3}>
                        <Box as={Star} h={4} w={4} tone="primary" shrink={0} />
                        <Flex direction="col" gap={1}>
                          <Text as="p" textStyle="bodyStrong">
                            {t("optimizer.guide.strengthLabel")}
                          </Text>
                          <Text as="p" textStyle="body" tone="muted">
                            {t("optimizer.guide.strengthDesc")}
                          </Text>
                        </Flex>
                      </Flex>
                      <Flex as="li" gap={3}>
                        <Box
                          as={TrendingUp}
                          h={4}
                          w={4}
                          tone="primary"
                          shrink={0}
                        />
                        <Flex direction="col" gap={1}>
                          <Text as="p" textStyle="bodyStrong">
                            {t("optimizer.guide.considerBpiLabel")}
                          </Text>
                          <Text as="p" textStyle="body" tone="muted">
                            {t("optimizer.guide.considerBpiDesc")}
                          </Text>
                        </Flex>
                      </Flex>
                    </Flex>
                  </Flex>

                  <Flex as="section" direction="col" gap={3}>
                    <Text as="h4" textStyle="bodyStrong" tone="subtle">
                      {t("optimizer.guide.resultsTitle")}
                    </Text>
                    <Surface
                      display="flex"
                      variant="sunken"
                      padding="md"
                      direction="col"
                      gap={2}
                    >
                      <Flex align="center" gap={2}>
                        <Swatch
                          paint="primarySoft"
                          h={2}
                          w="full"
                          overflow="hidden"
                        >
                          <Swatch
                            paint="primary"
                            shape="square"
                            h="full"
                            w="2/3"
                          />
                        </Swatch>
                        <Text textStyle="bodyStrong" shrink={0}>
                          Impact
                        </Text>
                      </Flex>
                      <Text as="p" textStyle="body" tone="muted">
                        {t("optimizer.guide.impactDesc")}
                      </Text>
                    </Surface>
                  </Flex>
                </Grid>

                <Flex as="section" direction="col" gap={2}>
                  <Flex
                    as="h4"
                    textStyle="bodyStrong"
                    tone="primary"
                    align="center"
                    gap={2}
                  >
                    <Box as={Save} h={3.5} w={3.5} />{" "}
                    {t("optimizer.guide.saveTitle")}
                  </Flex>
                  <Text as="p" textStyle="body" prose tone="muted">
                    {t("optimizer.guide.saveDesc")}
                  </Text>
                  <Surface
                    display="flex"
                    variant="sunken"
                    padding="md"
                    align="start"
                    gap={2}
                  >
                    <Box
                      as={History}
                      h={3.5}
                      w={3.5}
                      tone="muted"
                      shrink={0}
                      mt={0.5}
                    />
                    <Text as="p" textStyle="body" tone="muted">
                      {t("optimizer.guide.multiPlanNote")}
                    </Text>
                  </Surface>
                </Flex>

                <Surface display="flex" variant="accent" padding="lg" gap={3}>
                  <Box as={Lightbulb} h={5} w={5} tone="primary" shrink={0} />
                  <Flex direction="col" gap={1}>
                    <Text as="p" textStyle="bodyStrong" tone="primary">
                      {t("optimizer.guide.tipTitle")}
                    </Text>
                    <Text as="p" textStyle="body" prose tone="muted">
                      {t("optimizer.guide.tipDesc")}
                    </Text>
                  </Flex>
                </Surface>
              </AccordionContent>
            </Flex>
          </AccordionItem>
        </Box>
      </Accordion>
    </Box>
  );
};

export default OptimizerGuide;
