"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Megaphone, X } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";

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
    <Alert variant="info" className="pr-10">
      <Megaphone />
      <AlertTitle>{t("dashboard.bpiChangeNotice.title")}</AlertTitle>
      <AlertDescription>
        <p>{t("dashboard.bpiChangeNotice.desc")}</p>
        <Inline gapX="xl" gapY="xs" wrap align="stretch" marginTop="xs">
          <Link
            href="/new-bpi"
            className="inline-flex items-center gap-1 font-medium text-bpim-primary hover:underline"
          >
            {t("dashboard.bpiChangeNotice.previewLink")}
            <ArrowRight className="h-3 w-3" />
          </Link>
          <Inline asChild inline align="center" gap="xs">
            <Text
              href={THEORY_URL}
              target="_blank"
              rel="noopener noreferrer"
              hoverUnderline
              variant="inherit"
              as="a"
              weight="medium"
              color="primary"
            >
              {t("dashboard.bpiChangeNotice.theoryLink")}
              <ExternalLink className="h-3 w-3" />
            </Text>
          </Inline>
          <Inline asChild inline align="center" gap="xs">
            <Text
              href={FEEDBACK_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              hoverUnderline
              variant="inherit"
              as="a"
              weight="medium"
              color="primary"
            >
              {t("dashboard.bpiChangeNotice.feedbackLink")}
              <ExternalLink className="h-3 w-3" />
            </Text>
          </Inline>
        </Inline>
      </AlertDescription>
      <Button
        variant="unstyled"
        type="button"
        onClick={dismiss}
        aria-label={t("dashboard.bpiChangeNotice.dismiss")}
        right="2"
        top="2"
        position="absolute"
        foreground="muted"
        transition="colors"
        hoverBackground="background-soft"
        hoverForeground="text"
        padding="xs"
      >
        <X className="h-4 w-4" />
      </Button>
    </Alert>
  );
}

export default BpiChangeNotice;
