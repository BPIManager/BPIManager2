import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { LifeBuoy } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useUser } from "@/contexts/users/UserContext";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

const DeleteGuideAccordion = () => {
  const { t } = useTranslation();
  const { user } = useUser();

  const steps = [
    t("import.deleteGuide.step1"),
    t("import.deleteGuide.step2"),
    t("import.deleteGuide.step3"),
  ];

  return (
    <Accordion
      type="single"
      collapsible
      className="mt-4 overflow-hidden rounded-xl border border-bpim-danger/40 bg-bpim-danger/5"
    >
      <AccordionItem value="delete-guide" className="border-none">
        <AccordionTrigger className="px-5 py-2 text-sm font-bold text-bpim-text hover:bg-bpim-danger/10 hover:no-underline [&>svg]:text-bpim-muted">
          <Inline gap="lg" align="center">
            <div className="rounded-full bg-bpim-danger/15 p-1.5">
              <LifeBuoy className="h-4 w-4 text-bpim-danger" />
            </div>
            <span>{t("import.deleteGuide.accordionTitle")}</span>
          </Inline>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5">
          <Stack gap="xl">
            <Text
              variant="inherit"
              as="p"
              size="13px"
              color="muted"
              leading="relaxed"
            >
              {t("import.deleteGuide.desc")}
            </Text>

            <Stack asChild gap="lg">
              <ol>
                {steps.map((text, i) => (
                  <Inline asChild align="start" gap="lg">
                    <li
                      key={i}
                      className="text-[13px] leading-relaxed text-bpim-text"
                    >
                      <Inline
                        asChild
                        align="center"
                        justify="center"
                        radius="full"
                      >
                        <Text
                          width="5"
                          className="h-5 bg-bpim-primary shadow-sm shadow-bpim-primary/20"
                          variant="inherit"
                          size="10px"
                          weight="black"
                          color="background"
                          noShrink
                        >
                          {i + 1}
                        </Text>
                      </Inline>
                      <div className="pt-0.5">{text}</div>
                    </li>
                  </Inline>
                ))}
              </ol>
            </Stack>

            {user?.userId && (
              <Link
                href={{
                  pathname: `/users/${user.userId}/logs/${latestVersion}`,
                  query: { groupedBy: "createdAt" },
                }}
                className="inline-flex w-fit items-center gap-1 text-[13px] text-bpim-primary underline decoration-bpim-primary/30 underline-offset-4 transition-colors hover:decoration-bpim-primary"
              >
                {t("import.deleteGuide.linkText")}
              </Link>
            )}
          </Stack>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

export default DeleteGuideAccordion;
