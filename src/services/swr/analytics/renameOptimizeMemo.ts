import { User as FirebaseUser } from "firebase/auth";
import { authFetch } from "@/utils/common/fetch";

export async function renameOptimizeMemo(
  apiUrl: string,
  fbUser: FirebaseUser | null | undefined,
  reportId: string,
  name: string,
) {
  const res = await authFetch(
    `${apiUrl}/${reportId}`,
    "PATCH",
    fbUser ?? null,
    {
      name,
    },
  );
  if (!res.ok) throw new Error("Failed to rename memo");
}
