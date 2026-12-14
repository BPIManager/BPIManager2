import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Smartphone, AlertTriangle, ExternalLink } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

const ANDROID_APP_URL = "https://github.com/BPIManager/BPIM2-Flutter/releases";

const AndroidAppAccordion = () => {
  const { t } = useTranslation();

  const steps = [
    <>
      <Text
        href={ANDROID_APP_URL}
        target="_blank"
        rel="noopener noreferrer"
        underline
        decorationColor="primary-soft"
        underlineOffset="4"
        transition="colors"
        hoverDecorationColor="primary"
        variant="inherit"
        as="a"
        color="primary"
      >
        {t("import.android.step1.linkText")}
      </Text>
      {t("import.android.step1.suffix")}
    </>,
    <>{t("import.android.step2")}</>,
    <>{t("import.android.step3")}</>,
  ];

  return (
    <Accordion
      type="single"
      collapsible
      className="mt-4 overflow-hidden rounded-xl border border-bpim-border bg-bpim-surface-2/40 backdrop-blur-sm"
    >
      <AccordionItem value="android-app" className="border-none">
        <AccordionTrigger className="px-5 py-2 text-sm font-bold text-bpim-text hover:bg-bpim-primary/5 hover:no-underline [&>svg]:text-bpim-muted">
          <Inline gap="lg" align="center">
            <div className="rounded-full bg-bpim-primary/10 p-1.5">
              <Smartphone className="h-4 w-4 text-bpim-primary" />
            </div>
            <span>{t("import.android.accordionTitle")}</span>
          </Inline>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5">
          <Stack gap="xl">
            <Inline
              textSize="13px"
              borderColor="warning-soft"
              background="warning-soft"
              textLeading="relaxed"
              foreground="text"
              gap="lg"
              align="stretch"
              radius="lg"
              border="default"
              padding="xl"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-bpim-warning" />
              <Stack asChild gap="md">
                <div>
                  <p>{t("import.android.warning.main")}</p>
                  <Text as="p" variant="supporting">
                    {t("import.android.warning.sourcePrefix")}{" "}
                    <Inline asChild inline align="center" gap="micro">
                      <Text
                        href="https://github.com/BPIManager/BPIM2-Flutter"
                        target="_blank"
                        rel="noopener noreferrer"
                        underline
                        decorationColor="text-soft"
                        hoverColor="primary"
                        hoverDecorationColor="primary"
                        variant="inherit"
                        as="a"
                        color="text"
                      >
                        GitHub <ExternalLink className="h-3 w-3" />
                      </Text>
                    </Inline>{" "}
                    {t("import.android.warning.sourceSuffix")}
                  </Text>
                </div>
              </Stack>
            </Inline>

            <Text
              variant="inherit"
              as="p"
              size="13px"
              color="muted"
              leading="relaxed"
            >
              {t("import.android.desc")}
              <Text
                className="mx-1"
                variant="inherit"
                weight="bold"
                color="text"
              >
                {t("import.android.descHighlight")}
              </Text>
              {t("import.android.descSuffix")}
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

            <div className="pt-2">
              <Inline
                asChild
                inline
                align="center"
                gap="md"
                radius="lg"
                border="default"
                paddingX="2xl"
                paddingY="comfortable"
              >
                <Text
                  href={ANDROID_APP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  transition="all"
                  hoverColor="background"
                  className="border-bpim-primary bg-bpim-primary/10 hover:bg-bpim-primary active:scale-95"
                  variant="inherit"
                  as="a"
                  size="sm"
                  weight="bold"
                  color="primary"
                >
                  <Smartphone className="h-4 w-4" />
                  {t("import.android.downloadButton")}
                </Text>
              </Inline>
            </div>
          </Stack>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

export default AndroidAppAccordion;
