"use client";

import { useUser } from "@/contexts/users/UserContext";
import ViewPermissionsSection from "@/components/partials/common/ViewPermissionsSection";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";

/**
 * 設定画面の「閲覧権限の管理」セクション。非公開アカウントのときだけ表示する。
 */
export default function ViewPermissionsSettingsUi() {
  const { user } = useUser();
  if (user?.isPublic !== 0) return null;

  return (
    <DashCard padding="xl">
      <ViewPermissionsSection />
    </DashCard>
  );
}
