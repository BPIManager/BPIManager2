import { ReactNode } from "react";
import { ShieldCheck, Globe, LockIcon, Eye, EyeOff } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import Swatch from "@/components/ui/complex/data/swatch/swatch";

const PrivacyStatusCard = ({
  active,
  label,
  description,
  icon,
}: {
  active: boolean;
  label: string;
  description: string;
  icon: ReactNode;
}) => (
  <Surface
    align="center"
    gap={3}
    variant={active ? "accent" : "inset"}
    padding="md"
    display="flex"
    dim={active ? undefined : "medium"}
  >
    <Swatch
      h={8}
      w={8}
      shrink={0}
      align="center"
      justify="center"
      tone={active ? "inverse" : "muted"}
      paint={active ? "primary" : "track"}
      shape="bar"
      display="flex"
    >
      {active ? <Box as={Eye} h={4} w={4} /> : <Box as={EyeOff} h={4} w={4} />}
    </Swatch>
    <Flex gap={1} direction="col">
      <Flex align="center" gap={1.5} textStyle="heading" tone="default">
        <Text textStyle="body" tone={active ? "primary" : "muted"}>
          {icon}
        </Text>
        {label}
      </Flex>
      <Text textStyle="caption" tone="muted">
        {description}
      </Text>
    </Flex>
  </Surface>
);

const PrivacySection = () => {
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
          <Box as={ShieldCheck} h={6} w={6} />
        </Surface>
        <div>
          <Text textStyle="label" tone="primary">
            {t("login.privacy.tag")}
          </Text>
          <Text as="h3" textStyle="display" tone="default">
            {t("login.privacy.title")}
          </Text>
        </div>
      </Flex>

      <Text as="p" textStyle="lead" prose tone="muted">
        {t("login.privacy.desc")}
      </Text>

      <Flex direction="col" gap={3}>
        <Box textStyle="label" tone="muted" ml={1}>
          {t("login.privacy.states")}
        </Box>
        <Grid gap={3} cols={{ sm: 2 }}>
          <PrivacyStatusCard
            active={true}
            label={t("login.privacy.public.label")}
            description={t("login.privacy.public.desc")}
            icon={<Box as={Globe} h={4} w={4} />}
          />
          <PrivacyStatusCard
            active={false}
            label={t("login.privacy.private.label")}
            description={t("login.privacy.private.desc")}
            icon={<Box as={LockIcon} h={4} w={4} />}
          />
        </Grid>
      </Flex>
    </Surface>
  );
};

export default PrivacySection;
