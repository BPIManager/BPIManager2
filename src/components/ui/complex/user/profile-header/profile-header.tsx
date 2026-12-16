import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { HeaderBackground } from "@/types/users/headerBackground";
import { resolveHeaderBackground } from "@/utils/profile/headerBackground";

export interface ProfileHeaderProps {
  /** 64〜80px 角に収まるアバター */
  avatar: ReactNode;
  name: string;
  /** 名前の右に並べる札（ロール・非公開など） */
  badges?: ReactNode;
  /** IIDX ID・X など外部へのリンク */
  links?: ReactNode;
  bio?: string | null;
  /** フォロー・フォロワー数 */
  follows?: ReactNode;
  /** 右に置く操作（フォロー・編集） */
  actions?: ReactNode;
  /** ユーザーが選んだ帯の背景。無ければテーマの面の色 */
  background?: HeaderBackground | null;
  className?: string;
}

// 文字色のトークンを差し替え、渡された links・follows の中の文字も背景に合わせる
const INK = {
  light:
    "[--bpim-text:0_0%_100%] [--bpim-text-muted:0_0%_100%_/_0.82] [--bpim-primary:0_0%_100%]",
  dark: "[--bpim-text:0_0%_7%] [--bpim-text-muted:0_0%_7%_/_0.72] [--bpim-primary:0_0%_7%]",
} as const;

/** 背景に合わせた文字色のクラス。写真の上では影も付ける */
export const headerInkClass = (
  resolved: ReturnType<typeof resolveHeaderBackground> | null,
) =>
  resolved
    ? cn(
        INK[resolved.ink],
        resolved.image && "[text-shadow:0_1px_2px_rgb(0_0_0/0.6)]",
      )
    : undefined;

/** 帯の背景の色・画像を敷く。親は relative isolate overflow-hidden にする */
export function HeaderBackdrop({
  resolved,
}: {
  resolved: ReturnType<typeof resolveHeaderBackground> | null;
}) {
  if (!resolved)
    return (
      <div aria-hidden className="absolute inset-0 -z-10 bg-bpim-surface" />
    );
  if (!resolved.image) {
    return (
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{ background: resolved.background }}
      />
    );
  }
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- アップロードした画像を帯いっぱいに敷くため */}
      <img
        src={resolved.image}
        alt=""
        aria-hidden
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />
      {/* 明るい写真でも白い文字が読めるよう、文字の多い左下ほど濃く暗くする */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-tr from-black/75 via-black/55 to-black/30"
      />
    </>
  );
}

/**
 * ユーザーページ最上部の、画面の端まで広がる帯。中身の幅と左右の余白は PageContainer と揃える
 */
export default function ProfileHeader({
  avatar,
  name,
  badges,
  links,
  bio,
  follows,
  actions,
  background,
  className,
}: ProfileHeaderProps) {
  const resolved = background ? resolveHeaderBackground(background) : null;
  const ink = headerInkClass(resolved);

  return (
    <header
      className={cn(
        "relative isolate overflow-hidden border-b border-bpim-border",
        className,
      )}
    >
      <HeaderBackdrop resolved={resolved} />
      {/* スマホでは操作を帯の下に横いっぱいで置き、名前の横を詰まらせない */}
      <div className="mx-auto grid w-full max-w-480 grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-4 px-3 py-5 md:grid-cols-[auto_minmax(0,1fr)_auto] md:px-8 md:py-6 lg:px-16">
        <div className="h-16 w-16 md:h-20 md:w-20">{avatar}</div>
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex min-w-0 flex-col gap-1">
            <div className={cn("flex flex-wrap items-center gap-2", ink)}>
              <h1 className="truncate text-xl font-black text-bpim-text md:text-2xl">
                {name}
              </h1>
              {badges}
            </div>
            {links && (
              <div
                className={cn(
                  "flex flex-wrap items-center gap-x-4 gap-y-2 text-xs max-md:gap-x-2",
                  ink,
                )}
              >
                {links}
              </div>
            )}
          </div>
          {bio && (
            <p
              className={cn("whitespace-pre-wrap text-sm text-bpim-text", ink)}
            >
              {bio}
            </p>
          )}
          {follows && <div className={ink}>{follows}</div>}
        </div>
        {actions && (
          <div
            className={cn(
              "col-span-2 flex items-center gap-2 *:first:flex-1 md:col-span-1 md:self-start md:*:first:flex-none",
              // 背景の色に関係なくボタンが沈まないよう、面の色の台に載せる
              resolved && "rounded-full bg-bpim-surface p-1 shadow-md",
            )}
          >
            {actions}
          </div>
        )}
      </div>
    </header>
  );
}
