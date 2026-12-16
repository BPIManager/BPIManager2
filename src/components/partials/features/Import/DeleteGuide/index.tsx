import Link from "next/link";
import GuideAccordion from "@/components/ui/complex/navigation/guide-accordion/guide-accordion";
import StepList from "@/components/ui/complex/data/step-list/step-list";
import { LifeBuoy } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useUser } from "@/contexts/users/UserContext";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

const DeleteGuideAccordion = () => {
  const { t } = useTranslation();
  const { user } = useUser();

  const steps = [
    t("import.deleteGuide.step1"),
    t("import.deleteGuide.step2"),
    t("import.deleteGuide.step3"),
  ];

  return (
    <GuideAccordion
      tone="danger"
      value="delete-guide"
      icon={LifeBuoy}
      title={t("import.deleteGuide.accordionTitle")}
    >
      <Text as="p" textStyle="lead" prose tone="muted">
        {t("import.deleteGuide.desc")}
      </Text>

      <StepList steps={steps} />

      {user?.userId && (
        <TextLink
          variant="inline"
          asChild
          w="fit"
          align="center"
          gap={1}
          textStyle="lead"
          tone="primary"
        >
          <Link
            href={{
              pathname: `/users/${user.userId}/logs/${latestVersion}`,
              query: { groupedBy: "createdAt" },
            }}
          >
            {t("import.deleteGuide.linkText")}
          </Link>
        </TextLink>
      )}
    </GuideAccordion>
  );
};

export default DeleteGuideAccordion;
