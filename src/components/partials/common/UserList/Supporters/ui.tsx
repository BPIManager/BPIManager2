"use client";

import { Coffee, Fish, Sparkle, Code2, Trophy } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import RoleBadge from "@/components/partials/common/Badge/UserRole";
import type { SupporterUser } from "@/hooks/users/useSupporters";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

type RoleKey = "pro" | "iidx" | "saba" | "developer" | "coffee";

const SUPPORTER_ORDER: RoleKey[] = ["pro", "iidx", "saba", "coffee"];
const CONTRIBUTOR_ORDER: RoleKey[] = ["developer"];

const ROLE_CONFIG: Record<
  RoleKey,
  {
    label: string;
    icon: LucideIcon;
    color: string;
    tint: string;
    border: string;
    divider: string;
  }
> = {
  pro: {
    label: "Pro",
    icon: Trophy,
    color: "text-yellow-400",
    tint: "bg-yellow-400/10",
    border: "border-yellow-400/30",
    divider: "border-yellow-400/20",
  },
  iidx: {
    label: "Sparkle",
    icon: Sparkle,
    color: "text-violet-300",
    tint: "bg-violet-500/10",
    border: "border-violet-400/40",
    divider: "border-violet-400/20",
  },
  saba: {
    label: "Saba",
    icon: Fish,
    color: "text-cyan-400",
    tint: "bg-cyan-400/10",
    border: "border-cyan-400/30",
    divider: "border-cyan-400/20",
  },
  developer: {
    label: "Developer",
    icon: Code2,
    color: "text-emerald-400",
    tint: "bg-emerald-400/10",
    border: "border-emerald-400/30",
    divider: "border-emerald-400/20",
  },
  coffee: {
    label: "Coffee",
    icon: Coffee,
    color: "text-amber-400",
    tint: "bg-amber-400/10",
    border: "border-amber-400/30",
    divider: "border-amber-400/20",
  },
};

const SupporterRow = ({ user }: { user: SupporterUser }) => (
  <Link
    href={`/users/${user.userId}`}
    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-bpim-surface-2/60"
  >
    <Avatar className="h-8 w-8 shrink-0 border border-bpim-border">
      <AvatarImage src={user.profileImage ?? ""} />
      <AvatarFallback>{user.userName.slice(0, 2)}</AvatarFallback>
    </Avatar>
    <Stack gap="none" minWidth="0" grow>
      <Inline gap="sm" align="center">
        <Text variant="strong" truncate>
          {user.userName}
        </Text>
        <RoleBadge {...user.role} size="small" />
      </Inline>
    </Stack>
  </Link>
);

const RoleGroup = ({
  roleKey,
  users,
}: {
  roleKey: RoleKey;
  users: SupporterUser[];
}) => {
  if (users.length === 0) return null;
  const {
    label,
    icon: Icon,
    color,
    tint,
    border,
    divider,
  } = ROLE_CONFIG[roleKey];
  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-xl border bg-bpim-surface",
        border,
      )}
    >
      <div
        aria-hidden="true"
        className={cn("pointer-events-none absolute inset-0 -z-10", tint)}
      />
      <div
        className={cn("flex items-center gap-2 border-b px-4 py-2.5", divider)}
      >
        <Icon className={cn("h-4 w-4", color)} />
        <Text
          variant="inherit"
          as="span"
          className={cn("text-xs font-bold tracking-wider uppercase", color)}
        >
          {label}
        </Text>
        <Text variant="caption" marginStart="auto">
          {users.length}名
        </Text>
      </div>
      <Stack
        divide="y"
        divideColor="subtle"
        gap="none"
        paddingX="xs"
        paddingY="xs"
      >
        {users.map((user) => (
          <SupporterRow key={user.userId} user={user} />
        ))}
      </Stack>
    </div>
  );
};

export const SupporterListView = ({ users }: { users: SupporterUser[] }) => {
  const grouped = SUPPORTER_ORDER.reduce<
    Partial<Record<RoleKey, SupporterUser[]>>
  >((acc, role) => {
    acc[role] = users.filter((u) => u.role.role === role);
    return acc;
  }, {});

  return (
    <Stack gap="xl">
      {SUPPORTER_ORDER.map((roleKey) => (
        <RoleGroup
          key={roleKey}
          roleKey={roleKey}
          users={grouped[roleKey] ?? []}
        />
      ))}
    </Stack>
  );
};

export const ContributorListView = ({ users }: { users: SupporterUser[] }) => {
  const contributors = users.filter((u) => u.role.role === "developer");

  return (
    <Stack gap="xl">
      {CONTRIBUTOR_ORDER.map((roleKey) => (
        <RoleGroup key={roleKey} roleKey={roleKey} users={contributors} />
      ))}
    </Stack>
  );
};
