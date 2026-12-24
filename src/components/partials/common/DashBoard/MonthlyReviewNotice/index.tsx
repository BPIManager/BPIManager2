"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, X } from "lucide-react";
import Surface from "@/components/ui/complex/layout/surface/surface";
import { useTranslation } from "@/hooks/common/useTranslation";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import dayjs from "@/lib/dayjs";
import Box from "@/components/ui/complex/layout/box/box";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";
import { Button } from "@/components/ui/button";

/** 一度閉じたら対象月の間は再表示しないためのキープレフィックス。月ごとに対象期間が変わるため末尾に対象月を付与する。 */
const DISMISSED_KEY_PREFIX = "bpim2-monthly-review-notice-dismissed-v1";

/**
 * ダッシュボード常設の先月分の月間振り返り導線。対象月は動的に先月を指し、閉じると localStorage に記録して同月中は再表示しない。
 */
function MonthlyReviewNotice() {
  const { t, tFormat } = useTranslation();
  const [visible, setVisible] = useState(false);

  const lastMonth = dayjs.tz().subtract(1, "month");
  const targetMonth = lastMonth.format("YYYY-MM");
  const reviewUrl = `/monthly-review/share?version=${latestVersion}&month=${targetMonth}`;
  const dismissedKey = `${DISMISSED_KEY_PREFIX}-${targetMonth}`;

  useEffect(() => {
    // localStorageはSSR時に無く、ブロック設定等で例外を投げることもあるため
    // hydration後にクライアントでのみ判定する。読めない場合は表示側に倒す。
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(dismissedKey) !== null;
    } catch {
      dismissed = false;
    }
    if (!dismissed) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVisible(true);
    }
  }, [dismissedKey]);

  if (!visible) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(dismissedKey, "1");
    } catch {
      // 保存できなくても閉じる操作自体は通す
    }
    setVisible(false);
  };

  return (
    <Surface
      variant="tint"
      padding="sm"
      display="flex"
      align="center"
      gap={2}
      padY="xs"
    >
      <Box as={Sparkles} size={3.5} shrink={0} tone="primary" />
      <Box flex={1} minW={0} textStyle="bodyStrong">
        <TextLink asChild>
          <Link href={reviewUrl}>
            {tFormat("dashboard.monthlyReviewNotice.title", {
              year: lastMonth.format("YYYY"),
              month: lastMonth.format("M"),
            })}
            <Box as={ArrowRight} h={3} w={3} />
          </Link>
        </TextLink>
      </Box>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={dismiss}
        aria-label={t("dashboard.monthlyReviewNotice.dismiss")}
      >
        <X aria-hidden />
      </Button>
    </Surface>
  );
}

export default MonthlyReviewNotice;
