import { HelpCircle, AlertTriangle } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

const InstructionSection = () => {
  const { t } = useTranslation();

  const infinitasSteps = [
    {
      step: 1,
      text: (
        <>
          {t("import.instruction.infinitas.step1.official")}「
          <Text
            href="https://github.com/kaktuswald/inf-notebook/wiki"
            target="_blank"
            rel="noopener noreferrer"
            underline
            decorationColor="primary-soft"
            underlineOffset="4"
            transition="colors"
            hoverColor="primary"
            hoverDecorationColor="primary"
            variant="inherit"
            as="a"
            color="primary"
          >
            リザルト手帳
          </Text>
          」「
          <Text
            href="https://github.com/olji/Reflux"
            target="_blank"
            rel="noopener noreferrer"
            underline
            decorationColor="primary-soft"
            underlineOffset="4"
            transition="colors"
            hoverColor="primary"
            hoverDecorationColor="primary"
            variant="inherit"
            as="a"
            color="primary"
          >
            Reflux
          </Text>
          」「
          <Text
            href="https://github.com/dj-kata/inf_daken_counter_obsw"
            target="_blank"
            rel="noopener noreferrer"
            underline
            decorationColor="primary-soft"
            underlineOffset="4"
            transition="colors"
            hoverColor="primary"
            hoverDecorationColor="primary"
            variant="inherit"
            as="a"
            color="primary"
          >
            打鍵カウンタ
          </Text>
          」{t("import.instruction.infinitas.step1.suffix")}
        </>
      ),
    },
    { step: 2, text: t("import.instruction.infinitas.step2") },
    { step: 3, text: t("import.instruction.infinitas.step3") },
    { step: 4, text: t("import.instruction.infinitas.step4") },
  ];

  return (
    <Stack
      mdPadding="3xl"
      gap="3xl"
      radius="prominent"
      border="default"
      surface="base"
      padding="xl"
    >
      <Inline
        borderSide="bottom"
        paddingBottom="xl"
        gap="lg"
        align="center"
        border="default"
      >
        <HelpCircle className="h-6 w-6 text-bpim-primary" />
        <Text variant="inherit" as="h3" size="xl" weight="bold" color="text">
          {t("import.instruction.title")}
        </Text>
      </Inline>

      <Stack gap="xl">
        <Stack asChild gap="lg">
          <ul>
            {infinitasSteps.map((item) => (
              <StepItem key={item.step} step={item.step} text={item.text} />
            ))}
          </ul>
        </Stack>

        <div className="rounded-lg border border-bpim-info/20 bg-bpim-info/5 p-4 text-[13px] leading-relaxed">
          <Inline foreground="warning" gap="md" align="start">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <Text as="p" variant="supporting">
              {t("import.instruction.infinitas.note")}
            </Text>
          </Inline>
        </div>
      </Stack>
    </Stack>
  );
};

const StepItem = ({ step, text }: { step: number; text: React.ReactNode }) => (
  <Inline asChild align="start" gap="lg">
    <li className="text-sm leading-relaxed text-bpim-text">
      <Inline asChild align="center" justify="center" radius="full">
        <Text
          width="5"
          className="h-5 bg-bpim-primary shadow-sm shadow-bpim-primary/20"
          variant="inherit"
          size="10px"
          weight="black"
          color="background"
          noShrink
        >
          {step}
        </Text>
      </Inline>
      <div className="pt-0.5">{text}</div>
    </li>
  </Inline>
);

export default InstructionSection;
