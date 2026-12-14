import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Camera, ExternalLink, Info } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import {
  BPIM2_CAMERA_SOURCE_URL,
  BPIM2_CAMERA_URL,
} from "@/constants/site/camera";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

/** リザルト画面を撮影して1曲ずつ登録する BPIM2 Camera の案内 */
const CameraAppAccordion = () => {
  const { t } = useTranslation();

  const steps = [
    <>
      <Text
        href={BPIM2_CAMERA_URL}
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
        {t("import.camera.step1.linkText")}
      </Text>
      {t("import.camera.step1.suffix")}
    </>,
    <>{t("import.camera.step2")}</>,
    <>{t("import.camera.step3")}</>,
  ];

  return (
    <Accordion
      type="single"
      collapsible
      className="mt-4 overflow-hidden rounded-xl border border-bpim-border bg-bpim-surface-2/40 backdrop-blur-sm"
    >
      <AccordionItem value="camera-app" className="border-none">
        <AccordionTrigger className="px-5 py-2 text-sm font-bold text-bpim-text hover:bg-bpim-primary/5 hover:no-underline [&>svg]:text-bpim-muted">
          <Inline gap="lg" align="center">
            <div className="rounded-full bg-bpim-primary/10 p-1.5">
              <Camera className="h-4 w-4 text-bpim-primary" />
            </div>
            <span>{t("import.camera.accordionTitle")}</span>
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
              {t("import.camera.desc")}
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

            <Inline asChild gap="lg" radius="lg" border="default" padding="xl">
              <Text
                className="bg-bpim-bg/40"
                as="div"
                variant="supporting-relaxed"
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-bpim-primary" />
                <Stack asChild gap="xs">
                  <div>
                    <p>{t("import.camera.note")}</p>
                    <Inline asChild inline align="center" gap="micro">
                      <Text
                        href={BPIM2_CAMERA_SOURCE_URL}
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
                    </Inline>
                  </div>
                </Stack>
              </Text>
            </Inline>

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
                  href={BPIM2_CAMERA_URL}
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
                  <Camera className="h-4 w-4" />
                  {t("import.camera.openButton")}
                </Text>
              </Inline>
            </div>
          </Stack>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

export default CameraAppAccordion;
