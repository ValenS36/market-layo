import { describe, it, expect } from "vitest";
import { validateTimelineCreation, TimelineRuleError } from "@/lib/services/timeline";

describe("Linimasa Posting Rules (Kasus 1 Umum & Kasus 2 Penjual)", () => {
  it("allows general users (isSeller=false) to post DICARI and forbids DIJUAL with 403", () => {
    expect(() =>
      validateTimelineCreation({
        userId: "u1",
        isSeller: false,
        postType: "DICARI",
        hasExistingActiveDijualPost: false,
      })
    ).not.toThrow();

    expect(() =>
      validateTimelineCreation({
        userId: "u1",
        isSeller: false,
        postType: "DIJUAL",
        hasExistingActiveDijualPost: false,
      })
    ).toThrowError(TimelineRuleError);
  });

  it("enforces max 1 active DIJUAL post per owned TERSEDIA product for sellers", () => {
    expect(() =>
      validateTimelineCreation({
        userId: "s1",
        isSeller: true,
        postType: "DIJUAL",
        product: { id: "p1", userId: "s2", status: "TERSEDIA" },
        hasExistingActiveDijualPost: false,
      })
    ).toThrow();

    expect(() =>
      validateTimelineCreation({
        userId: "s1",
        isSeller: true,
        postType: "DIJUAL",
        product: { id: "p1", userId: "s1", status: "TERJUAL" },
        hasExistingActiveDijualPost: false,
      })
    ).toThrow();

    expect(() =>
      validateTimelineCreation({
        userId: "s1",
        isSeller: true,
        postType: "DIJUAL",
        product: { id: "p1", userId: "s1", status: "TERSEDIA" },
        hasExistingActiveDijualPost: true,
      })
    ).toThrow();

    expect(() =>
      validateTimelineCreation({
        userId: "s1",
        isSeller: true,
        postType: "DIJUAL",
        product: { id: "p1", userId: "s1", status: "TERSEDIA" },
        hasExistingActiveDijualPost: false,
      })
    ).not.toThrow();
  });
});
