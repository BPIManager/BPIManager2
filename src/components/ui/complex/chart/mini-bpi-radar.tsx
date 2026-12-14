import { BpiRadarPlot, type BpiRadarProps } from "./bpi-radar";

export default function MiniBpiRadar(props: Pick<BpiRadarProps, "data" | "rivalData">) {
  return (
    <div className="h-full w-full min-h-0 min-w-0" aria-hidden="true">
      <BpiRadarPlot {...props} compact />
    </div>
  );
}
