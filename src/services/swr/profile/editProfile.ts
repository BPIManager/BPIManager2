import { User as FirebaseUser } from "firebase/auth";
import type { ProfileSettings, Trophy } from "@/types/users/profileSettings";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { authFetch } from "@/utils/common/fetch";
import { fetcherV2, unwrapApiResponse } from "@/services/swr/fetchV2";

export interface ArenaPrivacySettings {
  showArenaClass: boolean;
  showArenaRank: boolean;
  showArea: boolean;
  showGrade: boolean;
}

export async function fetchStatsPrivacy(
  fbUid: string,
  fbUser: FirebaseUser,
): Promise<{
  statsPrivacy?: ArenaPrivacySettings;
  profile?: { trophies?: Trophy[] } | null;
}> {
  return fetcherV2([`${API_V2_PREFIX}/users/${fbUid}/profile`, fbUser]);
}

export async function checkUserNameAvailability(
  userName: string,
  fbUser: FirebaseUser | null | undefined,
  signal: AbortSignal,
): Promise<{ available: boolean; message?: string }> {
  const token = await fbUser?.getIdToken();
  const res = await fetch(
    `${API_V2_PREFIX}/usernames/${encodeURIComponent(userName)}/availability`,
    {
      headers: { Authorization: `Bearer ${token}` },
      signal,
    },
  );
  return unwrapApiResponse<{ available: boolean; message?: string }>(res);
}

export interface EditProfileFormData {
  userName: string;
  iidxId: string;
  bio: string;
  isPublic: boolean;
  /** オプション統計への参加 */
  optionStats: boolean;
  profileImage: string;
  settings: ProfileSettings;
}

export async function saveProfile(
  fbUid: string,
  fbUser: FirebaseUser,
  method: "PATCH" | "POST",
  formData: EditProfileFormData,
  /** 取得できていないときは渡さず、サーバーの設定を変えない */
  arenaPrivacy?: ArenaPrivacySettings,
) {
  const res = await authFetch(
    `${API_V2_PREFIX}/users/${fbUid}/profile`,
    method,
    fbUser,
    {
      ...formData,
      iidxId: formData.iidxId.replace(/-/g, ""),
      profileText: formData.bio || null,
      isPublic: formData.isPublic ? 1 : 0,
      optionStats: formData.optionStats ? 1 : 0,
      // 空欄のリンク行は送らない
      settings: {
        ...formData.settings,
        links: formData.settings.links.filter((l) => l.value !== ""),
      },
      arenaPrivacy,
    },
  );

  if (!res.ok) {
    // 400 等のサーバー側の理由（errorMessage）を呼び出し元で表示できるようにする
    const body = await res.json().catch(() => null);
    throw new Error(body?.errorMessage ?? undefined);
  }
}
