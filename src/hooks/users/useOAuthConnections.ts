import useSWRMutation from "swr/mutation";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { useUser } from "@/contexts/users/UserContext";
import { useAuthedSWRV2 } from "@/hooks/common/useAuthedSWRV2";
import { revokeOAuthConnection } from "@/services/swr/oauthConnections";
import type { OAuthConnection } from "@/types/auth/oauthConnections";

const URL = `${API_V2_PREFIX}/oauthConnections`;

/** 自分が連携している MCP クライアントの一覧と、連携の解除 */
export const useOAuthConnections = () => {
  const { fbUser } = useUser();
  const { data, error, mutate, isLoading } = useAuthedSWRV2<OAuthConnection[]>(
    fbUser ? URL : null,
  );
  const { trigger, isMutating } = useSWRMutation(
    URL,
    (url: string, { arg }: { arg: string }) =>
      revokeOAuthConnection(url, fbUser, arg),
  );
  return {
    connections: data,
    error,
    isLoading,
    isRevoking: isMutating,
    revoke: async (clientId: string) => {
      await trigger(clientId);
      await mutate();
    },
  };
};
