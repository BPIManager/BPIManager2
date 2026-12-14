"use client";

import { ArrowLeft, Share2, User, Users, CalendarDays } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Link from "next/link";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { SectionCard } from "../SectionCard";
import type { RivalMonthlyReviewEntry } from "@/hooks/social/useRivalMonthlyReviewSummary";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";

const styles = `
  @keyframes footerFade { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
  @keyframes autoScroll { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
  .rival-track { animation: autoScroll 24s linear infinite; }
  .rival-track:hover { animation-play-state: paused; }
`;

interface Props {
  inView: boolean;
  sectionRef: React.RefObject<HTMLDivElement>;
  onBack: () => void;
  onOpenShare: () => void;
  rivals: RivalMonthlyReviewEntry[];
  rivalsLoading: boolean;
  currentMonth: string | undefined;
  currentVersion: string;
  userId: string | undefined;
  profileUserName: string | undefined;
  isOwnProfile: boolean;
  myUserId: string | undefined;
  monthlyLinks: { month: string; start: number; end: number }[];
}

function BpiDiff({ start, end }: { start: number; end: number }) {
  const diff = Math.round((end - start) * 100) / 100;
  const color =
    diff > 0 ? "#34d399" : diff < 0 ? "#f87171" : "rgba(255,255,255,0.4)";
  return (
    <Stack gap="micro" align="center">
      <Text
        style={{ color: "rgba(255,255,255,0.5)" }}
        variant="inherit"
        size="xs"
      >
        {start.toFixed(1)}
        <Text
          variant="inherit"
          as="span"
          className="mx-1"
          style={{ color: "rgba(255,255,255,0.25)" }}
        >
          →
        </Text>
        {end.toFixed(1)}
      </Text>
      <Text style={{ color }} variant="inherit" size="xs" weight="bold" tabular>
        {diff >= 0 ? "+" : ""}
        {diff.toFixed(2)}
      </Text>
    </Stack>
  );
}

