export function localTime(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function reminderState(value: string, now: number) {
  return Date.parse(value) <= now ? "Due" : "Upcoming";
}
