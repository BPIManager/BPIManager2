import type { ReactNode } from "react";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import ElementPreview from "@/components/partials/common/Charts/ElementPreview";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export interface ElementAccordionItem {
  /** other は、どの要素にも入らないもの */
  key: ElementId | "other";
  count: number;
  /** 開いたときにだけ描画する */
  content: ReactNode;
}

/** 曲の一覧を要素ごとにたたんで並べる。はじめはすべて閉じておく */
function ElementAccordion({ items }: { items: ElementAccordionItem[] }) {
  return (
    <Accordion type="multiple" className="overflow-hidden rounded-xl border border-bpim-border">
      {items.map(({ key, count, content }) => (
        <AccordionItem key={key} value={key} className="border-bpim-border">
          <AccordionTrigger className="element-preview-host items-center gap-3 rounded-none px-4 py-3 transition-colors hover:bg-bpim-overlay/60 hover:no-underline">
            {key !== "other" && <ElementPreview element={key} className="h-12" />}
            <span className="text-sm font-bold text-bpim-text">{key === "other" ? "そのほか" : ELEMENT_LABELS[key]}</span>
            <span className="text-xs text-bpim-muted">{count}曲</span>
          </AccordionTrigger>
          <AccordionContent className="px-4 pt-1 pb-4 [&_a]:no-underline [&_p:not(:last-child)]:mb-0">{content}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export default ElementAccordion;
