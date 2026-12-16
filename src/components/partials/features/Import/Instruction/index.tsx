import { HelpCircle } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Notice from "@/components/ui/complex/feedback/notice/notice";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const InstructionSection = () => {
  const { t } = useTranslation();

  const infinitasSteps = [
    {
      step: 1,
      text: (
        <>
          {t("import.instruction.infinitas.step1.official")}「
          <Box
            as="a"
            href="https://github.com/kaktuswald/inf-notebook/wiki"
            target="_blank"
            rel="noopener noreferrer"
            color="bpim-primary"
            underline
            decorationColor="bpim-primary/30"
            underlineOffset={4}
            transition="colors"
            _hover={{ color: "bpim-primary", decorationColor: "bpim-primary" }}
          >
            リザルト手帳
          </Box>
          」「
          <Box
            as="a"
            href="https://github.com/olji/Reflux"
            target="_blank"
            rel="noopener noreferrer"
            color="bpim-primary"
            underline
            decorationColor="bpim-primary/30"
            underlineOffset={4}
            transition="colors"
            _hover={{ color: "bpim-primary", decorationColor: "bpim-primary" }}
          >
            Reflux
          </Box>
          」「
          <Box
            as="a"
            href="https://github.com/dj-kata/inf_daken_counter_obsw"
            target="_blank"
            rel="noopener noreferrer"
            color="bpim-primary"
            underline
            decorationColor="bpim-primary/30"
            underlineOffset={4}
            transition="colors"
            _hover={{ color: "bpim-primary", decorationColor: "bpim-primary" }}
          >
            打鍵カウンタ
          </Box>
          」{t("import.instruction.infinitas.step1.suffix")}
        </>
      ),
    },
    { step: 2, text: t("import.instruction.infinitas.step2") },
    { step: 3, text: t("import.instruction.infinitas.step3") },
    { step: 4, text: t("import.instruction.infinitas.step4") },
  ];

  return (
    <Flex asChild direction="col" gap={6} p={{ base: 4, md: 6 }}>
      <DashCard>
        <Flex align="center" gap={3} borderB borderColor="bpim-border" pb={4}>
          <Box as={HelpCircle} h={6} w={6} color="bpim-primary" />
          <Text as="h3" fontSize="xl" fontWeight="bold" color="bpim-text">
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
            <Text as="p" color="bpim-muted">
              {t("import.instruction.infinitas.note")}
            </Text>
          </Notice>
        </Flex>
      </DashCard>
    </Flex>
  );
};

const StepItem = ({ step, text }: { step: number; text: React.ReactNode }) => (
  <Flex
    as="li"
    align="start"
    gap={3}
    fontSize="sm"
    leading="relaxed"
    color="bpim-text"
  >
    <Flex
      as="span"
      h={5}
      w={5}
      shrink={0}
      align="center"
      justify="center"
      rounded="full"
      bg="bpim-primary"
      fontSize="2xs"
      fontWeight="black"
      color="bpim-bg"
      shadow="sm"
      shadowColor="bpim-primary/20"
    >
      {step}
    </Flex>
    <Box pt={0.5}>{text}</Box>
  </Flex>
);

export default InstructionSection;
