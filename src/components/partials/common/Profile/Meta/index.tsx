import { useStaticProfile } from "@/contexts/profile/ProfileContext";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import { formatIIDXId } from "@/utils/common/formatIidxId";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { UserProfileData } from "@/types/users/profile";

interface ProfileMetaProps {
  title: string;
  description?: string;
  noIndex?: boolean;
}

export type ProfileHeadInfo = Pick<
  UserProfileData,
  "userName" | "iidxId" | "profileText" | "profileImage"
>;

/** プロフィールの読み込みを待たずに、渡された情報だけで描く。サーバーの HTML に載せるときに使う */
export const ProfileHead = ({
  profile,
  title,
  description,
  noIndex,
}: ProfileMetaProps & { profile: ProfileHeadInfo }) => {
  const { t } = useTranslation();

  // 画像が無いときは Meta の既定OGP画像を使う
  const ogImage = profile.profileImage || undefined;

  const iidxId = formatIIDXId(profile.iidxId || "");
  const profileHeading = [profile.userName, iidxId ? `(${iidxId})` : ""]
    .filter(Boolean)
    .join(" ");

  const defaultDescription =
    profile.profileText ||
    (profile.userName
      ? `${profile.userName}${t("profile.meta.defaultDescSuffix")}`
      : undefined);

  return (
    <Meta
      // ユーザー名・IIDX IDが無いとき、先頭に連結語だけが残ったり "undefined" が入ったりしないようにする
      title={
        profileHeading
          ? `${profileHeading}${t("profile.meta.titleConnector")}${title}`
          : title
      }
      description={
        (description || "")
          ?.replace("$userName$", profile.userName ?? "")
          .replace("$profileText$", profile.profileText || "")
          .replace("$iidxid$", formatIIDXId(profile.iidxId || "")) ||
        defaultDescription
      }
      ogImage={ogImage}
      ogType="article"
      noIndex={noIndex}
    />
  );
};

const ProfileMeta = (props: ProfileMetaProps) => {
  const { profile } = useStaticProfile();
  return <ProfileHead profile={profile} {...props} />;
};

export default ProfileMeta;
