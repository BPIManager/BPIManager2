import type { ReactNode } from "react";
import { CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { AverageComparison, ShareChart } from "./example";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Flex
      as="section"
      direction="col"
      gap={2}
      fontSize="sm"
      leading="relaxed"
      color="bpim-muted"
    >
      <Text as="h3" fontWeight="bold" color="bpim-text">
        {title}
      </Text>
      {children}
    </Flex>
  );
}

/** eBPI の説明を開くボタン */
function EbpiGuide() {
  return (
    <ResponsiveSheet
      size="lg"
      title="eBPIとは？"
      description="皿・階段・トリルなど、譜面の要素（element）ごとの実力を表すBPIです。総合BPIはどの曲も同じ重みで数えますが、eBPIは、その要素が譜面に占める割合に応じて曲の重みを変えます。"
      gap={6}
      trigger={
        <Box
          asChild
          h={9}
          shrink={0}
          borderColor="bpim-border"
          fontWeight="bold"
        >
          <Button variant="outline">
            <Box as={CircleHelp} h={4} w={4} aria-hidden="true" />
            eBPIとは？
          </Button>
        </Box>
      }
    >
      <Section title="1. 要素の割合から、曲の重みを決める">
        <p>
          皿のeBPIの例です。譜面の難しさのうち、皿が占める割合が大きい曲ほど重くなり、小さい曲は対象から外れます。
        </p>
        <ShareChart />
        <p>割合が同じなら、皿そのものが難しい譜面ほど重くなります。</p>
      </Section>
      <Section title="2. 重みを付けて平均する">
        <p>
          同じスコアでも、eBPIには皿の多い譜面のBPIが強く表れます。この例では、皿が中心の譜面AのBPIが低いため、皿のeBPIは総合BPIより低くなります。
        </p>
        <AverageComparison />
        <Text as="p" fontSize="xs">
          例は単純な平均で計算しています。実際の総合BPIとeBPIは、高いBPIほど結果に強く影響する計算です。
        </Text>
      </Section>
      <Section title="未プレーの曲">
        <p>ほかの☆12の曲のスコアから予測したBPIで補います。</p>
      </Section>
      <Section title="得意・苦手との関係">
        <p>
          得意・苦手は、その要素のプレー済みの曲のBPIをeBPIと同じ重みで平均し、☆12全体の平均と比べて決めます。
        </p>
      </Section>
    </ResponsiveSheet>
  );
}

export default EbpiGuide;
