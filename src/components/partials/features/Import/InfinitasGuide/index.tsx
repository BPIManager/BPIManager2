import { Gamepad2 } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import GuideAccordion from "@/components/ui/complex/navigation/guide-accordion/guide-accordion";
import StepList from "@/components/ui/complex/data/step-list/step-list";
import Notice from "@/components/ui/complex/feedback/notice/notice";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

/** INFINITAS のプレーデータを取り込む手順 */
const InfinitasGuideAccordion = () => {
  const { t } = useTranslation();

  const steps = [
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
    </>,
    t("import.instruction.infinitas.step2"),
    t("import.instruction.infinitas.step3"),
    t("import.instruction.infinitas.step4"),
  ];

  return (
    <GuideAccordion
      value="infinitas"
      icon={Gamepad2}
      title={t("import.instruction.title")}
    >
      <StepList steps={steps} />
      <Notice tone="warning">{t("import.instruction.infinitas.note")}</Notice>
    </GuideAccordion>
  );
};

export default InfinitasGuideAccordion;
