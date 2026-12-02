import { describe, expect, it } from "vitest";
import { addDays, bucketFor, computeDueDate, daysBetween, relativeDay } from "./dates";

const today = new Date(2026, 11, 2); // Dec 2, 2026

describe("computeDueDate", () => {
  const dates = { effectiveDate: new Date(2026, 10, 25), closingDate: new Date(2026, 11, 30) };

  it("counts forward from the effective date", () => {
    expect(computeDueDate({ anchor: "EFFECTIVE", offsetDays: 10 }, dates)).toEqual(new Date(2026, 11, 5));
  });

  it("counts back from closing", () => {
    expect(computeDueDate({ anchor: "CLOSING", offsetDays: -7 }, dates)).toEqual(new Date(2026, 11, 23));
  });

  it("returns null without an anchor date or offset", () => {
    expect(computeDueDate({ anchor: "CLOSING", offsetDays: -1 }, { effectiveDate: null, closingDate: null })).toBeNull();
    expect(computeDueDate({ anchor: "NONE", offsetDays: null }, dates)).toBeNull();
  });
});

describe("buckets for the home page", () => {
  it("sorts into overdue, today, this week and later", () => {
    expect(bucketFor(addDays(today, -1), today)).toBe("overdue");
    expect(bucketFor(today, today)).toBe("today");
    expect(bucketFor(addDays(today, 7), today)).toBe("week");
    expect(bucketFor(addDays(today, 8), today)).toBe("later");
    expect(bucketFor(null, today)).toBe("none");
  });
});

describe("relative labels", () => {
  it("reads like a person would say it", () => {
    expect(relativeDay(today, today)).toBe("Today");
    expect(relativeDay(addDays(today, 1), today)).toBe("Tomorrow");
    expect(relativeDay(addDays(today, -3), today)).toBe("3 days ago");
    expect(daysBetween(today, addDays(today, 5))).toBe(5);
  });
});
