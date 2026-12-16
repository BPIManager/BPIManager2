import { ReactNode } from "react";
import { Sparkles, Swords, ListMusic, Shuffle } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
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
  <Surface display="flex" padding="md" align="start" gap={3}>
    <Swatch
      display="flex"
      paint="primarySoft"
      shape="bar"
      h={8}
      w={8}
      shrink={0}
      align="center"
      justify="center"
      tone="primary"
    >
      {icon}
    </Swatch>
    <Flex gap={0.5} direction="col">
      <Text textStyle="heading" tone="default">
        {title}
      </Text>
      <Text textStyle="body" prose tone="muted">
        {description}
      </Text>
    </Flex>
  </Surface>
);

const AccessibleSection = () => {
  const { t } = useTranslation();

  return (
    <Surface display="flex" padding="xl" direction="col" gap={4}>
      <Flex align="center" gap={4}>
        <Surface
          display="flex"
          variant="accent"
          padding="md"
          shrink={0}
          align="center"
          justify="center"
          tone="primary"
        >
          <Box as={Sparkles} h={6} w={6} />
        </Surface>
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
    </Surface>
  );
};

export default AccessibleSection;
