import {
  Heart,
  Sparkles,
  ShieldCheck,
  GitPullRequest,
  HandHeart,
} from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";

const WhySection = () => {
  const { t } = useTranslation();

  return (
    <Flex as="section" direction="col" gap={6}>
      <Flex align="center" gap={3}>
        <Surface
          display="flex"
          variant="accent"
          h={10}
          w={10}
          align="center"
          justify="center"
          tone="primary"
        >
          <Box as={HandHeart} h={6} w={6} />
        </Surface>
        <Text as="h2" textStyle="display" tone="default">
          {t("support.whyTitle")}
        </Text>
      </Flex>

      <Box asChild position="relative" overflow="hidden">
        <DashCard padding="xl">
          <Box
            as={Sparkles}
            position="absolute"
            right={-4}
            top={-4}
            h={24}
            w={24}
            opacity="[0.03]"
            tone="primary"
          />

          <Grid gap={8} cols={{ lg: 2 }}>
            <Flex textStyle="lead" prose tone="muted" direction="col" gap={4}>
              <p>{t("support.whyDesc1")}</p>
              <p>{t("support.whyDesc2")}</p>
              <Flex wrap="wrap" gap={3} padT="sm">
                <Flex
                  as="button"
                  type="button"
                  onClick={() =>
                    document
                      .getElementById("section-donation")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  align="center"
                  gap={2}
                  rounded="xl"
                  border
                  borderColor="bpim-primary/30"
                  bg="bpim-primary/5"
                  padX="lg"
                  padY="sm"
                  textStyle="heading"
                  tone="primary"
                  transition="colors"
                  _hover={{ bg: "bpim-primary/10" }}
                >
                  <Box as={Heart} h={3.5} w={3.5} />
                  {t("support.btnDonate")}
                </Flex>
                <Flex
                  as="button"
                  type="button"
                  onClick={() =>
                    document
                      .getElementById("section-oss")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  align="center"
                  gap={2}
                  rounded="xl"
                  border
                  borderColor="emerald-400/30"
                  bg="emerald-400/5"
                  padX="lg"
                  padY="sm"
                  textStyle="heading"
                  tone="success"
                  transition="colors"
                  _hover={{ bg: "emerald-400/10" }}
                >
                  <Box as={GitPullRequest} h={3.5} w={3.5} />
                  {t("support.btnOss")}
                </Flex>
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
              <Flex align="start" gap={3}>
                <Swatch
                  display="flex"
                  paint="primary"
                  mt={1}
                  h={5}
                  w={5}
                  shrink={0}
                  align="center"
                  justify="center"
                  tone="inverse"
                >
                  <Box as={ShieldCheck} h={3} w={3} />
                </Swatch>
                <Flex direction="col" gap={1}>
                  <Text as="p" textStyle="heading" tone="default">
                    {t("support.fairnessTitle")}
                  </Text>
                  <Text as="p" textStyle="lead" tone="muted">
                    {t("support.fairnessDesc1")}
                    <Text textStyle="strong" tone="primary">
                      {t("support.fairnessHighlight")}
                    </Text>
                    {t("support.fairnessDesc2")}
                  </Text>
                </Flex>
              </Flex>

              <Flex
                align="start"
                gap={3}
                borderT
                borderColor="bpim-border"
                padT="lg"
              >
                <Swatch
                  display="flex"
                  paint="primary"
                  mt={1}
                  h={5}
                  w={5}
                  shrink={0}
                  align="center"
                  justify="center"
                  tone="inverse"
                >
                  <Box as={Heart} h={3} w={3} />
                </Swatch>
                <Flex direction="col" gap={1}>
                  <Text as="p" textStyle="heading" tone="default">
                    {t("support.howTitle")}
                  </Text>
                  <Text as="p" textStyle="lead" tone="muted">
                    {t("support.howDesc")}
                  </Text>
                </Flex>
              </Flex>
            </Surface>
          </Grid>
        </DashCard>
      </Box>
    </Flex>
  );
};

export default WhySection;
