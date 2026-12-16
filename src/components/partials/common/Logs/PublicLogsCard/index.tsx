import { ReactNode } from "react";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Flex from "@/components/ui/complex/layout/box/flex";

interface PublicLogsCardProps {
  /** 本人が閲覧している場合はtrue。カード枠を出さず素の表示にする */
  isOwnProfile?: boolean;
  children: ReactNode;
}

/**
 * ログ一覧・ログ詳細(日次/週次/月次/バージョン/バッチ)ページで共通の
 * 「他人のプロフィールから見た場合だけカード枠で囲む」表示を共通化したもの。
 */
const PublicLogsCard = ({
  isOwnProfile = false,
  children,
}: PublicLogsCardProps) =>
  isOwnProfile ? (
    <Flex direction="col" gap={6}>
      {children}
    </Flex>
  ) : (
    <DashCard padding="lg" gap={6}>
      {children}
    </DashCard>
  );

export default PublicLogsCard;
