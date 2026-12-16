import type { ReactNode } from "react";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import ElementPreview from "@/components/ui/complex/iidx/element-preview/element-preview";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import Box from "@/components/ui/complex/layout/box/box";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Accordion type="multiple" framed>
      {items.map(({ key, count, content }) => (
        <AccordionItem key={key} value={key}>
          <AccordionTrigger padded>
            {key !== "other" && (
              <Box asChild h={12}>
                <ElementPreview element={key} />
              </Box>
            )}
            <Text textStyle="heading" tone="default">
              {key === "other" ? "そのほか" : ELEMENT_LABELS[key]}
            </Text>
            <Text textStyle="body" tone="muted">
              {count}曲
            </Text>
          </AccordionTrigger>
          <AccordionContent plain padded>
            {content}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export default ElementAccordion;
