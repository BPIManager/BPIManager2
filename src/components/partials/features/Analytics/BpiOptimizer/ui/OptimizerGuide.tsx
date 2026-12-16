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
          px={4}
          overflow="hidden"
        >
          <AccordionItem value="guide">
            <Box
              asChild
              fontSize="sm"
              fontWeight="bold"
              color="bpim-muted"
              py={4}
              _hover={{ color: "bpim-text" }}
            >
              <AccordionTrigger>
                <Flex align="center" gap={2}>
                  <Box as={HelpCircle} h={4} w={4} color="bpim-primary" />
                  {t("optimizer.guide.title")}
                </Flex>
              </AccordionTrigger>
            </Box>
            <Flex asChild pb={6} color="bpim-text" direction="col" gap={6}>
              <AccordionContent>
                <Flex as="section" direction="col" gap={2}>
                  <Flex
                    as="h4"
                    fontSize="xs"
                    fontWeight="bold"
                    color="bpim-primary"
                    align="center"
                    gap={2}
                  >
                    <Box as={Target} h={3.5} w={3.5} />{" "}
                    {t("optimizer.guide.conceptTitle")}
                  </Flex>
                  <Text
                    as="p"
                    fontSize="xs"
                    leading="relaxed"
                    color="bpim-muted"
                  >
                    {t("optimizer.guide.concept")}
                  </Text>
                </Flex>

                <Grid cols={{ base: 1, md: 2 }} gap={6}>
                  <Flex as="section" direction="col" gap={3}>
                    <Text
                      as="h4"
                      fontSize="xs"
                      fontWeight="bold"
                      color="bpim-subtle"
                    >
                      {t("optimizer.guide.settingsTitle")}
                    </Text>
                    <Flex as="ul" direction="col" gap={3}>
                      <Flex as="li" gap={3}>
                        <Box
                          as={Zap}
                          h={4}
                          w={4}
                          color="yellow-500"
                          shrink={0}
                        />
                        <Flex direction="col" gap={1}>
                          <Text as="p" fontSize="xs" fontWeight="bold">
                            {t("optimizer.guide.fastestLabel")}
                          </Text>
                          <Text
                            as="p"
                            fontSize="xs"
                            color="bpim-muted"
                            leading="snug"
                          >
                            <b>{t("optimizer.guide.fastestTerm")}</b>
                            {t("optimizer.guide.fastestDesc")}
                            <b>{t("optimizer.guide.flexibleTerm")}</b>
                            {t("optimizer.guide.flexibleDesc")}
                          </Text>
                        </Flex>
                      </Flex>
                      <Flex as="li" gap={3}>
                        <Box
                          as={Star}
                          h={4}
                          w={4}
                          color="bpim-primary"
                          shrink={0}
                        />
                        <Flex direction="col" gap={1}>
                          <Text as="p" fontSize="xs" fontWeight="bold">
                            {t("optimizer.guide.strengthLabel")}
                          </Text>
                          <Text
                            as="p"
                            fontSize="xs"
                            color="bpim-muted"
                            leading="snug"
                          >
                            {t("optimizer.guide.strengthDesc")}
                          </Text>
                        </Flex>
                      </Flex>
                      <Flex as="li" gap={3}>
                        <Box
                          as={TrendingUp}
                          h={4}
                          w={4}
                          color="bpim-primary"
                          shrink={0}
                        />
                        <Flex direction="col" gap={1}>
                          <Text as="p" fontSize="xs" fontWeight="bold">
                            {t("optimizer.guide.considerBpiLabel")}
                          </Text>
                          <Text
                            as="p"
                            fontSize="xs"
                            color="bpim-muted"
                            leading="snug"
                          >
                            {t("optimizer.guide.considerBpiDesc")}
                          </Text>
                        </Flex>
                      </Flex>
                    </Flex>
                  </Flex>

                  <Flex as="section" direction="col" gap={3}>
                    <Text
                      as="h4"
                      fontSize="xs"
                      fontWeight="bold"
                      color="bpim-subtle"
                    >
                      {t("optimizer.guide.resultsTitle")}
                    </Text>
                    <Flex
                      bg="bpim-bg"
                      p={3}
                      rounded="lg"
                      border
                      borderColor="bpim-border"
                      direction="col"
                      gap={2}
                    >
                      <Flex align="center" gap={2}>
                        <Box
                          h={2}
                          w="full"
                          bg="bpim-primary/20"
                          rounded="full"
                          overflow="hidden"
                        >
                          <Box h="full" bg="bpim-primary" w="2/3" />
                        </Box>
                        <Text fontSize="xs" fontWeight="bold" shrink={0}>
                          Impact
                        </Text>
                      </Flex>
                      <Text
                        as="p"
                        fontSize="xs"
                        color="bpim-muted"
                        leading="snug"
                      >
                        {t("optimizer.guide.impactDesc")}
                      </Text>
                    </Flex>
                  </Flex>
                </Grid>

                <Flex as="section" direction="col" gap={2}>
                  <Flex
                    as="h4"
                    fontSize="xs"
                    fontWeight="bold"
                    color="bpim-primary"
                    align="center"
                    gap={2}
                  >
                    <Box as={Save} h={3.5} w={3.5} />{" "}
                    {t("optimizer.guide.saveTitle")}
                  </Flex>
                  <Text
                    as="p"
                    fontSize="xs"
                    leading="relaxed"
                    color="bpim-muted"
                  >
                    {t("optimizer.guide.saveDesc")}
                  </Text>
                  <Flex
                    bg="bpim-bg"
                    border
                    borderColor="bpim-border"
                    rounded="lg"
                    p={3}
                    align="start"
                    gap={2}
                    mt={1}
                  >
                    <Box
                      as={History}
                      h={3.5}
                      w={3.5}
                      color="bpim-muted"
                      shrink={0}
                      mt={0.5}
                    />
                    <Text
                      as="p"
                      fontSize="xs"
                      color="bpim-muted"
                      leading="snug"
                    >
                      {t("optimizer.guide.multiPlanNote")}
                    </Text>
                  </Flex>
                </Flex>

                <Flex
                  bg="bpim-primary/5"
                  border
                  borderColor="bpim-primary/20"
                  rounded="lg"
                  p={4}
                  gap={3}
                >
                  <Box
                    as={Lightbulb}
                    h={5}
                    w={5}
                    color="bpim-primary"
                    shrink={0}
                  />
                  <Flex direction="col" gap={1}>
                    <Text
                      as="p"
                      fontSize="xs"
                      fontWeight="bold"
                      color="bpim-primary"
                    >
                      {t("optimizer.guide.tipTitle")}
                    </Text>
                    <Text
                      as="p"
                      fontSize="xs"
                      color="bpim-muted"
                      leading="relaxed"
                    >
                      {t("optimizer.guide.tipDesc")}
                    </Text>
                  </Flex>
                </Flex>
              </AccordionContent>
            </Flex>
          </AccordionItem>
        </Box>
      </Accordion>
    </Box>
  );
};

export default OptimizerGuide;
