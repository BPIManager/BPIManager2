import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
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
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

export interface RivalCardProps {
  player: {
    name: string;
    profileImage?: string | null;
    iidxId?: string | null;
    arenaClass?: string | null;
    totalBpi: number;
    updatedText?: string;
    role?: UserRoleInfo & {
      label: string;
      detail: string;
      href: string;
      linkLabel: string;
    };
    roleInfo?: UserRoleInfo | null;
    roleBadge?: ReactNode;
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

export default function RivalCard({
  player,
  comparison,
  onOpen,
}: RivalCardProps) {
  const {
    name,
    profileImage,
    iidxId,
    arenaClass,
    totalBpi,
    updatedText,
    role,
    roleInfo,
    roleBadge,
  } = player;
  const { radar, viewerRadar, metric, results, comment } = comparison;
  const difference = metric?.difference ?? 0;
  const DifferenceIcon = difference > 0 ? ArrowUpRight : ArrowDownRight;
  const roleIcon = role && ROLE_ICON[role.role];
  const RoleIcon = roleIcon?.icon;
  const share = (count: number) =>
    results?.totalCount ? (count / results.totalCount) * 100 : 0;

  return (
    <article
      className={cn(
        "relative grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-2xl border border-bpim-border bg-bpim-surface p-3 pl-4 transition-colors hover:bg-bpim-surface-2 sm:gap-4 sm:p-4",
        (role ?? roleInfo) && getRoleCardStyle((role ?? roleInfo)!),
      )}
    >
      <Button variant="unstyled" type="button" aria-label={name} onClick={onOpen} className="absolute inset-0 z-10 rounded-2xl" />
      <Text
        variant="inherit"
        as="span"
        aria-hidden
        className="pointer-events-none absolute inset-y-2 left-0 w-0.75 rounded-r"
        style={{ backgroundColor: getBpiColorStyle(totalBpi).bg }}
      />
      <Stack asChild gap="lg">
        <div className="min-w-0">
          <Inline gap="md" align="start">
            <Avatar className="size-9 shrink-0 border border-bpim-border">
              <AvatarImage src={profileImage ?? ""} loading="lazy" />
              <AvatarFallback>{name.slice(0, 2)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <Inline gap="sm" align="center">
                <Text variant="strong" truncate>
                  {name}
                </Text>
                {roleBadge && <div className="relative z-20">{roleBadge}</div>}
                {role && RoleIcon && (
                  <Popover.Root>
                    <Popover.Trigger
                      aria-label={role.label}
                      className={cn(
                        "relative z-20 rounded-full border border-current p-0.5",
                        roleIcon.color,
                      )}
                    >
                      <RoleIcon className="size-3" />
                    </Popover.Trigger>
                    <Popover.Portal>
                      <Popover.Content
                        className="z-50 flex max-w-60 flex-col gap-2 rounded-md border border-bpim-border bg-bpim-surface p-3 text-xs text-bpim-text shadow-lg"
                        sideOffset={6}
                      >
                        <Text variant="inherit" weight="bold">
                          {role.label}
                        </Text>
                        <span>{role.detail}</span>
                        <Text
                          href={role.href}
                          underline
                          variant="inherit"
                          as="a"
                          color="primary"
                        >
                          {role.linkLabel}
                        </Text>
                      </Popover.Content>
                    </Popover.Portal>
                  </Popover.Root>
                )}
              </Inline>
              <Inline gap="sm" wrap align="center" marginTop="xs">
                <ArenaClassBadge arenaClass={arenaClass} />
                <Text variant="supporting" family="mono">
                  ID {formatIIDXId(iidxId ?? "")}
                </Text>
              </Inline>
            </div>
          </Inline>
          <div>
            <Text
              variant="inherit"
              as="p"
              size="xs"
              weight="medium"
              color="muted"
              transform="uppercase"
            >
              {metric?.label ?? "TOTAL BPI"}
            </Text>
            <Inline asChild wrap align="baseline" gap="md">
              <Text
                variant="inherit"
                as="p"
                size="xl"
                weight="bold"
                color="text"
                family="mono"
              >
                {(metric?.value ?? totalBpi).toFixed(2)}
                {metric && (
                  <Text
                    variant="inherit"
                    as="span"
                    className={cn(
                      "inline-flex items-center gap-0.5 text-xs",
                      difference > 0
                        ? "text-bpim-success"
                        : difference < 0
                          ? "text-bpim-danger"
                          : "text-bpim-muted",
                    )}
                  >
                    {difference !== 0 && (
                      <DifferenceIcon aria-hidden className="size-3" />
                    )}
                    {difference > 0 ? "+" : ""}
                    {difference.toFixed(2)}
                  </Text>
                )}
              </Text>
            </Inline>
          </div>
          {results && (
            <Stack asChild gap="xs">
              <div>
                <Inline
                  textSize="xs"
                  textWeight="medium"
                  gapX="md"
                  wrap
                  align="stretch"
                  justify="between"
                >
                  <Text variant="inherit" color="success">
                    WIN {results.win}
                  </Text>
                  <Text variant="inherit" color="muted">
                    LOSE {results.lose}
                  </Text>
                </Inline>
                <Inline
                  aria-hidden
                  overflow="hidden"
                  height="1.5"
                  gap="none"
                  align="stretch"
                  radius="full"
                  surface="raised"
                >
                  <div
                    className="bg-bpim-success"
                    style={{ width: `${share(results.win)}%` }}
                  />
                  <div
                    className="bg-bpim-muted/40"
                    style={{ width: `${share(results.draw)}%` }}
                  />
                  <div
                    className="bg-bpim-danger"
                    style={{ width: `${share(results.lose)}%` }}
                  />
                </Inline>
                <Inline asChild wrap justify="between" gapX="md">
                  <Text as="p" variant="supporting">
                    <span>{share(results.win).toFixed(1)}% Win</span>
                    <span>{results.totalCount} Songs</span>
                  </Text>
                </Inline>
              </div>
            </Stack>
          )}
          {comment !== undefined && (
            <Text as="div" variant="supporting">
              <Text variant="inherit" as="p" weight="medium">
                COMMENT
              </Text>
              <Text as="p" variant="inherit" lineClamp={2} wrap="anywhere">
                {comment || "-"}
              </Text>
            </Text>
          )}
          {updatedText && (
            <Text as="p" variant="supporting">
              {updatedText}
            </Text>
          )}
        </div>
      </Stack>
      <div className="size-22.5 self-center rounded-xl border border-bpim-border bg-bpim-bg/40 sm:size-27.5 md:size-30">
        <MiniBpiRadar data={viewerRadar} rivalData={radar} />
      </div>
    </article>
  );
}
