import { useEffect, useRef, useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Bookmark, Copy, ExternalLink, MousePointer2 } from "lucide-react";
import { iidxUrl } from "@/constants/iidx/eamusementUrls";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/common/useTranslation";
import { SITE_URL } from "@/constants/site/url";
import Notice from "@/components/ui/complex/feedback/notice/notice";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Box
      as="a"
      href={iidxUrl}
      target="_blank"
      rel="noopener noreferrer"
      color="bpim-primary"
      underline
      decorationColor="bpim-primary/30"
      underlineOffset={4}
      transition="colors"
      fontWeight="bold"
      _hover={{ decorationColor: "bpim-primary" }}
    >
      {t("import.instruction.iidxSiteLink")}
    </Box>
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
    <Box
      asChild
      mt={4}
      overflow="hidden"
      rounded="xl"
      border
      borderColor="bpim-border"
      bg="bpim-surface-2/40"
      backdropBlur="sm"
    >
      <Accordion type="single" collapsible>
        <Box asChild borderStyle="none">
          <AccordionItem value="bookmarklet">
            <Box
              asChild
              px={5}
              py={2}
              fontSize="sm"
              fontWeight="bold"
              color="bpim-text"
              _hover={{ bg: "bpim-primary/5", noUnderline: true }}
              _svgChild={{ color: "bpim-muted" }}
            >
              <AccordionTrigger>
                <Flex align="center" gap={3}>
                  <Box rounded="full" bg="bpim-primary/10" p={1.5}>
                    <Box as={Bookmark} h={4} w={4} color="bpim-primary" />
                  </Box>
                  <span>{t("import.bookmarklet.accordionTitle")}</span>
                </Flex>
              </AccordionTrigger>
            </Box>
            <Box asChild px={5} pb={5}>
              <AccordionContent>
                <Flex direction="col" gap={4}>
                  <Notice tone="warning">
                    <Flex direction="col" gap={2}>
                      <p>{t("import.bookmarklet.warning.main")}</p>
                      <Text as="p" color="bpim-muted" fontSize="xs">
                        {t("import.bookmarklet.warning.detailPrefix")}{" "}
                        <Flex
                          as="a"
                          inline
                          href="https://github.com/BPIManager/IIDX-Scraping-Bookmarklet"
                          target="_blank"
                          rel="noopener noreferrer"
                          align="center"
                          gap={0.5}
                          color="bpim-text"
                          underline
                          decorationColor="bpim-text/30"
                          _hover={{
                            color: "bpim-primary",
                            decorationColor: "bpim-primary",
                          }}
                        >
                          GitHub <Box as={ExternalLink} h={3} w={3} />
                        </Flex>{" "}
                        {t("import.bookmarklet.warning.detailSuffix")}
                        <br />
                        {t("import.bookmarklet.warning.proxyNote")}
                      </Text>
                    </Flex>
                  </Notice>

                  <Text
                    as="p"
                    fontSize="sm"
                    leading="relaxed"
                    color="bpim-muted"
                  >
                    {t("import.bookmarklet.desc")}
                  </Text>

                  <Flex as="ol" direction="col" gap={3}>
                    {steps.map((text, i) => (
                      <Flex
                        as="li"
                        key={i}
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
                          {i + 1}
                        </Flex>
                        <Box pt={0.5}>{text}</Box>
                      </Flex>
                    ))}
                  </Flex>

                  <Flex
                    mt={2}
                    direction="col"
                    gap={4}
                    borderT
                    borderColor="bpim-border"
                    pt={4}
                  >
                    <Flex direction="col" gap={2}>
                      <Text
                        as="label"
                        fontSize="2xs"
                        fontWeight="bold"
                        color="bpim-muted"
                      >
                        {t("import.bookmarklet.codeLabel")}
                      </Text>
                      <Flex align="center" gap={2}>
                        <Box
                          asChild
                          minW={0}
                          flex={1}
                          rounded="md"
                          border
                          borderColor="bpim-border"
                          bg="bpim-surface"
                          px={3}
                          py={2}
                          fontFamily="mono"
                          fontSize="xs"
                          color="bpim-muted"
                          outline="none"
                          _focus={{ borderColor: "bpim-primary/50" }}
                        >
                          <input
                            readOnly
                            value={BOOKMARKLET_CODE}
                            onFocus={(e) => e.target.select()}
                          />
                        </Box>
                        <CopyCodeButton />
                      </Flex>
                    </Flex>

                    {!isMobile && (
                      <Flex
                        align="center"
                        gap={4}
                        rounded="lg"
                        bg="bpim-surface"
                        p={3}
                        border
                        borderColor="bpim-border"
                      >
                        <BookmarkletButton />
                        <Flex direction="col" gap={0.5}>
                          <Flex
                            align="center"
                            gap={1.5}
                            fontSize="xs"
                            fontWeight="bold"
                            color="bpim-text"
                          >
                            <Box
                              as={MousePointer2}
                              h={3.5}
                              w={3.5}
                              color="bpim-primary"
                            />
                            {t("import.bookmarklet.dragLabel")}
                          </Flex>
                          <Text as="p" fontSize="xs" color="bpim-muted">
                            {t("import.bookmarklet.dragHint")}
                          </Text>
                        </Flex>
                      </Flex>
                    )}
                  </Flex>
                </Flex>
              </AccordionContent>
            </Box>
          </AccordionItem>
        </Box>
      </Accordion>
    </Box>
  );
};

const CopyCodeButton = () => {
  const { t } = useTranslation();

  const handleCopy = async () => {
    await navigator.clipboard.writeText(BOOKMARKLET_CODE);
    toast.success(t("import.bookmarklet.copied"));
  };

  return (
    <Flex
      as="button"
      inline
      onClick={handleCopy}
      shrink={0}
      align="center"
      gap={2}
      rounded="lg"
      border
      borderColor="bpim-primary"
      bg="bpim-primary/10"
      px={4}
      py={2}
      fontSize="sm"
      fontWeight="bold"
      color="bpim-primary"
      transition="all"
      select="none"
      _hover={{ bg: "bpim-primary", color: "bpim-bg" }}
      _active={{ scale: 95 }}
    >
      <Box as={Copy} h={4} w={4} />
      {t("import.bookmarklet.copyButton")}
    </Flex>
  );
};

const BookmarkletButton = () => {
  const { t } = useTranslation();
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    ref.current?.setAttribute("href", BOOKMARKLET_CODE);
  }, []);

  return (
    <Flex
      as="a"
      inline
      ref={ref}
      href="#"
      align="center"
      gap={2}
      rounded="lg"
      border
      borderColor="bpim-primary"
      bg="bpim-primary/10"
      px={6}
      py={3}
      fontSize="sm"
      fontWeight="black"
      color="bpim-primary"
      transition="all"
      cursor="grab"
      select="none"
      _hover={{ bg: "bpim-primary", color: "bpim-bg" }}
      _active={{ cursor: "grabbing" }}
      draggable
      onClick={(e) => e.preventDefault()}
    >
      <Box as={Bookmark} h={4} w={4} />
      {t("import.bookmarklet.button")}
    </Flex>
  );
};

export default BookmarkletAccordion;
