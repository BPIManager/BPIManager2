"use client";

import { ExternalLink, Newspaper } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { useUser } from "@/contexts/users/UserContext";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useAnnouncements } from "@/hooks/announcements/useAnnouncements";
import { markAnnouncementsRead } from "@/services/swr/announcements/markRead";
import type { Announcement } from "@/types/announcements";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

const ITEM_CLASS =
  "flex flex-col gap-1.5 border-b border-bpim-border px-4 py-3 last:border-b-0";

/**
 * お知らせのアイコン。未読件数をバッジで表示し、開いたときに一覧のお知らせを既読にする。
 * リンク先があるお知らせは項目全体がリンクになる。
 */
export default function AnnouncementBell() {
  const { t, locale } = useTranslation();
  const { fbUser } = useUser();
  const { items, unreadCount, refresh } = useAnnouncements();

  const handleOpenChange = async (open: boolean) => {
    if (!open || !fbUser || unreadCount === 0) return;
    try {
      await markAnnouncementsRead(fbUser);
      await refresh();
    } catch {
      // 既読化に失敗しても一覧は表示できるため、次回の表示で再試行する
    }
  };

  const badge = unreadCount > 99 ? "99+" : String(unreadCount);

  return (
    <Popover onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          position="relative"
          cursor="pointer"
          foreground="muted"
          hoverForeground="text"
          height="9"
          width="9"
          aria-label={
            unreadCount > 0
              ? `${t("announcements.trigger.label")} (${badge})`
              : t("announcements.trigger.label")
          }
        >
          <Newspaper size={20} />
          {unreadCount > 0 && (
            <Inline
              asChild
              align="center"
              justify="center"
              radius="full"
              paddingX="xs"
            >
              <Text
                className="absolute -top-0.5 -right-0.5 h-4.5 min-w-4.5 bg-bpim-primary ring-2 ring-bpim-bg"
                variant="inherit"
                size="10px"
                weight="bold"
                color="text"
                family="mono"
              >
                {badge}
              </Text>
            </Inline>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-87.5 overflow-hidden border-bpim-border bg-bpim-surface-2 p-0 shadow-2xl"
      >
        <Text
          paddingX="xl"
          paddingY="lg"
          className="border-b border-bpim-border bg-bpim-bg/50"
          as="div"
          variant="strong"
        >
          {t("announcements.title")}
        </Text>
        <Stack maxHeight="100" gap="none" scrollable>
          {items.length === 0 ? (
            <Text padding="3xl" as="p" variant="muted" align="center">
              {t("announcements.empty")}
            </Text>
          ) : (
            items.map((a) =>
              a.linkUrl ? (
                <a
                  key={a.id}
                  href={a.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${ITEM_CLASS} transition-colors hover:bg-bpim-overlay/40`}
                >
                  <AnnouncementBody
                    announcement={a}
                    locale={locale}
                    showExternalIcon
                  />
                </a>
              ) : (
                <div key={a.id} className={ITEM_CLASS}>
                  <AnnouncementBody announcement={a} locale={locale} />
                </div>
              ),
            )
          )}
        </Stack>
      </PopoverContent>
    </Popover>
  );
}

function AnnouncementBody({
  announcement: a,
  locale,
  showExternalIcon = false,
}: {
  announcement: Announcement;
  locale: string;
  showExternalIcon?: boolean;
}) {
  return (
    <>
      <Inline gap="md" align="start" justify="between">
        <Stack gap="micro" minWidth="0">
          <Text as="h3" variant="strong">
            {a.title}
          </Text>
          <Text
            dateTime={a.publishedAt}
            as="time"
            variant="inherit"
            size="11px"
            color="muted"
          >
            {new Date(a.publishedAt).toLocaleDateString(locale)}
          </Text>
        </Stack>
        <Inline gap="sm" align="center" noShrink>
          {!a.isRead && (
            <Text
              variant="inherit"
              as="span"
              className="h-2 w-2 rounded-full bg-bpim-primary"
            />
          )}
          {showExternalIcon && (
            <ExternalLink className="h-3.5 w-3.5 text-bpim-muted" />
          )}
        </Inline>
      </Inline>
      <Text wrap="pre-line" as="p" variant="supporting-relaxed">
        {a.body}
      </Text>
    </>
  );
}
