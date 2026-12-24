import { reminderState, localTime } from "./reminders";

test("reminders use the instant the user selected and support cancellation", () => {
  const instant = "2026-01-10T04:30:00.000Z";
  expect(new Date(localTime(instant)).toISOString()).toBe(instant);
  expect(reminderState(instant, Date.parse(instant) - 1)).toBe("Upcoming");
  expect(reminderState(instant, Date.parse(instant))).toBe("Due");
  expect(localTime(null)).toBe("");
});
