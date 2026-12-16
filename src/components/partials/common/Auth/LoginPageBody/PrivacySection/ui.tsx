import { ReactNode } from "react";
import { ShieldCheck, Globe, LockIcon, Eye, EyeOff } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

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
  <Flex
    align="center"
    gap={3}
    rounded="lg"
    border
    p={3}
    transition="all"
    borderColor={active ? "bpim-primary/40" : "bpim-border"}
    bg={active ? "bpim-primary/5" : "bpim-surface/50"}
    shadow={active ? "sm" : undefined}
    shadowColor={active ? "bpim-primary/5" : undefined}
    opacity={active ? undefined : 60}
  >
    <Flex
      h={8}
      w={8}
      shrink={0}
      align="center"
      justify="center"
      rounded="md"
      bg={active ? "bpim-primary" : "bpim-surface-2"}
      color={active ? "bpim-bg" : "bpim-muted"}
    >
      {active ? <Box as={Eye} h={4} w={4} /> : <Box as={EyeOff} h={4} w={4} />}
    </Flex>
    <Flex direction="col">
      <Flex
        align="center"
        gap={1.5}
        fontWeight="bold"
        fontSize="sm"
        color="bpim-text"
      >
        <Text fontSize="xs" color={active ? "bpim-primary" : "bpim-muted"}>
          {icon}
        </Text>
        {label}
      </Flex>
      <Text fontSize="2xs" color="bpim-muted" leading="none" mt={1}>
        {description}
      </Text>
    </Flex>
  </Flex>
);

const PrivacySection = () => {
  const { t } = useTranslation();

  return (
    <Flex
      direction="col"
      gap={5}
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
          color="bpim-primary"
          shadow="inner"
        >
          <Box as={ShieldCheck} h={6} w={6} />
        </Flex>
        <div>
          <Text fontSize="2xs" fontWeight="black" color="bpim-primary/80">
            {t("login.privacy.tag")}
          </Text>
          <Text
            as="h3"
            fontSize={{ base: "xl", md: "2xl" }}
            fontWeight="bold"
            leading="tight"
            color="bpim-text"
          >
            {t("login.privacy.title")}
          </Text>
        </div>
      </Flex>

      <Text as="p" fontSize="sm" leading="relaxed" color="bpim-muted">
        {t("login.privacy.desc")}
      </Text>

      <Flex direction="col" gap={3}>
        <Box fontSize="2xs" fontWeight="bold" color="bpim-muted/70" ml={1}>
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
    </Flex>
  );
};

export default PrivacySection;
