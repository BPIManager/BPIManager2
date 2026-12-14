import { ReactNode } from "react";
import { Sparkles, Swords, ListMusic, Shuffle } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack, Grid } from "@/components/ui/complex/layout/layout";

const FeatureRow = ({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) => (
  <Inline
    background="surface-soft"
    gap="lg"
    align="start"
    radius="lg"
    border="default"
    padding="lg"
  >
    <Inline
      height="8"
      width="8"
      background="primary-soft"
      foreground="primary"
      gap="none"
      align="center"
      justify="center"
      noShrink
      radius="md"
    >
      {icon}
    </Inline>
    <Stack gap="none">
      <Text variant="strong">{title}</Text>
      <Text variant="supporting-relaxed" marginTop="micro">
        {description}
      </Text>
    </Stack>
  </Inline>
);

const AccessibleSection = () => {
  const { t } = useTranslation();

  return (
    <Stack
      background="raised-faint"
      backdropBlur="sm"
      gap="2xl"
      radius="card"
      border="default"
      padding="3xl"
    >
      <Inline gap="xl" align="center">
        <Inline
          background="primary-soft"
          shadow="inner"
          foreground="primary"
          gap="none"
          align="center"
          justify="center"
          noShrink
          radius="card"
          padding="lg"
        >
          <Sparkles className="h-6 w-6" />
        </Inline>
        <div>
          <Text
            as="span"
            variant="inherit"
            size="10px"
            weight="black"
            transform="uppercase"
            tracking="display-wide"
            color="primary-soft"
          >
            {t("login.accessible.tag")}
          </Text>
          <Text
            mdSize="2xl"
            variant="inherit"
            as="h3"
            size="xl"
            weight="bold"
            color="text"
            leading="tight"
          >
            {t("login.accessible.title")}
          </Text>
        </div>
      </Inline>

      <Text as="p" variant="muted" leading="relaxed">
        {t("login.accessible.desc")}
      </Text>

      <Grid gap="lg" mdColumns={3}>
        <FeatureRow
          icon={<Swords className="h-4 w-4" />}
          title={t("login.accessible.feature1.title")}
          description={t("login.accessible.feature1.desc")}
        />
        <FeatureRow
          icon={<ListMusic className="h-4 w-4" />}
          title={t("login.accessible.feature2.title")}
          description={t("login.accessible.feature2.desc")}
        />
        <FeatureRow
          icon={<Shuffle className="h-4 w-4" />}
          title={t("login.accessible.feature3.title")}
          description={t("login.accessible.feature3.desc")}
        />
      </Grid>
    </Stack>
  );
};

export default AccessibleSection;
