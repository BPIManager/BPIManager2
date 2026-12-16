import type { ReactNode } from "react";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import ElementPreview from "@/components/partials/common/Charts/ElementPreview";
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
    <Box
      asChild
      overflow="hidden"
      rounded="xl"
      border
      borderColor="bpim-border"
    >
      <Accordion type="multiple">
        {items.map(({ key, count, content }) => (
          <Box asChild key={key} borderColor="bpim-border">
            <AccordionItem value={key}>
              <Box
                asChild
                fx="element-preview-host"
                align="center"
                gap={3}
                rounded="none"
                px={4}
                py={3}
                transition="colors"
                _hover={{ bg: "bpim-overlay/60", noUnderline: true }}
              >
                <AccordionTrigger>
                  {key !== "other" && (
                    <Box asChild h={12}>
                      <ElementPreview element={key} />
                    </Box>
                  )}
                  <Text fontSize="sm" fontWeight="bold" color="bpim-text">
                    {key === "other" ? "そのほか" : ELEMENT_LABELS[key]}
                  </Text>
                  <Text fontSize="xs" color="bpim-muted">
                    {count}曲
                  </Text>
                </AccordionTrigger>
              </Box>
              <Box asChild px={4} pt={1} pb={4}>
                <AccordionContent plain>{content}</AccordionContent>
              </Box>
            </AccordionItem>
          </Box>
        ))}
      </Accordion>
    </Box>
  );
}

export default ElementAccordion;
