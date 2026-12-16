import { Save, Sparkles, Target } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Surface from "@/components/ui/complex/layout/surface/surface";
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
      <Box asChild textStyle="heading" tone="default">
        <AlertTitle>{t("optimizer.intro.title")}</AlertTitle>
      </Box>
      <Box asChild w="full" gap={4}>
        <AlertDescription>
          <Text as="p" textStyle="body" prose tone="muted">
            {t("optimizer.intro.desc")}
          </Text>

          <Flex position="relative" w="full" align="start" justify="between">
            <Swatch
              paint="primarySoft"
              shape="square"
              pointerEvents="none"
              position="absolute"
              top={4}
              left={4}
              right={4}
              h="px"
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
                <Surface
                  display="flex"
                  variant="accent"
                  shape="pill"
                  h={8}
                  w={8}
                  shrink={0}
                  align="center"
                  justify="center"
                  tone="primary"
                >
                  <Box asChild h={3.5} w={3.5}>
                    <step.icon />
                  </Box>
                </Surface>
                <Text textStyle="bodyStrong" tone="default">
                  {t(step.titleKey)}
                </Text>
                <Text
                  display={{ base: "hidden", sm: "block" }}
                  textStyle="caption"
                  tone="muted"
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
