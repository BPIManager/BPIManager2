import { useEffect, useRef, useState } from "react";
import GuideAccordion from "@/components/ui/complex/navigation/guide-accordion/guide-accordion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import StepList from "@/components/ui/complex/data/step-list/step-list";
import { Bookmark, Copy, ExternalLink, MousePointer2 } from "lucide-react";
import { iidxUrl } from "@/constants/iidx/eamusementUrls";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/common/useTranslation";
import { SITE_URL } from "@/constants/site/url";
import Notice from "@/components/ui/complex/feedback/notice/notice";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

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
    <TextLink
      variant="inline"
      href={iidxUrl}
      target="_blank"
      rel="noopener noreferrer"
      textStyle="strong"
      tone="primary"
    >
      {t("import.instruction.iidxSiteLink")}
    </TextLink>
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
    <GuideAccordion
      value="bookmarklet"
      icon={Bookmark}
      title={t("import.bookmarklet.accordionTitle")}
      description={t("import.bookmarklet.summary")}
    >
      <Notice tone="warning">
        <Flex direction="col" gap={2}>
          <p>{t("import.bookmarklet.warning.main")}</p>
          <Text as="p" textStyle="body" tone="muted">
            {t("import.bookmarklet.warning.detailPrefix")}{" "}
            <TextLink
              variant="inline"
              href="https://github.com/BPIManager/IIDX-Scraping-Bookmarklet"
              target="_blank"
              rel="noopener noreferrer"
              align="center"
              gap={0.5}
              tone="default"
            >
              GitHub <Box as={ExternalLink} h={3} w={3} />
            </TextLink>{" "}
            {t("import.bookmarklet.warning.detailSuffix")}
            <br />
            {t("import.bookmarklet.warning.proxyNote")}
          </Text>
        </Flex>
      </Notice>

      <Text as="p" textStyle="lead" prose tone="muted">
        {t("import.bookmarklet.desc")}
      </Text>

      <StepList steps={steps} />

      <Flex direction="col" gap={4} rule="top" padT="lg">
        <Flex direction="col" gap={2}>
          <Text as="label" textStyle="label" tone="muted">
            {t("import.bookmarklet.codeLabel")}
          </Text>
          <Flex align="center" gap={2}>
            <Box
              asChild
              minW={0}
              flex={1}
              textStyle="body"
              numeric
              tone="muted"
            >
              <Input
                readOnly
                value={BOOKMARKLET_CODE}
                onFocus={(e) => e.target.select()}
              />
            </Box>
            <CopyCodeButton />
          </Flex>
        </Flex>

        {!isMobile && (
          <Surface display="flex" padding="md" align="center" gap={4}>
            <BookmarkletButton />
            <Flex direction="col" gap={0.5}>
              <Flex
                align="center"
                gap={1.5}
                textStyle="bodyStrong"
                tone="default"
              >
                <Box as={MousePointer2} h={3.5} w={3.5} tone="primary" />
                {t("import.bookmarklet.dragLabel")}
              </Flex>
              <Text as="p" textStyle="body" tone="muted">
                {t("import.bookmarklet.dragHint")}
              </Text>
            </Flex>
          </Surface>
        )}
      </Flex>
    </GuideAccordion>
  );
};

const CopyCodeButton = () => {
  const { t } = useTranslation();

  const handleCopy = async () => {
    await navigator.clipboard.writeText(BOOKMARKLET_CODE);
    toast.success(t("import.bookmarklet.copied"));
  };

  return (
    <Button variant="soft" size="lg" onClick={handleCopy}>
      <Box as={Copy} h={4} w={4} />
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
    <Box asChild cursor="grab">
      <Button variant="soft" size="lg" asChild>
        <a ref={ref} href="#" draggable onClick={(e) => e.preventDefault()}>
          <Box as={Bookmark} h={4} w={4} />
          {t("import.bookmarklet.button")}
        </a>
      </Button>
    </Box>
  );
};

export default BookmarkletAccordion;
