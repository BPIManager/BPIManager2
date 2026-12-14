import { Save, Sparkles, Target } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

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
    <Alert
      variant="info"
      className="bg-linear-to-br from-bpim-primary/[0.07] via-transparent to-transparent"
    >
      <Sparkles />
      <AlertTitle className="text-sm font-black text-bpim-text">
        {t("optimizer.intro.title")}
      </AlertTitle>
      <AlertDescription className="w-full gap-5">
        <Text as="p" variant="supporting-relaxed">
          {t("optimizer.intro.desc")}
        </Text>

        <Inline
          position="relative"
          gap="none"
          align="start"
          justify="between"
          fullWidth
        >
          <div className="pointer-events-none absolute top-4 left-4 right-4 h-px bg-linear-to-r from-bpim-primary/40 via-bpim-primary/20 to-bpim-primary/40" />
          {STEPS.map((step) => (
            <Stack
              key={step.titleKey}
              width="20"
              smWidth="28"
              gap="sm"
              align="center"
              textAlign="center"
            >
              <Inline
                height="8"
                width="8"
                borderColor="primary-soft"
                foreground="primary"
                gap="none"
                align="center"
                justify="center"
                noShrink
                radius="full"
                border="default"
                surface="background"
              >
                <step.icon className="h-3.5 w-3.5" />
              </Inline>
              <Text
                variant="inherit"
                size="11px"
                weight="bold"
                color="text"
                leading="tight"
              >
                {t(step.titleKey)}
              </Text>
              <Text
                display="hidden"
                smDisplay="block"
                variant="caption"
                leading="snug"
              >
                {t(step.descKey)}
              </Text>
            </Stack>
          ))}
        </Inline>
      </AlertDescription>
    </Alert>
  );
};

export default OptimizerIntro;
