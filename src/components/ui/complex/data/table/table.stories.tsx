import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const meta = {
  title: "Value/Table",
  component: Table,
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

const ROWS = [
  { title: "冥", a1: 3800, you: 3712 },
  { title: "卑弥呼", a1: 3650, you: 3601 },
];

export const Default: Story = {
  render: () => (
    <Table>
      <TableHeader sticky>
        <TableRow>
          <TableHead sticky>曲名</TableHead>
          <TableHead sortable>A1</TableHead>
          <TableHead mine>自分</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ROWS.map((r) => (
          <TableRow key={r.title}>
            <TableCell sticky>{r.title}</TableCell>
            <TableCell className="font-mono">{r.a1}</TableCell>
            <TableCell mine className="font-mono">
              {r.you}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};
export const Expandable: Story = {
  render: () => (
    <Table>
      <TableBody>
        <TableRow kind="expandable" aria-expanded>
          <TableCell>冥</TableCell>
          <TableCell className="font-mono">3712</TableCell>
        </TableRow>
        <TableRow kind="detail">
          <TableCell colSpan={2} className="p-3">
            開いた行の詳しい中身
          </TableCell>
        </TableRow>
        <TableRow kind="expandable">
          <TableCell>卑弥呼</TableCell>
          <TableCell className="font-mono">3601</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
};
