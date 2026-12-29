export interface GesturePoint {
  x: number;
  y: number;
}

export type HorizontalSwipeDirection = "left" | "right";

export function getHorizontalSwipeDirection(
  start: GesturePoint,
  end: GesturePoint,
  minimumDistance = 48
): HorizontalSwipeDirection | null {
  const deltaX = end.x - start.x;
  const deltaY = end.y - start.y;

  if (Math.abs(deltaX) < minimumDistance || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) {
    return null;
  }

  return deltaX < 0 ? "left" : "right";
}