function RivalCard({
  rival,
  currentMonth,
  currentVersion,
}: {
  rival: RivalMonthlyReviewEntry;
  currentMonth: string;
  currentVersion: string;
}) {
  return (
    <Link
      href={`/users/${rival.userId}/monthly-review/${currentMonth}?version=${currentVersion}`}
      className="flex flex-col items-center gap-2 rounded-2xl px-4 py-3 transition-all hover:scale-105 shrink-0"
      style={{
        width: 120,
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
      tabIndex={-1}
    >
      <Avatar size="lg">
        <AvatarImage
          src={rival.profileImage ?? undefined}
          alt={rival.userName}
        />
        <AvatarFallback
          style={{
            background: "rgba(255,255,255,0.08)",
            color: "rgba(255,255,255,0.5)",
          }}
        >
          {rival.userName.slice(0, 2)}
        </AvatarFallback>
      </Avatar>
      <Text
        width="full"
        style={{ color: "rgba(255,255,255,0.75)" }}
        variant="inherit"
        size="xs"
        weight="bold"
        align="center"
        truncate
      >
        {rival.userName}
      </Text>
      <BpiDiff start={rival.bpiStart} end={rival.bpiEnd} />
    </Link>
  );
}

const FooterSectionUI = ({
  inView,
  sectionRef,
  onBack,
  onOpenShare,
  rivals,
  rivalsLoading,
  currentMonth,
  currentVersion,
  userId,
  profileUserName,
  isOwnProfile,
  myUserId,
  monthlyLinks,
}: Props) => {
  const { t, tFormat } = useTranslation();
  const showRivals = !rivalsLoading && rivals.length > 0 && !!currentMonth;
  const doubled = showRivals ? [...rivals, ...rivals] : [];
  const showMonthlyLinks = !!userId && monthlyLinks.length > 0;

  return (
    <>
      <style>{styles}</style>
      <Stack asChild align="center" justify="center" gap="4xl">
        <section ref={sectionRef} className="w-full px-6 pb-24 pt-12">
          <SectionCard
            className="max-w-sm flex flex-col items-center gap-6"
            style={{
              animation: inView ? "footerFade 0.6s ease-out both" : "none",
            }}
          >
            <Stack gap="xl" align="center">
              <Button
                variant="unstyled"
                onClick={onOpenShare}
                textSize="sm"
                transition="all"
                hoverScale="sm"
                display="flex"
                align="center"
                gap="md"
                paddingX="3xl"
                paddingY="lg"
                style={{
                  background: "rgba(56,189,248,0.15)",
                  border: "1px solid rgba(56,189,248,0.4)",
                  color: "#38bdf8",
                }}
                weight="bold"
              >
                <Share2 className="h-4 w-4" />
                {t("monthlyReview.shareFab.fabLabel")}
              </Button>
              {userId && profileUserName && (
                <Link
                  href={`/users/${userId}`}
                  className="flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-all hover:scale-105"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    color: "rgba(255,255,255,0.55)",
                  }}
                >
                  <User className="h-4 w-4" />
                  {tFormat("monthlyReview.viewProfile", {
                    userName: profileUserName,
                  })}
                </Link>
              )}
              {!isOwnProfile && myUserId && currentMonth && (
                <Link
                  href={`/users/${myUserId}/monthly-review/${currentMonth}?version=${currentVersion}`}
                  className="flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-all hover:scale-105"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    color: "rgba(255,255,255,0.55)",
                  }}
                >
                  <User className="h-4 w-4" />
                  {t("monthlyReview.viewMyReview")}
                </Link>
              )}
              <Button
                variant="unstyled"
                onClick={onBack}
                textSize="sm"
                transition="all"
                hoverScale="sm"
                display="flex"
                align="center"
                gap="md"
                paddingX="3xl"
                paddingY="lg"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  color: "rgba(255,255,255,0.55)",
                }}
                weight="bold"
              >
                <ArrowLeft className="h-4 w-4" />
                {t("monthlyReview.footer.back")}
              </Button>
            </Stack>
          </SectionCard>

          {showRivals && (
            <Stack
              style={{
                animation: inView
                  ? "footerFade 0.8s ease-out 0.15s both"
                  : "none",
              }}
              gap="lg"
              fullWidth
              maxWidth="2xl"
            >
              <Inline gap="md" align="center" paddingX="xs">
                <Users
                  className="h-3.5 w-3.5"
                  style={{ color: "rgba(255,255,255,0.3)" }}
                />
                <Text
                  style={{ color: "rgba(255,255,255,0.3)" }}
                  variant="inherit"
                  size="xs"
                  weight="bold"
                >
                  {t("monthlyReview.footer.checkRivals")}
                </Text>
              </Inline>

              <div className="overflow-hidden">
                <Inline
                  animationRole="rivalTrack"
                  style={{ width: "max-content" }}
                  gap="lg"
                  align="stretch"
                >
                  {doubled.map((rival, i) => (
                    <RivalCard
                      key={`${rival.userId}-${i}`}
                      rival={rival}
                      currentMonth={currentMonth!}
                      currentVersion={currentVersion}
                    />
                  ))}
                </Inline>
              </div>
            </Stack>
          )}

          {showMonthlyLinks && (
            <Stack
              style={{
                animation: inView
                  ? "footerFade 0.8s ease-out 0.25s both"
                  : "none",
              }}
              gap="lg"
              fullWidth
              maxWidth="2xl"
            >
              <Inline gap="md" align="center" paddingX="xs">
                <CalendarDays
                  className="h-3.5 w-3.5"
                  style={{ color: "rgba(255,255,255,0.3)" }}
                />
                <Text
                  style={{ color: "rgba(255,255,255,0.3)" }}
                  variant="inherit"
                  size="xs"
                  weight="bold"
                >
                  {t("monthlyReview.footer.checkMonthly")}
                </Text>
              </Inline>

              <Stack gap="sm">
                {monthlyLinks.map((m) => (
                  <Link
                    key={m.month}
                    href={`/users/${userId}/monthly-review/${m.month}?version=${currentVersion}`}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-xs transition-colors hover:bg-white/5"
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.06)",
                      color: "rgba(255,255,255,0.55)",
                    }}
                  >
                    <Text variant="inherit" weight="bold">
                      {m.month.replace("-", "/")}
                    </Text>
                    <Text
                      style={{ color: "rgba(255,255,255,0.4)" }}
                      variant="inherit"
                      family="mono"
                    >
                      {tFormat("monthlyReview.footer.monthlyBpiLine", {
                        start: m.start.toFixed(2),
                        end: m.end.toFixed(2),
                      })}
                    </Text>
                  </Link>
                ))}
              </Stack>
            </Stack>
          )}
        </section>
      </Stack>
    </>
  );
};

export default FooterSectionUI;
