import { ReactNode } from "react";
import { ShieldCheck, Globe, LockIcon, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline, Grid } from "@/components/ui/complex/layout/layout";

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
  <div
    className={cn(
      "flex items-center gap-3 rounded-lg border p-3 transition-all",
      active
        ? "border-bpim-primary/40 bg-bpim-primary/5 shadow-sm shadow-bpim-primary/5"
        : "border-bpim-border bg-bpim-surface/50 opacity-60",
    )}
  >
    <div
      className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-md",
        active
          ? "bg-bpim-primary text-bpim-bg"
          : "bg-bpim-surface-2 text-bpim-muted",
      )}
    >
      {active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
    </div>
    <Stack gap="none">
      <Inline asChild align="center" gap="sm">
        <Text as="div" variant="strong">
          <Text
            variant="inherit"
            as="span"
            className={cn(
              "text-xs",
              active ? "text-bpim-primary" : "text-bpim-muted",
            )}
          >
            {icon}
          </Text>
          {label}
        </Text>
      </Inline>
      <Text variant="caption" leading="none" marginTop="xs">
        {description}
      </Text>
    </Stack>
  </div>
);

const PrivacySection = () => {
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
          <ShieldCheck className="h-6 w-6" />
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
            {t("login.privacy.tag")}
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
            {t("login.privacy.title")}
          </Text>
        </div>
      </Inline>

      <Text as="p" variant="muted" leading="relaxed">
        {t("login.privacy.desc")}
      </Text>

      <Stack gap="lg">
        <Text
          as="div"
          variant="inherit"
          size="10px"
          weight="bold"
          transform="uppercase"
          tracking="wider"
          color="muted-strong-dim"
          marginStart="xs"
        >
          {t("login.privacy.states")}
        </Text>
        <Grid gap="lg" smColumns={2}>
          <PrivacyStatusCard
            active={true}
            label={t("login.privacy.public.label")}
            description={t("login.privacy.public.desc")}
            icon={<Globe className="h-4 w-4" />}
          />
          <PrivacyStatusCard
            active={false}
            label={t("login.privacy.private.label")}
            description={t("login.privacy.private.desc")}
            icon={<LockIcon className="h-4 w-4" />}
          />
        </Grid>
      </Stack>
    </Stack>
  );
};

export default PrivacySection;
