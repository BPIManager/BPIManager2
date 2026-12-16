"use client";

import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Grid from "@/components/ui/complex/layout/box/grid";
import Trophy from "@/components/ui/complex/user/trophy/trophy";
import { useStaticProfile } from "@/contexts/profile/ProfileContext";
import { useTranslation } from "@/hooks/common/useTranslation";
import { trophyLabel } from "@/utils/profile/settings";
import dayjs from "@/lib/dayjs";

/** 総合 BPI とレーダー各カテゴリの、これまでの最高値で届いた段を並べる */
const ProfileTrophiesSection = () => {
  const { profile } = useStaticProfile();
  const { t } = useTranslation();
  const trophies = profile.trophies ?? [];
  if (trophies.every((tr) => tr.best === null)) return null;

  return (
    <DashCard gap={4}>
      <CardHeader title={t("profile.trophy.title")} />
      <Grid cols={{ base: 4, sm: 7 }} gap={4}>
        {trophies.map((tr, i) => (
          <Trophy
            key={tr.category}
            index={i}
            label={trophyLabel(tr.category, t("profile.sidebar.totalBpi"))}
            tier={tr.tier}
            caption={tr.best !== null ? tr.best.toFixed(2) : undefined}
            hint={
              tr.reachedAt
                ? `${t("profile.trophy.reachedAt")} ${dayjs(tr.reachedAt).format("YYYY-MM-DD HH:mm")}`
                : undefined
            }
          />
        ))}
      </Grid>
    </DashCard>
  );
};

export default ProfileTrophiesSection;
