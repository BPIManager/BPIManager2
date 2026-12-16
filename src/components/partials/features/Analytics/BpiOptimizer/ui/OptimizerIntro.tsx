import { Save, Sparkles, Target } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const STEPS = [
  {
    icon: Target,
    titleKey: "optimizer.intro.step1Title",
    descKey: "optimizer.intro.step1Desc",
  },
  {
    icon: Sparkles,
    titleKey: "optimizer.intro.step2Title",
    descKey: "optimizer.intro.step2Desc",
  },
  {
    icon: Save,
    titleKey: "optimizer.intro.step3Title",
    descKey: "optimizer.intro.step3Desc",
  },
] as const;

const OptimizerIntro = () => {
  const { t } = useTranslation();

  return (
    <Alert variant="info">
      <Sparkles />
      <Box asChild fontSize="sm" fontWeight="black" color="bpim-text">
        <AlertTitle>{t("optimizer.intro.title")}</AlertTitle>
      </Box>
      <Box asChild w="full" gap={5}>
        <AlertDescription>
          <Text as="p" fontSize="xs" leading="relaxed" color="bpim-muted">
            {t("optimizer.intro.desc")}
          </Text>

          <Flex position="relative" w="full" align="start" justify="between">
            <Box
              pointerEvents="none"
              position="absolute"
              top={4}
              left={4}
              right={4}
              h="px"
              bg="bpim-primary/30"
            />
            {STEPS.map((step) => (
              <Flex
                key={step.titleKey}
                w={{ base: 20, sm: 28 }}
                direction="col"
                align="center"
                gap={1.5}
                textAlign="center"
              >
                <Flex
                  h={8}
                  w={8}
                  shrink={0}
                  align="center"
                  justify="center"
                  rounded="full"
                  border
                  borderColor="bpim-primary/30"
                  bg="bpim-bg"
                  color="bpim-primary"
                >
                  <Box asChild h={3.5} w={3.5}>
                    <step.icon />
                  </Box>
                </Flex>
                <Text
                  fontSize="xs"
                  fontWeight="bold"
                  leading="tight"
                  color="bpim-text"
                >
                  {t(step.titleKey)}
                </Text>
                <Text
                  display={{ base: "hidden", sm: "block" }}
                  fontSize="2xs"
                  leading="snug"
                  color="bpim-muted"
                >
                  {t(step.descKey)}
                </Text>
              </Flex>
            ))}
          </Flex>
        </AlertDescription>
      </Box>
    </Alert>
  );
};

export default OptimizerIntro;
