"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Megaphone, X } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";
import Surface from "@/components/ui/complex/layout/surface/surface";

/** 一度閉じたら再表示しないためのキー。文言を刷新して再告知したくなったら接尾辞を上げる。 */
const DISMISSED_KEY = "bpim2-bpi-change-notice-dismissed-v2";
const FEEDBACK_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSekqnyJDaGGNbkW3ERKjeBEnqBtxQmVqrzVAopduto35GPZOA/viewform";
/** V2 BPIの理論的な説明（Notion）。 */
const THEORY_URL =
  "https://app.notion.com/p/BPI-3d69989ca87a8187b66dd2345c04f1cb";

/**
 * ダッシュボードに常設する、BPI算出方式の切り替えに関する告知バナー。
 * 閉じるとlocalStorageに記録し、以降は表示しない。
 */
function BpiChangeNotice() {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // localStorageはSSR時に無く、ブロック設定等で例外を投げることもあるため
    // hydration後にクライアントでのみ判定する。読めない場合は表示側に倒す。
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(DISMISSED_KEY) !== null;
    } catch {
      dismissed = false;
    }
    if (!dismissed) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      // 保存できなくても閉じる操作自体は通す
    }
    setVisible(false);
  };

  return (
    <Box asChild padR="2xl">
      <Alert variant="info">
        <Megaphone />
        <AlertTitle>{t("dashboard.bpiChangeNotice.title")}</AlertTitle>
        <AlertDescription>
          <p>{t("dashboard.bpiChangeNotice.desc")}</p>
          <Flex mt={1} wrap="wrap" gapX={4} gapY={1}>
            <TextLink asChild align="center" gap={1} tone="primary">
              <Link href="/new-bpi">
                {t("dashboard.bpiChangeNotice.previewLink")}
                <Box as={ArrowRight} h={3} w={3} />
              </Link>
            </TextLink>
            <TextLink
              href={THEORY_URL}
              target="_blank"
              rel="noopener noreferrer"
              align="center"
              gap={1}
              tone="primary"
            >
              {t("dashboard.bpiChangeNotice.theoryLink")}
              <Box as={ExternalLink} h={3} w={3} />
            </TextLink>
            <TextLink
              href={FEEDBACK_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              align="center"
              gap={1}
              tone="primary"
            >
              {t("dashboard.bpiChangeNotice.feedbackLink")}
              <Box as={ExternalLink} h={3} w={3} />
            </TextLink>
          </Flex>
        </AlertDescription>
        <Surface
          variant="ghost"
          padding="xs"
          interactive
          hoverTone="default"
          as="button"
          type="button"
          onClick={dismiss}
          aria-label={t("dashboard.bpiChangeNotice.dismiss")}
          position="absolute"
          right={2}
          top={2}
          tone="muted"
        >
          <Box as={X} h={4} w={4} />
        </Surface>
      </Alert>
    </Box>
  );
}

export default BpiChangeNotice;
