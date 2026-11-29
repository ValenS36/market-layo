import { describe, it, expect } from "vitest";
import { buildChatRoomKey, assertChatParticipant, validateStartChat } from "@/lib/services/chat";

describe("Chat Room Keying & Participant Privacy", () => {
  it("generates deterministic collision-free roomKey for PRODUCT and DICARI chats", () => {
    expect(
      buildChatRoomKey({ kind: "PRODUCT", productId: "p1", buyerId: "b1", sellerId: "s1" })
    ).toBe("product:p1:b1:s1");
    expect(
      buildChatRoomKey({ kind: "DICARI", timelinePostId: "t1", buyerId: "b1", sellerId: "u2" })
    ).toBe("dicari:t1:b1:u2");
  });

  it("blocks self-chat and restricts room reads/writes to its two participants", () => {
    expect(() => validateStartChat({ currentUserId: "u1", targetOwnerId: "u1" })).toThrow();
    expect(() =>
      assertChatParticipant({ buyerId: "b1", sellerId: "s1" }, "outsider")
    ).toThrow();
    expect(() =>
      assertChatParticipant({ buyerId: "b1", sellerId: "s1" }, "b1")
    ).not.toThrow();
  });
});
