import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useUser } from "@/contexts/users/UserContext";
import { LoginButtons } from "@/components/partials/common/Auth/Buttons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/loading-spinner";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import { isSafeRedirectUri } from "@/schemas/oauth";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

function getStringParam(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

interface ClientIdentity {
  clientName: string | null;
  redirectHosts: string[];
  redirectUriRegistered: boolean;
}

export default function OAuthAuthorizePage() {
  const router = useRouter();
  const { fbUser, user, isLoading } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clientIdentity, setClientIdentity] = useState<ClientIdentity | null>(
    null,
  );
  const [clientLookupFailed, setClientLookupFailed] = useState(false);

  const clientId = getStringParam(router.query.client_id);
  const redirectUri = getStringParam(router.query.redirect_uri);
  const codeChallenge = getStringParam(router.query.code_challenge);
  const codeChallengeMethod = getStringParam(
    router.query.code_challenge_method,
  );
  const state = getStringParam(router.query.state);
  const responseType = getStringParam(router.query.response_type);

  const paramsAreValid =
    !!clientId &&
    !!redirectUri &&
    !!codeChallenge &&
    codeChallengeMethod === "S256" &&
    (!responseType || responseType === "code");

  useEffect(() => {
    if (!paramsAreValid || !clientId) return;

    let cancelled = false;
    fetch(
      `/api/oauth/client?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri ?? "")}`,
    )
      .then((res) => {
        if (!res.ok) throw new Error("client lookup failed");
        return res.json();
      })
      .then((data: ClientIdentity) => {
        if (!cancelled) setClientIdentity(data);
      })
      .catch(() => {
        if (!cancelled) setClientLookupFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [paramsAreValid, clientId, redirectUri]);

  if (isLoading || !router.isReady) {
    return <PageLoader size="lg" />;
  }

  if (!paramsAreValid) {
    return (
      <Flex
        mx="auto"
        minH="[60vh]"
        maxW="md"
        direction="col"
        align="center"
        justify="center"
        gap={2}
        p={6}
        textAlign="center"
      >
        <Meta noIndex title="接続の許可" />
        <Text as="p" fontSize="sm" color="bpim-muted">
          リクエストされた接続情報が不正です。接続元のアプリケーションから
          やり直してください。
        </Text>
      </Flex>
    );
  }

  if (clientLookupFailed) {
    return (
      <Flex
        mx="auto"
        minH="[60vh]"
        maxW="md"
        direction="col"
        align="center"
        justify="center"
        gap={2}
        p={6}
        textAlign="center"
      >
        <Meta noIndex title="接続の許可" />
        <Text as="p" fontSize="sm" color="bpim-muted">
          接続元のアプリケーションが見つかりませんでした。
          リクエストされたclient_idが登録されていません。
        </Text>
      </Flex>
    );
  }

  if (!clientIdentity) {
    return <PageLoader size="lg" />;
  }

  const handleDeny = () => {
    // 登録済みのリダイレクト先以外へは遷移させない（open redirect防止）
    if (
      !redirectUri ||
      !clientIdentity?.redirectUriRegistered ||
      !isSafeRedirectUri(redirectUri)
    ) {
      setError("リダイレクト先が登録されていないため、拒否を通知できません");
      return;
    }
    const url = new URL(redirectUri);
    url.searchParams.set("error", "access_denied");
    if (state) url.searchParams.set("state", state);
    window.location.href = url.toString();
  };

  const handleAllow = async () => {
    if (!fbUser) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const idToken = await fbUser.getIdToken();

      const res = await fetch("/api/oauth/consent", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${idToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client_id: clientId,
          redirect_uri: redirectUri,
          code_challenge: codeChallenge,
          code_challenge_method: codeChallengeMethod,
          state,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message ?? "許可処理に失敗しました。");
        setIsSubmitting(false);
        return;
      }

      if (!isSafeRedirectUri(data.redirectUrl)) {
        setError("許可処理に失敗しました。");
        setIsSubmitting(false);
        return;
      }
      window.location.href = data.redirectUrl;
    } catch {
      setError("許可処理に失敗しました。");
      setIsSubmitting(false);
    }
  };

  return (
    <Flex
      mx="auto"
      minH="[60vh]"
      maxW="md"
      direction="col"
      align="center"
      justify="center"
      gap={6}
      p={6}
    >
      <Meta noIndex title="接続の許可" />

      <Box
        w="full"
        rounded="2xl"
        border
        borderColor="bpim-border"
        p={6}
        textAlign="center"
      >
        <Text as="h1" mb={2} fontSize="lg" fontWeight="bold" color="bpim-text">
          {clientIdentity.clientName ?? "名称未設定のアプリケーション"}
          からの接続
        </Text>
        <Text as="p" mb={1} fontSize="sm" color="bpim-muted">
          上記のアプリケーションが、あなたのBPIM2データの読み取りと
          スコアの更新をリクエストしています。許可すると、そのアプリケーションは
          あなた自身のスコア情報を取得・更新できるようになります。
        </Text>
        {clientIdentity.redirectHosts.length > 0 && (
          <Text as="p" mb={6} fontSize="xs" color="bpim-muted">
            接続先: {clientIdentity.redirectHosts.join(", ")}
          </Text>
        )}

        {!fbUser ? (
          <LoginButtons />
        ) : (
          <Flex direction="col" gap={3}>
            <Flex align="center" gap={3} rounded="lg" p={3} textAlign="left">
              <Box asChild h={10} w={10} border={2} borderColor="bpim-border">
                <Avatar>
                  <AvatarImage src={user?.profileImage ?? ""} />
                  <AvatarFallback>
                    {(user?.userName ?? fbUser.uid).slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
              </Box>
              <Flex direction="col" minW={0}>
                <Text fontSize="xs" color="bpim-muted">
                  ログイン中のアカウント
                </Text>
                <Text
                  truncate
                  fontSize="sm"
                  fontWeight="bold"
                  color="bpim-text"
                >
                  {user?.userName ?? fbUser.uid}
                </Text>
              </Flex>
            </Flex>
            {error && (
              <Text as="p" fontSize="sm" color="bpim-danger">
                {error}
              </Text>
            )}
            <Button onClick={handleAllow} disabled={isSubmitting}>
              許可する
            </Button>
            <Button
              variant="outline"
              onClick={handleDeny}
              disabled={isSubmitting}
            >
              拒否する
            </Button>
          </Flex>
        )}
      </Box>
    </Flex>
  );
}
