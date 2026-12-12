import { User as FirebaseUser } from "firebase/auth";
import type { TicketFocus, TicketItem, TicketRecommendResult, TicketSide } from "@/types/tickets";
import { authFetch } from "@/utils/common/fetch";
import { unwrapApiResponse } from "@/services/swr/fetchV2";

export async function searchTickets(
  url: string,
  fbUser: FirebaseUser,
  ticketIds: TicketItem[],
  side: TicketSide,
  focus: TicketFocus,
): Promise<TicketRecommendResult[]> {
  const res = await authFetch(url, "POST", fbUser, { ticketIds, side, focus });
  return unwrapApiResponse<TicketRecommendResult[]>(res);
}
