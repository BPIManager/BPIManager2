import Badge, {
  type RoleBadgeProps,
} from "@/components/ui/complex/user/role-badge/role-badge";
import { useIsNativeApp } from "@/hooks/common/useIsNativeApp";

/** ロールの札。ストアの規約に合わせ、アプリの中では支援のページへの導線を出さない */
const RoleBadge = (props: Omit<RoleBadgeProps, "hideSupportLink">) => (
  <Badge {...props} hideSupportLink={useIsNativeApp()} />
);

export default RoleBadge;
