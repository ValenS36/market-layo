export class ChatRuleError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "ChatRuleError";
    this.status = status;
  }
}

export function buildChatRoomKey(
  params:
    | { kind: "PRODUCT"; productId: string; buyerId: string; sellerId: string }
    | { kind: "DICARI"; timelinePostId: string; buyerId: string; sellerId: string }
): string {
  if (params.kind === "PRODUCT") {
    return `product:${params.productId}:${params.buyerId}:${params.sellerId}`;
  }
  return `dicari:${params.timelinePostId}:${params.buyerId}:${params.sellerId}`;
}

export function validateStartChat(params: {
  currentUserId: string;
  targetOwnerId: string;
}): void {
  if (params.currentUserId === params.targetOwnerId) {
    throw new ChatRuleError("Tidak dapat membuka ruang chat dengan diri sendiri", 400);
  }
}

export function assertChatParticipant(
  room: { buyerId: string; sellerId: string },
  userId: string
): void {
  if (room.buyerId !== userId && room.sellerId !== userId) {
    throw new ChatRuleError("Anda bukan peserta ruang percakapan ini", 403);
  }
}
