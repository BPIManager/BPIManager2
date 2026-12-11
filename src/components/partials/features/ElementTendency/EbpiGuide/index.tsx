import type { ReactNode } from "react";
import { CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AverageComparison, ShareChart } from "./example";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2 text-sm leading-relaxed text-bpim-muted">
      <h3 className="font-bold text-bpim-text">{title}</h3>
      {children}
    </section>
  );
}

/** eBPI の説明を開くボタン */
function EbpiGuide() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-9 shrink-0 border-bpim-border font-bold">
          <CircleHelp className="h-4 w-4" aria-hidden="true" />
          eBPIとは？
        </Button>
      </DialogTrigger>
      <DialogContent placement="bottom-sheet" className="md:max-w-lg">
        <div className="flex flex-col gap-6 p-4">
          <DialogHeader className="pr-8">
            <DialogTitle className="font-bold">eBPIとは？</DialogTitle>
            <DialogDescription className="leading-relaxed text-bpim-text">
              皿・階段・トリルなど、譜面の要素（element）ごとの実力を表すBPIです。総合BPIはどの曲も同じ重みで数えますが、eBPIは、その要素が譜面に占める割合に応じて曲の重みを変えます。
            </DialogDescription>
          </DialogHeader>
          <Section title="1. 要素の割合から、曲の重みを決める">
            <p>皿のeBPIの例です。譜面の難しさのうち、皿が占める割合が大きい曲ほど重くなり、小さい曲は対象から外れます。</p>
            <ShareChart />
            <p>割合が同じなら、皿そのものが難しい譜面ほど重くなります。</p>
          </Section>
          <Section title="2. 重みを付けて平均する">
            <p>同じスコアでも、eBPIには皿の多い譜面のBPIが強く表れます。この例では、皿が中心の譜面AのBPIが低いため、皿のeBPIは総合BPIより低くなります。</p>
            <AverageComparison />
            <p className="text-xs">例は単純な平均で計算しています。実際の総合BPIとeBPIは、高いBPIほど結果に強く影響する計算です。</p>
          </Section>
          <Section title="未プレーの曲">
            <p>ほかの☆12の曲のスコアから予測したBPIで補います。</p>
          </Section>
          <Section title="得意・苦手との関係">
            <p>得意・苦手は、その要素のプレー済みの曲のBPIをeBPIと同じ重みで平均し、☆12全体の平均と比べて決めます。</p>
          </Section>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default EbpiGuide;
