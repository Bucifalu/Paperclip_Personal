// @vitest-environment node

import { describe, expect, it } from "vitest";
import { formatTodayGreeting } from "./today-greeting";

describe("today greeting", () => {
  it("uses good morning before noon", () => {
    expect(formatTodayGreeting(new Date("2026-03-13T09:15:00")).headline).toBe("Good morning");
  });

  it("uses good afternoon from noon until evening", () => {
    expect(formatTodayGreeting(new Date("2026-03-13T15:30:00")).headline).toBe("Good afternoon");
  });

  it("uses good evening at night", () => {
    expect(formatTodayGreeting(new Date("2026-03-13T20:45:00")).headline).toBe("Good evening");
  });

  it("appends the viewer name when available", () => {
    expect(formatTodayGreeting(new Date("2026-03-13T09:15:00"), "Julian").headline).toBe(
      "Good morning, Julian",
    );
  });
});
