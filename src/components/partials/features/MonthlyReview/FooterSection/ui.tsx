"use client";

import { ArrowLeft, Share2, User, Users, CalendarDays } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Link from "next/link";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { SectionCard } from "../SectionCard";
import type { RivalMonthlyReviewEntry } from "@/hooks/social/useRivalMonthlyReviewSummary";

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
    <div className="flex flex-col items-center gap-0.5">
      <span className="text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>
        {start.toFixed(1)}
        <span className="mx-1" style={{ color: "rgba(255,255,255,0.25)" }}>
          →
        </span>
        {end.toFixed(1)}
      </span>
      <span className="text-xs font-bold tabular-nums" style={{ color }}>
        {diff >= 0 ? "+" : ""}
        {diff.toFixed(2)}
      </span>
    </div>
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
      <span
        className="w-full truncate text-center text-xs font-bold"
        style={{ color: "rgba(255,255,255,0.75)" }}
      >
        {rival.userName}
      </span>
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
      <section
        ref={sectionRef}
        className="flex w-full flex-col items-center justify-center gap-8 px-6 pb-24 pt-12"
      >
        <SectionCard
          className="max-w-sm flex flex-col items-center gap-6"
          style={{
            animation: inView ? "footerFade 0.6s ease-out both" : "none",
          }}
        >
          <div className="flex flex-col items-center gap-4">
            <button
              onClick={onOpenShare}
              className="flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-all hover:scale-105"
              style={{
                background: "rgba(56,189,248,0.15)",
                border: "1px solid rgba(56,189,248,0.4)",
                color: "#38bdf8",
              }}
            >
              <Share2 className="h-4 w-4" />
              {t("monthlyReview.shareFab.fabLabel")}
            </button>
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
            <button
              onClick={onBack}
              className="flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-all hover:scale-105"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.12)",
                color: "rgba(255,255,255,0.55)",
              }}
            >
              <ArrowLeft className="h-4 w-4" />
              {t("monthlyReview.footer.back")}
            </button>
          </div>
        </SectionCard>

        {showRivals && (
          <div
            className="w-full max-w-2xl flex flex-col gap-3"
            style={{
              animation: inView
                ? "footerFade 0.8s ease-out 0.15s both"
                : "none",
            }}
          >
            <div className="flex items-center gap-2 px-1">
              <Users
                className="h-3.5 w-3.5"
                style={{ color: "rgba(255,255,255,0.3)" }}
              />
              <span
                className="text-xs font-bold"
                style={{ color: "rgba(255,255,255,0.3)" }}
              >
                {t("monthlyReview.footer.checkRivals")}
              </span>
            </div>

            <div className="overflow-hidden">
              <div
                className="rival-track flex gap-3"
                style={{ width: "max-content" }}
              >
                {doubled.map((rival, i) => (
                  <RivalCard
                    key={`${rival.userId}-${i}`}
                    rival={rival}
                    currentMonth={currentMonth!}
                    currentVersion={currentVersion}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {showMonthlyLinks && (
          <div
            className="w-full max-w-2xl flex flex-col gap-3"
            style={{
              animation: inView
                ? "footerFade 0.8s ease-out 0.25s both"
                : "none",
            }}
          >
            <div className="flex items-center gap-2 px-1">
              <CalendarDays
                className="h-3.5 w-3.5"
                style={{ color: "rgba(255,255,255,0.3)" }}
              />
              <span
                className="text-xs font-bold"
                style={{ color: "rgba(255,255,255,0.3)" }}
              >
                {t("monthlyReview.footer.checkMonthly")}
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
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
                  <span className="font-bold">{m.month.replace("-", "/")}</span>
                  <span
                    className="font-mono"
                    style={{ color: "rgba(255,255,255,0.4)" }}
                  >
                    {tFormat("monthlyReview.footer.monthlyBpiLine", {
                      start: m.start.toFixed(2),
                      end: m.end.toFixed(2),
                    })}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
};

export default FooterSectionUI;
