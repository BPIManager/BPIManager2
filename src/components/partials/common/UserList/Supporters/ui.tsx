"use client";

import { Coffee, Fish, Sparkle, Code2, Trophy } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import RoleBadge from "@/components/partials/common/Badge/UserRole";
import type { SupporterUser } from "@/hooks/users/useSupporters";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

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
  <Flex
    asChild
    w="full"
    align="center"
    gap={3}
    rounded="xl"
    padX="md"
    padY="sm"
    textAlign="left"
    transition="colors"
    _hover={{ bg: "bpim-surface-2/60" }}
  >
    <Link href={`/users/${user.userId}`}>
      <Box asChild h={8} w={8} shrink={0}>
        <Avatar frame="bordered">
          <AvatarImage src={user.profileImage ?? ""} />
          <AvatarFallback>{user.userName.slice(0, 2)}</AvatarFallback>
        </Avatar>
      </Box>
      <Flex minW={0} flex={1} direction="col">
        <Flex align="center" gap={1.5}>
          <Text truncate textStyle="heading" tone="default">
            {user.userName}
          </Text>
          <RoleBadge {...user.role} size="small" />
        </Flex>
      </Flex>
    </Link>
  </Flex>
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
    <Surface position="relative" isolate overflow="hidden" className={border}>
      <Box
        aria-hidden="true"
        pointerEvents="none"
        position="absolute"
        inset={0}
        z={-10}
        className={tint}
      />
      <Flex
        align="center"
        gap={2}
        borderB
        padX="lg"
        padY="sm"
        className={divider}
      >
        <Box asChild h={4} w={4}>
          <Icon className={color} />
        </Box>
        <Text textStyle="bodyStrong" className={color}>
          {label}
        </Text>
        <Text ml="auto" textStyle="caption" tone="muted">
          {users.length}名
        </Text>
      </Flex>
      <Flex direction="col" divideY divideColor="bpim-border/30" pad="xs">
        {users.map((user) => (
          <SupporterRow key={user.userId} user={user} />
        ))}
      </Flex>
    </Surface>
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
    <Flex direction="col" gap={4}>
      {SUPPORTER_ORDER.map((roleKey) => (
        <RoleGroup
          key={roleKey}
          roleKey={roleKey}
          users={grouped[roleKey] ?? []}
        />
      ))}
    </Flex>
  );
};

export const ContributorListView = ({ users }: { users: SupporterUser[] }) => {
  const contributors = users.filter((u) => u.role.role === "developer");

  return (
    <Flex direction="col" gap={4}>
      {CONTRIBUTOR_ORDER.map((roleKey) => (
        <RoleGroup key={roleKey} roleKey={roleKey} users={contributors} />
      ))}
    </Flex>
  );
};
