import { describe, expect, it } from "vitest";
import { periodKey, periodLabel, pushDay } from "./activity";

describe("Melbourne activity calendar", () => {
  it("maps UTC pushes to local dates across summer and winter", () => {
    expect(pushDay("2026-12-19T13:20:00Z")).toBe("2026-12-20");
    expect(pushDay("2026-06-19T13:20:00Z")).toBe("2026-06-19");
    expect(pushDay("bad")).toBe("Unknown");
  });

  it("uses Monday weeks across year and daylight saving boundaries", () => {
    expect(periodKey("2027-01-03", "week")).toBe("2026-12-28");
    expect(periodKey("2027-01-04", "week")).toBe("2027-01-04");
    expect(periodKey("2026-10-04", "week")).toBe("2026-09-28");
    expect(periodKey("2026-04-05", "week")).toBe("2026-03-30");
  });

  it("accepts earlier cache dates and excludes missing dates", () => {
    expect(periodKey("19 Oct 2026", "month")).toBe("2026-10");
    expect(periodKey("19 Oct 2026", "day")).toBe("2026-10-19");
    expect(periodKey("Unknown", "day")).toBe("");
    expect(periodKey("2026-02-30", "day")).toBe("");
    expect(periodLabel("2026-12-14", "week")).toContain("14 Dec 2026");
  });
});
