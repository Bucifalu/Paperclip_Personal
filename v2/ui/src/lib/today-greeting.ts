export interface TodayGreeting {
  headline: string;
}

function greetingForHour(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function formatTodayGreeting(date: Date, name?: string | null): TodayGreeting {
  const base = greetingForHour(date.getHours());
  const safeName = name?.trim();

  return {
    headline: safeName ? `${base}, ${safeName}` : base,
  };
}
