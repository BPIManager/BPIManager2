"use client";

import { useEffect } from "react";
import { useRouter } from "next/router";
import { GOOGLE_CLIENT_ID } from "@/constants/firebase/googleClientId";
import { useUser } from "@/contexts/users/UserContext";
import { authActions } from "@/lib/firebase/auth";
import { loadRememberedAccounts } from "@/utils/auth/rememberedAccounts";
import { isNativeApp } from "@/utils/common/nativeApp";

const SCRIPT_SRC = "https://accounts.google.com/gsi/client";

interface GoogleIdApi {
  initialize: (options: {
    client_id: string;
    callback: (response: { credential: string }) => void;
    cancel_on_tap_outside: boolean;
  }) => void;
  prompt: () => void;
  cancel: () => void;
}

declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleIdApi } };
  }
}

let scriptPromise: Promise<void> | null = null;

const loadScript = (): Promise<void> => {
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Google Identity Services failed to load"));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
};

/** この端末で X・LINE だけを使っている人か。Google で入ると別のアカウントができてしまう */
const usesOtherProviderOnly = () => {
  const accounts = loadRememberedAccounts();
  return (
    accounts.length > 0 && accounts.every((a) => a.provider !== "google.com")
  );
};

/**
 * ログイン前の画面の右上に、ブラウザの Google アカウントを並べる（Google One Tap）。
 * 出すかどうかは最終的に Google が決め、閉じた人にはしばらく出ない。
 */
export default function GoogleOneTap() {
  const { fbUser, isLoading } = useUser();
  // メールのリンクでログインしている途中には重ねない
  const isEmailLink = useRouter().pathname === "/auth/email-link";
  const enabled = !isLoading && !fbUser && !isEmailLink;

  useEffect(() => {
    if (!enabled || isNativeApp() || usesOtherProviderOnly()) return;
    let cancelled = false;
    loadScript()
      .then(() => {
        const id = window.google?.accounts?.id;
        if (cancelled || !id) return;
        id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: ({ credential }) => {
            authActions.signInWithGoogleIdToken(credential).catch(() => {});
          },
          cancel_on_tap_outside: false,
        });
        id.prompt();
      })
      .catch(() => {
        // 広告ブロック等で読み込めなくても、ログインボタンは使える
      });
    return () => {
      cancelled = true;
      window.google?.accounts?.id?.cancel();
    };
  }, [enabled]);

  return null;
}
