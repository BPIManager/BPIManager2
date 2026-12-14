import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Popover } from "radix-ui";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import { getRoleCardStyle } from "@/constants/theme/roleCardStyle";
import { ROLE_ICON } from "@/constants/theme/roleIcon";
import { cn } from "@/lib/utils";
import { formatIIDXId } from "@/utils/common/formatIidxId";
import type { RivalStats } from "@/types/social/rival";
import type { UserRoleInfo } from "@/types/users/profile";
import ArenaClassBadge from "../value/arena-class-badge";
import MiniBpiRadar from "../chart/mini-bpi-radar";
import type { BpiRadarProps } from "../chart/bpi-radar";

export interface RivalCardProps {
  player: {
    name: string;
    profileImage?: string | null;
    iidxId?: string | null;
    arenaClass?: string | null;
    totalBpi: number;
    updatedText?: string;
    role?: UserRoleInfo & { label: string; detail: string; href: string; linkLabel: string };
  };
  comparison: {
    radar: BpiRadarProps["data"];
    viewerRadar: BpiRadarProps["data"];
    metric?: { label: string; value: number; difference: number };
    results?: RivalStats;
    comment?: string;
  };
  onOpen: () => void;
}

export default function RivalCard({ player, comparison, onOpen }: RivalCardProps) {
  const { name, profileImage, iidxId, arenaClass, totalBpi, updatedText, role } = player;
  const { radar, viewerRadar, metric, results, comment } = comparison;
  const difference = metric?.difference ?? 0;
  const DifferenceIcon = difference > 0 ? ArrowUpRight : ArrowDownRight;
  const roleIcon = role && ROLE_ICON[role.role];
  const RoleIcon = roleIcon?.icon;
  const share = (count: number) => results?.totalCount ? (count / results.totalCount) * 100 : 0;

  return (
    <article
      className={cn(
        "relative grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-2xl border border-bpim-border bg-bpim-surface p-3 pl-4 transition-colors hover:bg-bpim-surface-2 sm:gap-4 sm:p-4",
        role && getRoleCardStyle(role),
      )}
    >
      <span aria-hidden className="pointer-events-none absolute inset-y-2 left-0 w-0.75 rounded-r" style={{ backgroundColor: getBpiColorStyle(totalBpi).bg }} />
      <div className="min-w-0 space-y-3">
        <div className="flex items-start gap-2">
          <Avatar className="size-9 shrink-0 border border-bpim-border">
            <AvatarImage src={profileImage ?? ""} loading="lazy" />
            <AvatarFallback>{name.slice(0, 2)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={onOpen} className="truncate text-left text-sm font-bold text-bpim-text before:absolute before:inset-0 before:rounded-2xl focus-visible:outline-none focus-visible:before:outline-2 focus-visible:before:outline-bpim-primary">
                {name}
              </button>
              {role && RoleIcon && (
                <Popover.Root>
                  <Popover.Trigger aria-label={role.label} className={cn("relative rounded-full border border-current p-0.5", roleIcon.color)}>
                    <RoleIcon className="size-3" />
                  </Popover.Trigger>
                  <Popover.Portal>
                    <Popover.Content className="z-50 flex max-w-60 flex-col gap-2 rounded-md border border-bpim-border bg-bpim-surface p-3 text-xs text-bpim-text shadow-lg" sideOffset={6}>
                      <span className="font-bold">{role.label}</span>
                      <span>{role.detail}</span>
                      <a href={role.href} className="text-bpim-primary underline">{role.linkLabel}</a>
                    </Popover.Content>
                  </Popover.Portal>
                </Popover.Root>
              )}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <ArenaClassBadge arenaClass={arenaClass} />
              <span className="font-mono text-xs text-bpim-muted">ID {formatIIDXId(iidxId ?? "")}</span>
            </div>
          </div>
        </div>
        <div>
          <p className="text-xs font-medium uppercase text-bpim-muted">{metric?.label ?? "TOTAL BPI"}</p>
          <p className="flex flex-wrap items-baseline gap-2 font-mono text-xl font-bold text-bpim-text">
            {(metric?.value ?? totalBpi).toFixed(2)}
            {metric && (
              <span className={cn("inline-flex items-center gap-0.5 text-xs", difference > 0 ? "text-bpim-success" : difference < 0 ? "text-bpim-danger" : "text-bpim-muted")}>
                {difference !== 0 && <DifferenceIcon aria-hidden className="size-3" />}
                {difference > 0 ? "+" : ""}{difference.toFixed(2)}
              </span>
            )}
          </p>
        </div>
        {results && (
          <div className="space-y-1">
            <div className="flex flex-wrap justify-between gap-x-2 text-xs font-medium">
              <span className="text-bpim-success">WIN {results.win}</span><span className="text-bpim-muted">LOSE {results.lose}</span>
            </div>
            <div aria-hidden className="flex h-1.5 overflow-hidden rounded-full bg-bpim-surface-2">
              <div className="bg-bpim-success" style={{ width: `${share(results.win)}%` }} />
              <div className="bg-bpim-muted/40" style={{ width: `${share(results.draw)}%` }} />
              <div className="bg-bpim-danger" style={{ width: `${share(results.lose)}%` }} />
            </div>
            <p className="flex flex-wrap justify-between gap-x-2 text-xs text-bpim-muted">
              <span>{share(results.win).toFixed(1)}% Win</span><span>{results.totalCount} Songs</span>
            </p>
          </div>
        )}
        {comment !== undefined && <div className="text-xs text-bpim-muted"><p className="font-medium">COMMENT</p><p className="line-clamp-2 wrap-anywhere">{comment || "-"}</p></div>}
        {updatedText && <p className="text-xs text-bpim-muted">{updatedText}</p>}
      </div>
      <div className="size-22.5 self-center rounded-xl border border-bpim-border bg-bpim-bg/40 sm:size-27.5 md:size-30">
        <MiniBpiRadar data={viewerRadar} rivalData={radar} />
      </div>
    </article>
  );
}
