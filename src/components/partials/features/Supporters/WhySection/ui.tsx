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
import Text from "@/components/ui/complex/layout/box/text";

const WhySection = () => {
  const { t } = useTranslation();

  return (
    <Flex as="section" direction="col" gap={6}>
      <Flex align="center" gap={3}>
        <Flex
          h={10}
          w={10}
          align="center"
          justify="center"
          rounded="xl"
          bg="bpim-primary/10"
          color="bpim-primary"
          shadow="inner"
        >
          <Box as={HandHeart} h={6} w={6} />
        </Flex>
        <Text as="h2" fontSize="xl" fontWeight="bold" color="bpim-text">
          {t("support.whyTitle")}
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
            color="bpim-primary"
          />

          <Grid gap={8} cols={{ lg: 2 }}>
            <Flex
              fontSize="sm"
              leading="relaxed"
              color="bpim-muted"
              direction="col"
              gap={4}
            >
              <p>{t("support.whyDesc1")}</p>
              <p>{t("support.whyDesc2")}</p>
              <Flex wrap="wrap" gap={3} pt={2}>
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
                  px={4}
                  py={2}
                  fontSize="sm"
                  fontWeight="bold"
                  color="bpim-primary"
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
                  px={4}
                  py={2}
                  fontSize="sm"
                  fontWeight="bold"
                  color="emerald-400"
                  transition="colors"
                  _hover={{ bg: "emerald-400/10" }}
                >
                  <Box as={GitPullRequest} h={3.5} w={3.5} />
                  {t("support.btnOss")}
                </Flex>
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
              <Flex align="start" gap={3}>
                <Flex
                  mt={1}
                  h={5}
                  w={5}
                  shrink={0}
                  align="center"
                  justify="center"
                  rounded="full"
                  bg="bpim-primary"
                  color="bpim-bg"
                >
                  <Box as={ShieldCheck} h={3} w={3} />
                </Flex>
                <Flex direction="col" gap={1}>
                  <Text
                    as="p"
                    fontSize="sm"
                    fontWeight="bold"
                    color="bpim-text"
                  >
                    {t("support.fairnessTitle")}
                  </Text>
                  <Text as="p" fontSize="sm" color="bpim-muted">
                    {t("support.fairnessDesc1")}
                    <Text fontWeight="bold" color="bpim-primary">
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
                pt={4}
              >
                <Flex
                  mt={1}
                  h={5}
                  w={5}
                  shrink={0}
                  align="center"
                  justify="center"
                  rounded="full"
                  bg="bpim-primary"
                  color="bpim-bg"
                >
                  <Box as={Heart} h={3} w={3} />
                </Flex>
                <Flex direction="col" gap={1}>
                  <Text
                    as="p"
                    fontSize="sm"
                    fontWeight="bold"
                    color="bpim-text"
                  >
                    {t("support.howTitle")}
                  </Text>
                  <Text as="p" fontSize="sm" color="bpim-muted">
                    {t("support.howDesc")}
                  </Text>
                </Flex>
              </Flex>
            </Flex>
          </Grid>
        </DashCard>
      </Box>
    </Flex>
  );
};

export default WhySection;
