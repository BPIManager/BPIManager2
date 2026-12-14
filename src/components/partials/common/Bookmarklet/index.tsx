import { useEffect, useRef, useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  AlertTriangle,
  Bookmark,
  Copy,
  ExternalLink,
  MousePointer2,
} from "lucide-react";
import { iidxUrl } from "@/constants/iidx/eamusementUrls";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/common/useTranslation";
import { SITE_URL } from "@/constants/site/url";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

const BOOKMARKLET_CODE = `javascript:(function(){var s=document.createElement('script');s.src='${SITE_URL}/bookmarklet.js?t='+Date.now();document.body.appendChild(s);})();`;

interface BookmarkletAccordionProps {
  lastStep?: React.ReactNode;
}

const BookmarkletAccordion = ({ lastStep }: BookmarkletAccordionProps = {}) => {
  const { t } = useTranslation();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // navigator は SSR で無いため、hydration 後にのみ判定してハイドレーションミスマッチを避ける。
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMobile(/Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent));
  }, []);

  const iidxLink = (
    <Text
      href={iidxUrl}
      target="_blank"
      rel="noopener noreferrer"
      underline
      decorationColor="primary-soft"
      underlineOffset="4"
      transition="colors"
      hoverDecorationColor="primary"
      variant="inherit"
      as="a"
      weight="bold"
      color="primary"
    >
      {t("import.instruction.iidxSiteLink")}
    </Text>
  );

  const defaultLastStep = <>{t("import.bookmarklet.lastStep")}</>;
  const finalStep = lastStep ?? defaultLastStep;

  const desktopSteps = [
    <>{t("import.bookmarklet.desktop.step1")}</>,
    <>
      {t("import.bookmarklet.desktop.step2.prefix")}
      {iidxLink}
      {t("import.bookmarklet.desktop.step2.suffix")}
    </>,
    <>{t("import.bookmarklet.desktop.step3")}</>,
    finalStep,
  ];

  const mobileSteps = [
    <>{t("import.bookmarklet.mobile.step1")}</>,
    <>{t("import.bookmarklet.mobile.step2")}</>,
    <>
      {t("import.bookmarklet.mobile.step3.prefix")}
      {iidxLink}
      {t("import.bookmarklet.mobile.step3.suffix")}
    </>,
    finalStep,
  ];

  const steps = isMobile ? mobileSteps : desktopSteps;

  return (
    <Accordion
      type="single"
      collapsible
      className="mt-4 overflow-hidden rounded-xl border border-bpim-border bg-bpim-surface-2/40 backdrop-blur-sm"
    >
      <AccordionItem value="bookmarklet" className="border-none">
        <AccordionTrigger className="px-5 py-2 text-sm font-bold text-bpim-text hover:bg-bpim-primary/5 hover:no-underline [&>svg]:text-bpim-muted">
          <Inline gap="lg" align="center">
            <div className="rounded-full bg-bpim-primary/10 p-1.5">
              <Bookmark className="h-4 w-4 text-bpim-primary" />
            </div>
            <span>{t("import.bookmarklet.accordionTitle")}</span>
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
                  <p>{t("import.bookmarklet.warning.main")}</p>
                  <Text as="p" variant="supporting">
                    {t("import.bookmarklet.warning.detailPrefix")}{" "}
                    <Inline asChild inline align="center" gap="micro">
                      <Text
                        href="https://github.com/BPIManager/IIDX-Scraping-Bookmarklet"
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
                    {t("import.bookmarklet.warning.detailSuffix")}
                    <br />
                    {t("import.bookmarklet.warning.proxyNote")}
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
              {t("import.bookmarklet.desc")}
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

            <Stack
              borderSide="top"
              paddingTop="xl"
              gap="xl"
              border="default"
              marginTop="md"
            >
              <Stack gap="md">
                <Text
                  as="label"
                  variant="inherit"
                  size="10px"
                  weight="bold"
                  transform="uppercase"
                  tracking="wider"
                  color="muted"
                >
                  {t("import.bookmarklet.codeLabel")}
                </Text>
                <Inline gap="md" align="center">
                  <input
                    readOnly
                    value={BOOKMARKLET_CODE}
                    onFocus={(e) => e.target.select()}
                    className="min-w-0 flex-1 rounded-md border border-bpim-border bg-bpim-surface px-3 py-2 font-mono text-[11px] text-bpim-muted outline-none focus:border-bpim-primary/50"
                  />
                  <CopyCodeButton />
                </Inline>
              </Stack>

              {!isMobile && (
                <Inline
                  gap="xl"
                  align="center"
                  radius="lg"
                  surface="base"
                  padding="lg"
                  border="default"
                >
                  <BookmarkletButton />
                  <Stack gap="micro">
                    <Inline asChild align="center" gap="sm">
                      <Text as="div" variant="strong-small">
                        <MousePointer2 className="h-3.5 w-3.5 text-bpim-primary" />
                        {t("import.bookmarklet.dragLabel")}
                      </Text>
                    </Inline>
                    <Text as="p" variant="field-hint">
                      {t("import.bookmarklet.dragHint")}
                    </Text>
                  </Stack>
                </Inline>
              )}
            </Stack>
          </Stack>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

const CopyCodeButton = () => {
  const { t } = useTranslation();

  const handleCopy = async () => {
    await navigator.clipboard.writeText(BOOKMARKLET_CODE);
    toast.success(t("import.bookmarklet.copied"));
  };

  return (
    <Button
      onClick={handleCopy}
      hoverBackground="primary"
      borderSide="all"
      borderColor="primary"
      background="primary-soft"
      textSize="sm"
      foreground="primary"
      transition="all"
      hoverForeground="background"
      noShrink
      align="center"
      gap="md"
      paddingX="xl"
      paddingY="md"
      activeScale="sm"
      weight="bold"
    >
      <Copy className="h-4 w-4" />
      {t("import.bookmarklet.copyButton")}
    </Button>
  );
};

const BookmarkletButton = () => {
  const { t } = useTranslation();
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    ref.current?.setAttribute("href", BOOKMARKLET_CODE);
  }, []);

  return (
    <Inline
      asChild
      inline
      align="center"
      gap="md"
      radius="lg"
      border="default"
      paddingX="3xl"
      paddingY="lg"
    >
      <Text
        ref={ref}
        href="#"
        cursor="grab"
        transition="all"
        hoverColor="background"
        selectNone
        className="border-bpim-primary bg-bpim-primary/10 hover:bg-bpim-primary active:cursor-grabbing"
        draggable
        onClick={(e) => e.preventDefault()}
        variant="inherit"
        as="a"
        size="sm"
        weight="black"
        color="primary"
      >
        <Bookmark className="h-4 w-4" />
        {t("import.bookmarklet.button")}
      </Text>
    </Inline>
  );
};

export default BookmarkletAccordion;
