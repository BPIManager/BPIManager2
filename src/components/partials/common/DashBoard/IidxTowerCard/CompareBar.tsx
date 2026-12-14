import { Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";
const fmt = (n: number) => n.toLocaleString("ja-JP");

function CompareBar({
  label,
  myValue,
  rivalValue,
  myName,
  rivalName,
  myColor,
  rivalColor,
}: {
  label: string;
  myValue: number;
  rivalValue: number;
  myName: string;
  rivalName: string;
  myColor: string;
  rivalColor: string;
}) {
  const total = myValue + rivalValue || 1;
  const myPct = Math.round((myValue / total) * 100);
  const rivalPct = 100 - myPct;

  return (
    <div>
      <Inline
        textSize="10px"
        textWeight="bold"
        foreground="muted"
        gap="none"
        align="center"
        justify="between"
        marginBottom="xs"
      >
        <span>{label}</span>
      </Inline>
      <Inline textSize="11px" gap="md" align="center">
        <Text
          width="16"
          variant="inherit"
          weight="bold"
          color="text"
          align="right"
          tabular
          truncate
        >
          {fmt(myValue)}
        </Text>
        <Inline
          overflow="hidden"
          height="2"
          background="surface-3"
          gap="none"
          align="stretch"
          grow
          radius="full"
        >
          <div
            className="transition-all duration-500"
            style={{ width: `${myPct}%`, backgroundColor: myColor }}
          />
          <div
            className="transition-all duration-500"
            style={{ width: `${rivalPct}%`, backgroundColor: rivalColor }}
          />
        </Inline>
        <Text
          width="16"
          variant="inherit"
          weight="bold"
          color="text"
          tabular
          truncate
        >
          {fmt(rivalValue)}
        </Text>
      </Inline>
      <Inline
        textSize="9px"
        gap="none"
        align="center"
        justify="between"
        marginTop="micro"
      >
        <span style={{ color: myColor }}>
          {myName} ({myPct}%)
        </span>
        <span style={{ color: rivalColor }}>
          ({rivalPct}%) {rivalName}
        </span>
      </Inline>
    </div>
  );
}

export default CompareBar;
