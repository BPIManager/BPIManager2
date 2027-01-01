import {
  signInWithRedirect,
  signOut,
  OAuthProvider,
  GoogleAuthProvider,
  TwitterAuthProvider,
  User,
  linkWithCredential,
  linkWithPopup,
  signInWithCredential,
  signInWithPopup,
  UserCredential,
} from "firebase/auth";
import { requestAppGoogleIdToken } from "@/utils/common/nativeApp";
import { auth } from ".";

/**
 * Google Authentication Provider instance.
 */
const googleProvider = new GoogleAuthProvider();

/**
 * Twitter (X) Authentication Provider instance.
 */
const twitterProvider = new TwitterAuthProvider();

/**
 * LINE Authentication Provider instance using OpenID Connect.
 */
const lineProvider = new OAuthProvider("oidc.line");

/**
 * Firebase Authentication の操作をまとめたユーティリティ。Google/X はポップアップ、LINE はリダイレクトでサインインする。
 */
export const authActions = {
  /**
   * Google でサインインする。アプリの中では端末のアカウントから選び、使えなければポップアップを開く。
   *
   * @returns サインイン完了時に解決する Promise
   */
  signInWithGoogle: async (loginHint?: string): Promise<UserCredential> => {
    const idToken = await requestAppGoogleIdToken();
    if (idToken) return authActions.signInWithGoogleIdToken(idToken);
    googleProvider.setCustomParameters(
      loginHint ? { login_hint: loginHint } : {},
    );
    return signInWithPopup(auth, googleProvider);
  },

  /** Google が発行した ID トークンでサインインする */
  signInWithGoogleIdToken: (idToken: string): Promise<UserCredential> =>
    signInWithCredential(auth, GoogleAuthProvider.credential(idToken)),

  /**
   * ログイン中のユーザーに Google を連携する。アカウントの選び方は signInWithGoogle と同じ。
   */
  linkGoogle: async (user: User): Promise<UserCredential> => {
    const idToken = await requestAppGoogleIdToken();
    return idToken
      ? linkWithCredential(user, GoogleAuthProvider.credential(idToken))
      : linkWithPopup(user, new GoogleAuthProvider());
  },

  /**
   * X (旧 Twitter) のポップアップ方式でサインインする。
   *
   * @returns サインイン完了時に解決する Promise
   */
  signInWithTwitter: (): Promise<UserCredential> =>
    signInWithPopup(auth, twitterProvider),

  /**
   * Initiates the LINE sign-in flow via a page redirect using OIDC.
   * * @returns A promise that resolves when the redirect is initiated.
   */
  signInWithLINE: (loginHint?: string): Promise<void> => {
    lineProvider.setCustomParameters(
      loginHint ? { login_hint: loginHint } : {},
    );
    return signInWithRedirect(auth, lineProvider);
  },

  /**
   * 現在のユーザーを Firebase からサインアウトする。
   *
   * @returns サインアウト完了時に解決する Promise
   */
  logout: async (): Promise<void> => {
    return signOut(auth);
  },

  /**
   * Retrieves the currently authenticated Firebase user.
   * * @returns The {@link User} object if authenticated, otherwise `null`.
   */
  getCurrentUser: (): User | null => {
    return auth.currentUser;
  },

  /**
   * Returns if the user is authenticated.
   */
  isSignedIn: (): boolean => {
    return !!auth.currentUser;
  },

  /**
   * Retrieves the profile picture URL of the currently authenticated user.
   * * @returns The photo URL string, or an empty string if no user is found or no photo exists.
   */
  getUserIcon: (): string => {
    return auth.currentUser?.photoURL || "";
  },
};
