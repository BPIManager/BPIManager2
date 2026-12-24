import type { ReactNode } from "react";
import CardFigure, {
  type CardFigureProps,
} from "@/components/ui/complex/data/card-figure/card-figure";
import CardHeader, {
  type CardHeaderProps,
} from "@/components/ui/complex/layout/card-header/card-header";

export interface CardLeadProps extends Omit<CardHeaderProps, "className"> {
  /** カードの結論になる数字 */
  figure?: CardFigureProps;
  /** 数字の下に置くゲージ等 */
  children?: ReactNode;
}

/**
 * カードの先頭のまとまり。見出し・操作の下に、カードの種類の色（DashCard の hue）で大きな数字を出す。
 * 操作の選択中は地に近い色にして、数字とグラフより目立たせない
 */
export default function CardLead({
  figure,
  children,
  actions,
  ...header
}: CardLeadProps) {
  return (
    <div className="flex flex-col gap-3">
      {/* 操作の有無で高さを変えず、隣のカードと数字の位置を揃える */}
      <div className="flex min-h-8.5 flex-col justify-center">
        <CardHeader
          {...header}
          inline
          actions={
            actions && <div className="contents quiet-controls">{actions}</div>
          }
        />
      </div>
      {figure && <CardFigure tone="primary" {...figure} />}
      {children}
    </div>
  );
}
