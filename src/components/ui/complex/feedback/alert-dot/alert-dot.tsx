/** アイコンボタンの右上に重ねる、件数のない注意の印。親を relative にして置く。読み上げはボタン側の名前で伝える */
export default function AlertDot() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute top-0 right-0 size-2.5 rounded-full bg-[hsl(var(--bpim-alert))] ring-2 ring-bpim-bg"
    />
  );
}
