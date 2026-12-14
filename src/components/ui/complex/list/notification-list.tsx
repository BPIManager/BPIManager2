import EmptyState, {
  type EmptyStateProps,
} from "@/components/ui/complex/status/empty-state";
import NotificationRow, {
  type NotificationRowProps,
} from "@/components/ui/complex/row/notification-row";
import { Stack } from "@/components/ui/complex/layout/layout";

export interface NotificationListProps {
  label: string;
  items: readonly (NotificationRowProps & { id: string })[];
  empty?: EmptyStateProps;
}

export default function NotificationList({
  label,
  items,
  empty,
}: NotificationListProps) {
  if (items.length === 0) return empty ? <EmptyState {...empty} /> : null;

  return (
    <Stack asChild gap="xs">
      <ul aria-label={label}>
        {items.map(({ id, ...item }) => (
          <li key={id} className="border-b border-bpim-border last:border-b-0">
            <NotificationRow {...item} />
          </li>
        ))}
      </ul>
    </Stack>
  );
}
