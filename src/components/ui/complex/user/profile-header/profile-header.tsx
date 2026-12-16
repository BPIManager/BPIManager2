import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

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
  className?: string;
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
  className,
}: ProfileHeaderProps) {
  return (
    <header
      className={cn("border-b border-bpim-border bg-bpim-surface", className)}
    >
      <div className="mx-auto flex w-full max-w-480 gap-4 px-3 py-5 md:px-8 md:py-6 lg:px-16">
        <div className="h-16 w-16 shrink-0 md:h-20 md:w-20">{avatar}</div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-xl font-black text-bpim-text md:text-2xl">
                  {name}
                </h1>
                {badges}
              </div>
              {links && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                  {links}
                </div>
              )}
            </div>
            {actions && (
              <div className="flex shrink-0 items-center gap-2">{actions}</div>
            )}
          </div>
          {bio && (
            <p className="whitespace-pre-wrap text-sm text-bpim-text">{bio}</p>
          )}
          {follows}
        </div>
      </div>
    </header>
  );
}
