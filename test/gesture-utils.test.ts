import { describe, expect, it } from "vitest";
import { getHorizontalSwipeDirection } from "@/lib/gesture-utils";

describe("getHorizontalSwipeDirection", () => {
  it("recognizes clear left and right swipes", () => {
    expect(getHorizontalSwipeDirection({ x: 180, y: 120 }, { x: 100, y: 130 })).toBe("left");
    expect(getHorizontalSwipeDirection({ x: 100, y: 120 }, { x: 180, y: 130 })).toBe("right");
  });

  it("ignores short movements and vertical or diagonal scrolling", () => {
    expect(getHorizontalSwipeDirection({ x: 100, y: 100 }, { x: 140, y: 100 })).toBeNull();
    expect(getHorizontalSwipeDirection({ x: 100, y: 100 }, { x: 110, y: 180 })).toBeNull();
    expect(getHorizontalSwipeDirection({ x: 100, y: 100 }, { x: 180, y: 170 })).toBeNull();
  });
});
