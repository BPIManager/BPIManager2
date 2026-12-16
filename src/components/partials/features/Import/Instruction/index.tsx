import { HelpCircle } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Notice from "@/components/ui/complex/feedback/notice/notice";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

const InstructionSection = () => {
  const { t } = useTranslation();

  const infinitasSteps = [
    {
      step: 1,
      text: (
        <>
          {t("import.instruction.infinitas.step1.official")}「
          <TextLink
            variant="inline"
            href="https://github.com/kaktuswald/inf-notebook/wiki"
            target="_blank"
            rel="noopener noreferrer"
            tone="primary"
          >
            リザルト手帳
          </TextLink>
          」「
          <TextLink
            variant="inline"
            href="https://github.com/olji/Reflux"
            target="_blank"
            rel="noopener noreferrer"
            tone="primary"
          >
            Reflux
          </TextLink>
          」「
          <TextLink
            variant="inline"
            href="https://github.com/dj-kata/inf_daken_counter_obsw"
            target="_blank"
            rel="noopener noreferrer"
            tone="primary"
          >
            打鍵カウンタ
          </TextLink>
          」{t("import.instruction.infinitas.step1.suffix")}
        </>
      ),
    },
    { step: 2, text: t("import.instruction.infinitas.step2") },
    { step: 3, text: t("import.instruction.infinitas.step3") },
    { step: 4, text: t("import.instruction.infinitas.step4") },
  ];

  return (
    <Flex asChild direction="col" gap={6}>
      <DashCard padding="lg">
        <Flex
          align="center"
          gap={3}
          borderB
          borderColor="bpim-border"
          padB="lg"
        >
          <Box as={HelpCircle} h={6} w={6} tone="primary" />
          <Text as="h3" textStyle="display" tone="default">
            {t("import.instruction.title")}
          </Text>
        </Flex>

        <Flex direction="col" gap={4}>
          <Flex as="ul" direction="col" gap={3}>
            {infinitasSteps.map((item) => (
              <StepItem key={item.step} step={item.step} text={item.text} />
            ))}
          </Flex>

          <Notice tone="warning">
            <Text as="p" tone="muted">
              {t("import.instruction.infinitas.note")}
            </Text>
          </Notice>
        </Flex>
      </DashCard>
    </Flex>
  );
};

const StepItem = ({ step, text }: { step: number; text: React.ReactNode }) => (
  <Flex as="li" align="start" gap={3} textStyle="lead" prose tone="default">
    <Flex
      as="span"
      h={5}
      w={5}
      shrink={0}
      align="center"
      justify="center"
      rounded="full"
      bg="bpim-primary"
      textStyle="label"
      tone="inverse"
      shadow="sm"
      shadowColor="bpim-primary/20"
    >
      {step}
    </Flex>
    <Box padT="xs">{text}</Box>
  </Flex>
);

export default InstructionSection;
