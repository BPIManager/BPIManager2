import type { ReactNode } from "react";
import { CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AverageComparison, ShareChart } from "./example";
import { Stack } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack asChild gap="md">
      <section className="text-sm leading-relaxed text-bpim-muted">
        <Text variant="inherit" as="h3" weight="bold" color="text">
          {title}
        </Text>
        {children}
      </section>
    </Stack>
  );
}

/** eBPI の説明を開くボタン */
function EbpiGuide() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          borderColor="default"
          noShrink
          size="lg"
          weight="bold"
        >
          <CircleHelp className="h-4 w-4" aria-hidden="true" />
          eBPIとは？
        </Button>
      </DialogTrigger>
      <DialogContent placement="bottom-sheet" className="md:max-w-lg">
        <Stack gap="3xl" padding="xl">
          <DialogHeader className="pr-8">
            <DialogTitle className="font-bold">eBPIとは？</DialogTitle>
            <DialogDescription className="leading-relaxed text-bpim-text">
              皿・階段・トリルなど、譜面の要素（element）ごとの実力を表すBPIです。総合BPIはどの曲も同じ重みで数えますが、eBPIは、その要素が譜面に占める割合に応じて曲の重みを変えます。
            </DialogDescription>
          </DialogHeader>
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
            <Text variant="inherit" as="p" size="xs">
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
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

export default EbpiGuide;
