import { ReactNode } from "react";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/common/useTranslation";
import HelpTooltip from "@/components/ui/help-tooltip";
import { Stack, Grid, Inline } from "@/components/ui/complex/layout/layout";
import Text, { type TextColor } from "@/components/ui/complex/typography/text";

export interface SongParamsInfo {
  /** 現行方式の譜面係数。未設定曲は本番実装のデフォルト値。 */
  coef: number;
  /** ノーツ数×2（両方式共通の入力値）。 */
  m: number;
  /** 皆伝平均スコア（両方式共通の入力値）。 */
  kaidenAvg: number | null;
  /** 歴代全一スコア（両方式共通の入力値）。 */
  wrScore: number | null;
  /** 新方式: この曲のスコア分布の位置パラメータ。 */
  mu: number | null;
  /** 新方式: この曲のスコア分布の弁別力パラメータ。 */
  sigma: number | null;
  /** 新方式: この曲の全一に対応する z 値（BPI100 アンカー）。 */
  z100: number | null;
  /** 新方式: この曲のカーブ指数（BPI↔順位が現行式に乗るようフィットした値）。 */
  k: number | null;
  /** 新方式: BPI0 アンカー（全曲共通の定数）。 */
  z0: number | null;
}

const ParamItem = ({
  label,
  hint,
  value,
  badge,
}: {
  label: string;
  hint: string;
  value: string;
  badge?: string;
}) => (
  <Stack gap="micro" radius="md" surface="raised" padding="md">
    <Inline asChild gap="xs" align="center">
      <Text as="span" variant="inherit" size="11px" color="muted-foreground">
        {label}
        <HelpTooltip label={label}>{hint}</HelpTooltip>
        {badge && (
          <Badge variant="outline" className="ml-auto text-[9px]">
            {badge}
          </Badge>
        )}
      </Text>
    </Inline>
    <Text variant="inherit" size="sm" family="mono" tabular>
      {value}
    </Text>
  </Stack>
);

const Group = ({
  title,
  titleClass,
  children,
}: {
  title: string;
  titleClass: TextColor;
  children: ReactNode;
}) => (
  <>
    <Text
      as="p"
      variant="inherit"
      marginBottom="xs"
      size="11px"
      weight="bold"
      color={titleClass}
    >
      {title}
    </Text>
    <Grid
      lastChildMarginBottom="none"
      gap="md"
      columns={2}
      smColumns={3}
      marginBottom="lg"
    >
      {children}
    </Grid>
  </>
);

/**
 * アコーディオン内で、楽曲固有の係数・両方式共通の入力値・新方式の分布パラメータを一覧表示する。各ラベルの ? で意味を確認できる。
 */
export default function SongParamsPanel({
  coef,
  m,
  kaidenAvg,
  wrScore,
  mu,
  sigma,
  z100,
  k,
  z0,
}: SongParamsInfo) {
  const { t } = useTranslation();

  const fmt = (value: number | null, digits = 4) => {
    if (value === null) return t("newBpi.params.noData");
    return Number.isInteger(value) ? String(value) : value.toFixed(digits);
  };

  return (
    <DashboardCard>
      <Text
        as="h3"
        variant="inherit"
        marginBottom="md"
        size="xs"
        weight="bold"
        transform="uppercase"
        tracking="wide"
        color="muted-foreground"
      >
        {t("newBpi.params.title")}
      </Text>

      <Group title={t("newBpi.params.group.current")} titleClass="primary">
        <ParamItem
          label={t("newBpi.params.coef.label")}
          hint={t("newBpi.params.coef.hint")}
          value={fmt(coef)}
        />
      </Group>

      <Group
        title={t("newBpi.params.group.common")}
        titleClass="muted-foreground"
      >
        <ParamItem
          label={t("newBpi.params.m.label")}
          hint={t("newBpi.params.m.hint")}
          value={fmt(m)}
        />
        <ParamItem
          label={t("newBpi.params.kaidenAvg.label")}
          hint={t("newBpi.params.kaidenAvg.hint")}
          value={fmt(kaidenAvg)}
        />
        <ParamItem
          label={t("newBpi.params.wrScore.label")}
          hint={t("newBpi.params.wrScore.hint")}
          value={fmt(wrScore)}
        />
      </Group>

      <Group title={t("newBpi.params.group.new")} titleClass="amber-500">
        <ParamItem
          label={t("newBpi.params.mu.label")}
          hint={t("newBpi.params.mu.hint")}
          value={fmt(mu)}
        />
        <ParamItem
          label={t("newBpi.params.sigma.label")}
          hint={t("newBpi.params.sigma.hint")}
          value={fmt(sigma)}
        />
        <ParamItem
          label={t("newBpi.params.z100.label")}
          hint={t("newBpi.params.z100.hint")}
          value={fmt(z100)}
        />
        <ParamItem
          label={t("newBpi.params.k.label")}
          hint={t("newBpi.params.k.hint")}
          value={fmt(k)}
        />
        <ParamItem
          label={t("newBpi.params.z0.label")}
          hint={t("newBpi.params.z0.hint")}
          value={fmt(z0)}
          badge={t("newBpi.params.sharedConstant")}
        />
      </Group>
    </DashboardCard>
  );
}
