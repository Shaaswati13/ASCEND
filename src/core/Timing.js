// Seconds in launcher order. Use the same allowances in the tiles and run clock.
export const shipSeconds = [120, 150, 90, 40];
export const formatTime = (seconds) =>
  [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
