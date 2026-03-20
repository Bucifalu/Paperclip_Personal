import { Inbox as InboxIcon } from "lucide-react";
import { EmptyState } from "../EmptyState";
import { PageSkeleton } from "../PageSkeleton";
import { InboxFeedItem } from "./InboxFeedItem";
import type { MixedInboxItem } from "@/lib/inbox";

interface InboxFeedProps {
  items: MixedInboxItem[];
  isLoading?: boolean;
  selectedItemId?: string | null;
  emptyMessage: string;
  onSelectItem: (item: MixedInboxItem) => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onRetry: (runId: string, agentId: string) => void;
  onDismiss: (key: string) => void;
  onOpenRun: (agentId: string, runId: string) => void;
}

export function InboxFeed({
  items,
  isLoading,
  selectedItemId,
  emptyMessage,
  onSelectItem,
  onApprove,
  onReject,
  onRetry,
  onDismiss,
  onOpenRun,
}: InboxFeedProps) {
  if (isLoading && items.length === 0) {
    return (
      <div className="p-6">
        <PageSkeleton variant="inbox" />
      </div>
    );
  }

  if (!isLoading && items.length === 0) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <EmptyState icon={InboxIcon} message={emptyMessage} />
      </div>
    );
  }

  return (
    <div className="space-y-3 p-4 md:p-5">
      {items.map((item) => (
        <InboxFeedItem
          key={item.id}
          item={item}
          selected={selectedItemId === item.id}
          onClick={() => onSelectItem(item)}
          onApprove={
            item.approvalId || item.joinRequestId
              ? () => onApprove(item.approvalId ?? item.joinRequestId!)
              : undefined
          }
          onReject={
            item.approvalId || item.joinRequestId
              ? () => onReject(item.approvalId ?? item.joinRequestId!)
              : undefined
          }
          onRetry={
            item.runId && item.agentId
              ? () => onRetry(item.runId!, item.agentId!)
              : undefined
          }
          onDismiss={
            item.alertKey
              ? () => onDismiss(item.alertKey!)
              : item.runId
                ? () => onDismiss(`run:${item.runId}`)
                : undefined
          }
          onOpenRun={
            item.runId && item.agentId
              ? () => onOpenRun(item.agentId!, item.runId!)
              : undefined
          }
        />
      ))}
    </div>
  );
}
