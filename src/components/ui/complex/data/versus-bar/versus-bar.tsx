import { playWhenVisible } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";

export interface VersusBarProps {
  win: number;
  draw: number;
  lose: number;
}

/** 勝敗の曲数を棒の上に書き、割合を細い 1 本の棒で見せる。勝ちはカードの種類の色で塗る */
export default function VersusBar({ win, draw, lose }: VersusBarProps) {
  const { t } = useTranslation();
  const items = [
    {
      count: win,
      unit: t("winLoss.win"),
      text: "text-bpim-primary",
      fill: "bg-bpim-primary",
    },
    {
      count: draw,
      unit: t("winLoss.draw"),
      text: "text-bpim-muted",
      fill: "bg-bpim-muted",
    },
    {
      count: lose,
      unit: t("winLoss.lose"),
      text: "text-bpim-text",
      fill: "bg-bpim-overlay",
    },
  ];
  const total = win + draw + lose || 1;
  return (
    <div className="flex w-full flex-col gap-1.5">
      <div className="grid grid-cols-3 leading-none">
        {items.map((item, i) => (
          <span
            key={item.unit}
            className={cn(
              "font-num text-sm font-bold",
              item.text,
              i === 1 && "text-center",
              i === 2 && "text-right",
            )}
          >
            {item.count}
            <span className="ml-0.5 text-2xs text-bpim-muted">{item.unit}</span>
          </span>
        ))}
      </div>
      <div
        aria-hidden
        ref={playWhenVisible}
        className="flex h-2 w-full animate-[bpimReveal_0.65s_ease-out_backwards] gap-0.5 overflow-hidden rounded-full motion-reduce:animate-none"
      >
        {items.map(
          (item) =>
            item.count > 0 && (
              <span
                key={item.unit}
                className={cn("h-full min-w-0.5", item.fill)}
                style={{ width: `${(item.count / total) * 100}%` }}
              />
            ),
        )}
      </div>
    </div>
  );
}
