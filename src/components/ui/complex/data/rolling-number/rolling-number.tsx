import { cn } from "@/lib/utils";
import { playWhenVisible } from "@/lib/motion";

const DIGITS = "0123456789";

export interface RollingNumberProps {
  /** 表示する文字列（`38.42`・`1234` 等）。数字だけが回り、記号はそのまま出る */
  value: string;
  className?: string;
}

/**
 * 値が変わると桁ごとに回る数値。画面に入ったときに 0 から回る。
 * 動きを減らす設定では、すぐに新しい値になる。
 */
export default function RollingNumber({
  value,
  className,
}: RollingNumberProps) {
  const chars = [...value];
  return (
    <span className={cn("inline-flex tabular-nums", className)}>
      <span className="sr-only">{value}</span>
      {chars.map((char, i) => {
        const digit = DIGITS.indexOf(char);
        // 右から数えた位を key にして、桁数が変わっても同じ位が回り続けるようにする
        const key = chars.length - i;
        if (digit < 0)
          return (
            <span key={key} aria-hidden>
              {char}
            </span>
          );
        return (
          <span
            key={key}
            aria-hidden
            className="relative inline-block overflow-hidden"
          >
            <span className="invisible">{char}</span>
            <span
              ref={playWhenVisible}
              data-capture-no-anim="keep"
              className="absolute inset-x-0 top-0 flex animate-[bpimRollIn_0.65s_var(--ease-spring)_backwards] flex-col items-center transition-transform duration-650 ease-spring motion-reduce:animate-none motion-reduce:transition-none"
              style={{
                transform: `translateY(-${digit * 10}%)`,
                animationDelay: `${i * 45}ms`,
                transitionDelay: `${i * 45}ms`,
              }}
            >
              {[...DIGITS].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
