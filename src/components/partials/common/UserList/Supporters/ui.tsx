"use client";

import Link from "next/link";
import UserAvatar from "@/components/ui/complex/user/user-avatar/user-avatar";
import RoleBadge from "@/components/ui/complex/user/role-badge/role-badge";
import { ROLE_THEME, type RoleKey } from "@/constants/theme/roles";
import type { SupporterUser } from "@/hooks/users/useSupporters";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

const SUPPORTER_ORDER: RoleKey[] = ["pro", "iidx", "saba", "coffee"];
const CONTRIBUTOR_ORDER: RoleKey[] = ["developer"];

const SupporterRow = ({ user }: { user: SupporterUser }) => (
  <Surface
    asChild
    variant="ghost"
    interactive
    display="flex"
    w="full"
    align="center"
    gap={3}
    padX="md"
    padY="sm"
    textAlign="left"
  >
    <Link href={`/users/${user.userId}`}>
      <UserAvatar name={user.userName} src={user.profileImage} size={8} />
      <Flex minW={0} flex={1} direction="col">
        <Flex align="center" gap={1.5}>
          <Text truncate textStyle="heading" tone="default">
            {user.userName}
          </Text>
          <RoleBadge {...user.role} size="small" />
        </Flex>
      </Flex>
    </Link>
  </Surface>
);

const RoleGroup = ({
  roleKey,
  users,
}: {
  roleKey: RoleKey;
  users: SupporterUser[];
}) => {
  if (users.length === 0) return null;
  const { label, icon: Icon, text, group } = ROLE_THEME[roleKey];
  return (
    <Surface position="relative" isolate overflow="hidden" className={group.border}>
      <Box
        aria-hidden="true"
        pointerEvents="none"
        position="absolute"
        inset={0}
        z={-10}
        className={group.tint}
      />
      <Flex
        align="center"
        gap={2}
        rule="bottom"
        padX="lg"
        padY="sm"
        className={group.divider}
      >
        <Box asChild h={4} w={4}>
          <Icon className={text} />
        </Box>
        <Text textStyle="bodyStrong" className={text}>
          {label}
        </Text>
        <Text ml="auto" textStyle="caption" tone="muted">
          {users.length}名
        </Text>
      </Flex>
      <Flex direction="col" rule="betweenY" pad="xs">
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
