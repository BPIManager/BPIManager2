import { formatIIDXId } from "@/utils/common/formatIidxId";
import RadarSectionChart from "@/components/ui/complex/chart/mini-bpi-radar";
import { RivalSummaryResult } from "@/types/social/rival";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import { getRoleCardStyle } from "@/constants/theme/roleCardStyle";
import { ROLE_ICON } from "@/constants/theme/roleIcon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import RoleBadge from "@/components/partials/common/Badge/UserRole";
import ArenaClassBadge from "@/components/ui/complex/value/arena-class-badge";
import dayjs from "@/lib/dayjs";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

const RivalSummaryCard = ({
  rival,
  onClick,
}: {
  rival: RivalSummaryResult;
  onClick: () => void;
}) => {
  const {
    stats,
    radar,
    viewerRadar,
    totalBpi,
    userName,
    profileImage,
    arenaClass,
    iidxId,
    lastUpdated,
  } = rival;

  const winRate =
    stats.totalCount > 0 ? (stats.win / stats.totalCount) * 100 : 0;
  const loseRate =
    stats.totalCount > 0 ? (stats.lose / stats.totalCount) * 100 : 0;
  const drawRate =
    stats.totalCount > 0 ? (stats.draw / stats.totalCount) * 100 : 0;
  const bpiStyle = getBpiColorStyle(totalBpi ?? -15);
  const roleIcon = rival.role ? ROLE_ICON[rival.role.role] : null;
  const RoleIcon = roleIcon?.icon ?? null;

  return (
    <Button
      onClick={onClick}
      className={cn(
        "items-stretch duration-300 hover:-translate-y-1 md:gap-6 md:p-5",
        rival.role ? cn("", getRoleCardStyle(rival.role)) : "",
      )}
      group={true}
      position={"relative"}
      display={"flex"}
      fullWidth={true}
      direction={"row"}
      justify={"between"}
      gap={"lg"}
      overflow={"hidden"}
      radius={"prominent"}
      borderSide={"all"}
      padding={"lg"}
      textAlign={"left"}
      transition={"all"}
      background={
        !rival.role
          ? "background-translucent"
          : rival.role
            ? "background-translucent"
            : undefined
      }
      hoverBackground={
        !rival.role
          ? "surface-2-soft-90"
          : rival.role
            ? "surface-2-soft-90"
            : undefined
      }
      borderColor={!rival.role ? "default" : undefined}
      hoverBorderColor={!rival.role ? "border" : undefined}
    >
      <div
        className="absolute left-0 top-0 bottom-0 w-1 opacity-80 transition-transform group-hover:scale-y-110"
        style={{ backgroundColor: bpiStyle.bg }}
      />
      {RoleIcon && (
        <RoleIcon
          className={cn(
            "absolute bottom-2 right-2 h-16 w-16 opacity-[0.07] pointer-events-none",
            roleIcon!.color,
          )}
        />
      )}

      <Stack gap="lg" grow minWidth="0">
        <Inline gap="lg" align="center" fullWidth>
          <Avatar className="h-8 w-8 border border-bpim-border md:h-12 md:w-12">
            <AvatarImage src={profileImage ?? ""} />
            <AvatarFallback>{userName.slice(0, 2)}</AvatarFallback>
          </Avatar>
          <Stack gap="none" grow minWidth="0">
            <Inline gap="sm" align="center" minWidth="0">
              <Text mdSize="base" variant="strong" tracking="tight" truncate>
                {userName}
              </Text>
              {rival.role && <RoleBadge {...rival.role} />}
            </Inline>
            <Inline gap="md" align="center">
              <ArenaClassBadge arenaClass={arenaClass} size="sm" />
              <Text variant="caption" family="mono">
                {formatIIDXId(iidxId || "")}
              </Text>
            </Inline>
          </Stack>
          <Text as="div" variant="inherit" marginStart="auto" align="right">
            <Text
              variant="inherit"
              size="9px"
              weight="bold"
              color="muted"
              tracking="widest"
              transform="uppercase"
              display="block"
            >
              Total BPI
            </Text>
            <Text
              mdSize="xl"
              variant="inherit"
              size="base"
              weight="bold"
              color="text"
              family="mono"
            >
              {totalBpi?.toFixed(2) ?? "-15.00"}
            </Text>
          </Text>
        </Inline>

        <Stack gap="sm">
          <Inline
            textSize="11px"
            textWeight="bold"
            textTracking="tight"
            gap="none"
            align="stretch"
            justify="between"
          >
            <Text variant="inherit" color="primary">
              WIN: {stats.win}
            </Text>
            <Text variant="inherit" color="muted" transform="uppercase">
              LOSE: {stats.lose}
            </Text>
          </Inline>

          <Inline
            height="1.5"
            overflow="hidden"
            gap="none"
            align="stretch"
            fullWidth
            radius="full"
            surface="subtle"
          >
            <div
              className="h-full bg-bpim-primary transition-all duration-500"
              style={{ width: `${winRate}%` }}
            />
            <div
              className="h-full bg-bpim-overlay transition-all duration-500"
              style={{ width: `${drawRate}%` }}
            />
            <div
              className="h-full bg-bpim-danger transition-all duration-500"
              style={{ width: `${loseRate}%` }}
            />
          </Inline>

          <Inline
            textSize="10px"
            textWeight="bold"
            foreground="muted"
            gap="none"
            align="stretch"
            justify="between"
          >
            <span>{winRate.toFixed(1)}% Win</span>
            <span>{stats.totalCount} Songs</span>
          </Inline>

          {lastUpdated && (
            <Text variant="caption">
              最終更新: {dayjs(lastUpdated).fromNow()}
            </Text>
          )}
        </Stack>
      </Stack>

      <Inline
        height="22.5"
        width="22.5"
        self="center"
        background="background-soft"
        smHeight="27.5"
        smWidth="27.5"
        mdHeight="32.5"
        mdWidth="32.5"
        gap="none"
        align="center"
        justify="center"
        noShrink
        radius="card"
        border="default"
        padding="xs"
      >
        <RadarSectionChart data={viewerRadar} rivalData={radar} />
      </Inline>
    </Button>
  );
};

export default RivalSummaryCard;
