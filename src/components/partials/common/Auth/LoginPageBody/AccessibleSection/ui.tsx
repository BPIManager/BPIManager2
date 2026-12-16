import { ReactNode } from "react";
import { Sparkles, Swords, ListMusic, Shuffle } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

const FeatureRow = ({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) => (
  <Flex
    align="start"
    gap={3}
    rounded="lg"
    border
    borderColor="bpim-border"
    bg="bpim-surface/50"
    p={3}
  >
    <Flex
      h={8}
      w={8}
      shrink={0}
      align="center"
      justify="center"
      rounded="md"
      bg="bpim-primary/10"
      tone="primary"
    >
      {icon}
    </Flex>
    <Flex gap={0.5} direction="col">
      <Text textStyle="heading" tone="default">
        {title}
      </Text>
      <Text textStyle="body" prose tone="muted">
        {description}
      </Text>
    </Flex>
  </Flex>
);

const AccessibleSection = () => {
  const { t } = useTranslation();

  return (
    <Flex
      direction="col"
      gap={4}
      rounded="xl"
      border
      borderColor="bpim-border"
      bg="bpim-surface-2/30"
      p={6}
      backdropBlur="sm"
    >
      <Flex align="center" gap={4}>
        <Flex
          shrink={0}
          align="center"
          justify="center"
          rounded="xl"
          bg="bpim-primary/10"
          p={3}
          tone="primary"
          shadow="inner"
        >
          <Box as={Sparkles} h={6} w={6} />
        </Flex>
        <div>
          <Text textStyle="label" tone="primary">
            {t("login.accessible.tag")}
          </Text>
          <Text as="h3" textStyle="display" tone="default">
            {t("login.accessible.title")}
          </Text>
        </div>
      </Flex>

      <Text as="p" textStyle="lead" prose tone="muted">
        {t("login.accessible.desc")}
      </Text>

      <Grid gap={3} cols={{ md: 3 }}>
        <FeatureRow
          icon={<Box as={Swords} h={4} w={4} />}
          title={t("login.accessible.feature1.title")}
          description={t("login.accessible.feature1.desc")}
        />
        <FeatureRow
          icon={<Box as={ListMusic} h={4} w={4} />}
          title={t("login.accessible.feature2.title")}
          description={t("login.accessible.feature2.desc")}
        />
        <FeatureRow
          icon={<Box as={Shuffle} h={4} w={4} />}
          title={t("login.accessible.feature3.title")}
          description={t("login.accessible.feature3.desc")}
        />
      </Grid>
    </Flex>
  );
};

export default AccessibleSection;
