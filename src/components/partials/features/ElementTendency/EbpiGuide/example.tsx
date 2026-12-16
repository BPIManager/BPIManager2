import type { ReactNode } from "react";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

/** 説明用の譜面。share は難しさのうち皿が占める割合、weight は eBPI での重み（0 は対象外） */
const CHARTS = [
  { name: "A", share: 80, bpi: 20, weight: 2, className: "bg-bpim-primary/60" },
  { name: "B", share: 40, bpi: 50, weight: 1, className: "bg-bpim-primary/30" },
  { name: "C", share: 10, bpi: 80, weight: 0, className: "bg-bpim-muted/30" },
];

type Chart = (typeof CHARTS)[number];

const ROW =
  "grid grid-cols-[4rem_minmax(0,1fr)_3rem_3.5rem] items-center gap-2";

/** 譜面ごとの、皿が占める割合と、それで決まる重み */
export function ShareChart() {
  return (
    <Flex
      direction="col"
      gap={2}
      rounded="lg"
      bg="bpim-surface-2"
      p={3}
      fontSize="xs"
    >
      <Box color="bpim-muted" className={ROW}>
        <span>譜面</span>
        <span>皿の割合</span>
        <Text textAlign="right">BPI</Text>
        <Text textAlign="right">重み</Text>
      </Box>
      {CHARTS.map(({ name, share, bpi, weight }) => (
        <div key={name} className={ROW}>
          <Text fontWeight="bold" color="bpim-text">
            譜面{name}
          </Text>
          <Flex as="span" align="center" gap={2}>
            <Text
              h={3}
              flex={1}
              overflow="hidden"
              rounded="sm"
              bg="bpim-overlay"
            >
              <Text
                display="block"
                h="full"
                bg="bpim-primary"
                style={{ width: `${share}%` }}
              />
            </Text>
            <Text w={8} textAlign="right" fontFamily="mono" color="bpim-text">
              {share}%
            </Text>
          </Flex>
          <Text textAlign="right" fontFamily="mono" color="bpim-text">
            {bpi}
          </Text>
          <Text
            textAlign="right"
            fontFamily={weight > 0 ? "mono" : undefined}
            fontWeight={weight > 0 ? "bold" : undefined}
            color={weight > 0 ? "bpim-primary" : "bpim-muted"}
          >
            {weight > 0 ? `×${weight}` : "対象外"}
          </Text>
        </div>
      ))}
    </Flex>
  );
}

function AverageBar({
  label,
  note,
  weightOf,
}: {
  label: string;
  note: ReactNode;
  weightOf: (chart: Chart) => number;
}) {
  const used = CHARTS.filter((c) => weightOf(c) > 0);
  const sum = used.reduce((acc, c) => acc + weightOf(c), 0);
  const average = used.reduce((acc, c) => acc + weightOf(c) * c.bpi, 0) / sum;
  return (
    <Flex direction="col" gap={1.5}>
      <Flex align="end" justify="between" gap={2}>
        <Flex as="span" direction="col">
          <Text fontSize="sm" fontWeight="bold" color="bpim-text">
            {label}
          </Text>
          <Text fontSize="xs" color="bpim-muted">
            {note}
          </Text>
        </Flex>
        <Text
          fontFamily="mono"
          fontSize="xl"
          fontWeight="bold"
          color="bpim-text"
        >
          {average.toFixed(0)}
        </Text>
      </Flex>
      <Flex gap={0.5} overflow="hidden" rounded="md">
        {used.map((c) => (
          <Flex
            as="span"
            key={c.name}
            minW={0}
            direction="col"
            align="center"
            py={1.5}
            fontSize="xs"
            color="bpim-text"
            className={c.className}
            style={{ flexGrow: weightOf(c), flexBasis: 0 }}
          >
            <Text fontWeight="bold">譜面{c.name}</Text>
            <Text fontFamily="mono">
              {Math.round((weightOf(c) / sum) * 100)}%
            </Text>
          </Flex>
        ))}
      </Flex>
    </Flex>
  );
}

/** 同じスコアでも、曲の数え方で総合 BPI と eBPI が変わることを見せる */
export function AverageComparison() {
  return (
    <Flex direction="col" gap={4} rounded="lg" bg="bpim-surface-2" p={3}>
      <AverageBar
        label="総合BPI"
        note="どの譜面も同じ重み"
        weightOf={() => 1}
      />
      <AverageBar
        label="皿のeBPI"
        note="皿の割合が大きい譜面ほど重い"
        weightOf={(c) => c.weight}
      />
    </Flex>
  );
}
