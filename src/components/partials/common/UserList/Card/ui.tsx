import { TrendingUp, TrendingDown } from "lucide-react";
import { formatIIDXId } from "@/utils/common/formatIidxId";
import dayjs from "@/lib/dayjs";
import { useTranslation } from "@/hooks/common/useTranslation";
import RadarSectionChart from "@/components/ui/complex/chart/mini-bpi-radar";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import { getRoleCardStyle } from "@/constants/theme/roleCardStyle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { RecommendedUser } from "@/types/users/list";
import RoleBadge from "@/components/partials/common/Badge/UserRole";
import { ROLE_ICON } from "@/constants/theme/roleIcon";
import ArenaClassBadge from "@/components/ui/complex/value/arena-class-badge";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

const UserRecommendationCard = ({
  user,
  viewerRadar,
  viewerTotalBpi,
  currentSort = "totalBpi",
  onClick,
}: {
  user: RecommendedUser & {
    radar: Record<string, number>;
    profileText?: string | null;
  };
  viewerRadar: Record<string, number | { totalBpi: number }>;
  viewerTotalBpi: number;
  currentSort?: string;
  onClick: () => void;
}) => {
  const { t } = useTranslation();
  const timeAgo = user.updatedAt ? dayjs(user.updatedAt).fromNow() : "-";
  const isTotalBpi = currentSort === "totalBpi";
  const displayLabel = isTotalBpi
    ? "TOTAL BPI"
    : `${currentSort.toUpperCase()} BPI`;

  const displayValue = isTotalBpi
    ? user.totalBpi
    : (user.radar[currentSort.toUpperCase()] ?? -15);

  const radarVal = viewerRadar[currentSort.toUpperCase()];
  const viewerCompareValue = isTotalBpi
    ? viewerTotalBpi
    : ((typeof radarVal === "object" && radarVal !== null
        ? radarVal.totalBpi
        : radarVal) ?? -15);

  const diff = displayValue - viewerCompareValue;
  const isTarget = diff > 0;
  const roleIcon = user.role ? ROLE_ICON[user.role.role] : null;
  const RoleIcon = roleIcon?.icon ?? null;

  return (
    <Button
      onClick={onClick}
      className={cn(
        "items-stretch duration-300 hover:-translate-y-1 md:gap-6 md:p-5",
        user.role ? cn("", getRoleCardStyle(user.role)) : "",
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
        !user.role
          ? "background-translucent"
          : user.role
            ? "background-translucent"
            : undefined
      }
      hoverBackground={
        !user.role
          ? "surface-2-soft-90"
          : user.role
            ? "surface-2-soft-90"
            : undefined
      }
      borderColor={!user.role ? "default" : undefined}
      hoverBorderColor={!user.role ? "border" : undefined}
    >
      <div
        className="absolute left-0 top-0 bottom-0 w-1 opacity-80"
        style={{ backgroundColor: getBpiColorStyle(user.totalBpi).bg }}
      />
      {RoleIcon && (
        <RoleIcon
          className={cn(
            "absolute bottom-2 right-2 h-16 w-16 opacity-[0.07] pointer-events-none",
            roleIcon!.color,
          )}
        />
      )}

      <Stack gap="md" grow paddingY="xs" minWidth="0" mdGap="xl">
        <Inline gap="md" align="center" fullWidth mdGap="lg">
          <Avatar className="h-8 w-8 border-2 border-bpim-border md:h-12 md:w-12">
            <AvatarImage src={user.profileImage ?? ""} />
            <AvatarFallback>{user.userName.slice(0, 2)}</AvatarFallback>
          </Avatar>

          <Stack gap="none" grow minWidth="0">
            <Inline gap="sm" align="center" minWidth="0">
              <Text
                mdSize="base"
                variant="strong-small"
                tracking="tight"
                truncate
              >
                {user.userName}
              </Text>
              {user.role && <RoleBadge {...user.role} />}
            </Inline>
            <Inline gap="sm" wrap align="center">
              <ArenaClassBadge arenaClass={user.arenaClass} size="sm" />
              <Text mdSize="12px" variant="caption" family="mono">
                ID: {formatIIDXId(user.iidxId)}
              </Text>
            </Inline>
            <Text mdSize="12px" variant="caption">
              {t("common.lastUpdated")}
              {timeAgo}
            </Text>
          </Stack>
        </Inline>

        <div>
          <Text
            variant="inherit"
            as="span"
            className={cn(
              "block text-[9px] font-bold tracking-wider mb-0.5",
              isTotalBpi ? "text-bpim-muted" : "text-bpim-primary",
            )}
          >
            {displayLabel}
          </Text>
          <Inline gap="sm" align="baseline">
            <Text
              mdSize="2xl"
              variant="inherit"
              size="lg"
              weight="bold"
              color="text"
              leading="none"
              family="mono"
            >
              {displayValue.toFixed(2)}
            </Text>
            <div
              className={cn(
                "flex items-center gap-0.5 pb-0.5",
                isTarget ? "text-bpim-warning" : "text-bpim-primary",
              )}
            >
              {isTarget ? (
                <TrendingUp className="h-2.5 w-2.5" />
              ) : (
                <TrendingDown className="h-2.5 w-2.5" />
              )}
              <Text
                mdSize="12px"
                variant="inherit"
                size="10px"
                weight="bold"
                family="mono"
              >
                {isTarget ? "+" : ""}
                {diff.toFixed(2)}
              </Text>
            </div>
          </Inline>
        </div>

        <div className="w-full">
          <Text
            variant="inherit"
            size="9px"
            weight="bold"
            color="muted"
            tracking="wider"
            display="block"
            marginBottom="micro"
          >
            COMMENT
          </Text>
          <Text
            lineClamp={1}
            mdSize="11px"
            className="md:line-clamp-2"
            as="p"
            variant="caption"
            leading="relaxed"
          >
            {user.profileText || "-"}
          </Text>
        </div>
      </Stack>

      <Inline
        height="25"
        width="25"
        self="center"
        background="background-soft"
        mdHeight="35"
        mdWidth="35"
        smHeight="30"
        smWidth="30"
        gap="none"
        align="center"
        justify="center"
        noShrink
        radius="card"
        border="default"
        padding="xs"
      >
        <RadarSectionChart data={viewerRadar} rivalData={user.radar} />
      </Inline>
    </Button>
  );
};

export default UserRecommendationCard;
