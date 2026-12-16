import { User as FirebaseUser } from "firebase/auth";
import type { HeaderBackground } from "@/types/users/headerBackground";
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
): Promise<{ statsPrivacy?: ArenaPrivacySettings }> {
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
  xId: string;
  profileImage: string;
  headerBackground: HeaderBackground | null;
}

export async function saveProfile(
  fbUid: string,
  fbUser: FirebaseUser,
  method: "PATCH" | "POST",
  formData: EditProfileFormData,
  arenaPrivacy: ArenaPrivacySettings,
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
      arenaPrivacy,
    },
  );

  if (!res.ok) {
    // 400 等のサーバー側の理由（errorMessage）を呼び出し元で表示できるようにする
    const body = await res.json().catch(() => null);
    throw new Error(body?.errorMessage ?? undefined);
  }
}
