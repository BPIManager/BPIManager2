import EmptyState, { type EmptyStateProps } from "@/components/ui/complex/status/empty-state";
import NotificationRow, { type NotificationRowProps } from "@/components/ui/complex/row/notification-row";

export interface NotificationListProps {
  label: string;
  items: readonly (NotificationRowProps & { id: string })[];
  empty: EmptyStateProps;
}

export default function NotificationList({ label, items, empty }: NotificationListProps) {
  if (items.length === 0) return <EmptyState {...empty} />;

  return (
    <ul aria-label={label} className="flex flex-col gap-1">
      {items.map(({ id, ...item }) => (
        <li key={id} className="border-b border-bpim-border last:border-b-0">
          <NotificationRow {...item} />
        </li>
      ))}
    </ul>
  );
}
