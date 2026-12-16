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
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";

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
        <Box
          asChild
          position="relative"
          h={9}
          w={9}
          cursor="pointer"
          tone="muted"
        >
          <Button
            variant="ghost"
            size="icon"
            aria-label={
              unreadCount > 0
                ? `${t("announcements.trigger.label")} (${badge})`
                : t("announcements.trigger.label")
            }
          >
            <Newspaper size={20} />
            {unreadCount > 0 && (
              <Flex
                as="span"
                position="absolute"
                top={-0.5}
                right={-0.5}
                h={4.5}
                minW={4.5}
                align="center"
                justify="center"
                rounded="full"
                bg="bpim-primary"
                padX="xs"
                textStyle="label"
                numeric
                tone="default"
                ring={2}
                ringColor="bpim-bg"
              >
                {badge}
              </Flex>
            )}
          </Button>
        </Box>
      </PopoverTrigger>
      <Box
        asChild
        w={87.5}
        overflow="hidden"
        borderColor="bpim-border"
        bg="bpim-surface-2"
        pad="none"
        shadow="2xl"
      >
        <PopoverContent align="end">
          <Box
            borderB
            borderColor="bpim-border"
            bg="bpim-bg/50"
            padX="lg"
            padY="md"
            textStyle="heading"
            tone="default"
          >
            {t("announcements.title")}
          </Box>
          <Flex maxH={100} direction="col" overflowY="auto">
            {items.length === 0 ? (
              <EmptyState size="compact" title={t("announcements.empty")} />
            ) : (
              items.map((a) =>
                a.linkUrl ? (
                  <Surface
                    variant="ghost"
                    interactive
                    as="a"
                    key={a.id}
                    href={a.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={ITEM_CLASS}
                  >
                    <AnnouncementBody
                      announcement={a}
                      locale={locale}
                      showExternalIcon
                    />
                  </Surface>
                ) : (
                  <div key={a.id} className={ITEM_CLASS}>
                    <AnnouncementBody announcement={a} locale={locale} />
                  </div>
                ),
              )
            )}
          </Flex>
        </PopoverContent>
      </Box>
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
      <Flex align="start" justify="between" gap={2}>
        <Flex minW={0} direction="col" gap={0.5}>
          <Text as="h3" textStyle="heading" tone="default">
            {a.title}
          </Text>
          <Text
            as="time"
            textStyle="body"
            tone="muted"
            dateTime={a.publishedAt}
          >
            {new Date(a.publishedAt).toLocaleDateString(locale)}
          </Text>
        </Flex>
        <Flex shrink={0} align="center" gap={1.5}>
          {!a.isRead && <Swatch as="span" paint="primary" h={2} w={2} />}
          {showExternalIcon && (
            <Box as={ExternalLink} h={3.5} w={3.5} tone="muted" />
          )}
        </Flex>
      </Flex>
      <Text as="p" whitespace="pre-line" textStyle="body" prose tone="muted">
        {a.body}
      </Text>
    </>
  );
}
