import type { ReactNode, Ref } from "react";
import { List, type ListImperativeAPI, type RowComponentProps } from "react-window";

interface Rows<T> {
  items: readonly T[];
  renderItem: (item: T) => ReactNode;
}

function VirtualRow<T>({ index, style, ariaAttributes, items, renderItem }: RowComponentProps<Rows<T>>) {
  return <div {...ariaAttributes} style={style}>{renderItem(items[index])}</div>;
}

export default function VirtualList<T>({ items, renderItem, rowHeight, listRef }: Rows<T> & {
  rowHeight: number;
  listRef?: Ref<ListImperativeAPI>;
}) {
  return (
    <List
      listRef={listRef}
      rowComponent={VirtualRow<T>}
      rowCount={items.length}
      rowHeight={rowHeight}
      rowProps={{ items, renderItem }}
      defaultHeight={500}
      overscanCount={5}
      className="custom-scrollbar overscroll-contain"
      style={{ height: "100%" }}
    />
  );
}
