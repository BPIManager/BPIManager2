import { ReactNode } from "react";
import Box from "@/components/ui/complex/layout/box/box";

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
}: PublicLogsCardProps) => (
  <Box
    rounded="2xl"
    transition="all"
    bg={isOwnProfile ? "transparent" : "bpim-bg/40"}
    p={{ base: isOwnProfile ? 0 : 4, md: isOwnProfile ? undefined : 6 }}
    border={isOwnProfile ? undefined : true}
    borderColor={isOwnProfile ? undefined : "bpim-border"}
    shadow={isOwnProfile ? undefined : "xl"}
    backdropBlur={isOwnProfile ? undefined : "md"}
  >
    {children}
  </Box>
);

export default PublicLogsCard;
