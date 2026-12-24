interface PendingFollowRequestBase {
  createdAt: string;
  requesterId: string;
  requesterName: string;
  requesterImage: string | null;
}

/** 自分宛の承認待ち。招待URL経由の request と、承認記録を持たない legacy がある */
export type PendingFollowRequest =
  | (PendingFollowRequestBase & { kind: "request"; id: number })
  | (PendingFollowRequestBase & { kind: "legacy" });
