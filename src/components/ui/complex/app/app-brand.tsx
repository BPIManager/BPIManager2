import { PETAL_LOGO_GRID, PETAL_LOGO_PIXELS } from "@/lib/v34/petalLogo";
import { TRI_BAR_LOGO_GRID, TRI_BAR_LOGO_PIXELS } from "@/lib/v20/triBarLogo";

export interface AppBrandProps {
  label: string;
  themeId: string;
}

export default function AppBrand({ label, themeId }: AppBrandProps) {
  const artwork =
    themeId === "dark-v34"
      ? { grid: PETAL_LOGO_GRID, pixels: PETAL_LOGO_PIXELS }
      : themeId === "light-v20"
        ? { grid: TRI_BAR_LOGO_GRID, pixels: TRI_BAR_LOGO_PIXELS }
        : null;

  return (
    <span className="inline-flex items-center gap-2 text-sm font-bold text-bpim-text">
      {artwork ? (
        <svg aria-hidden viewBox={`0 0 ${artwork.grid} ${artwork.grid}`} shapeRendering="crispEdges" className="size-8">
          {artwork.pixels.map(({ x, y, color }) => (
            <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={color} />
          ))}
        </svg>
      ) : (
        <svg aria-hidden viewBox="0 0 32 32" className="size-8 fill-bpim-primary">
          {[24, 17, 11, 4].map((height, index) => (
            <rect key={height} x={2 + index * 8} y={28 - height} width={4} height={height} rx={0.75} opacity={index === 1 ? 0.9 : 0.35} />
          ))}
        </svg>
      )}
      {label}
    </span>
  );
}
