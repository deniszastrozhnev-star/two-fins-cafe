import { startOfDay, endOfDay, startOfWeek, startOfMonth } from "date-fns";

export type PeriodKey = "today" | "week" | "month" | "custom";

export type ResolvedPeriod = {
  key: PeriodKey;
  from: Date;
  to: Date;
};

export function resolvePeriod(searchParams: {
  period?: string;
  from?: string;
  to?: string;
}): ResolvedPeriod {
  const now = new Date();

  if (searchParams.period === "custom" && searchParams.from && searchParams.to) {
    const from = new Date(searchParams.from);
    const to = new Date(searchParams.to);
    if (!Number.isNaN(from.getTime()) && !Number.isNaN(to.getTime())) {
      return { key: "custom", from: startOfDay(from), to: endOfDay(to) };
    }
  }

  if (searchParams.period === "week") {
    return { key: "week", from: startOfWeek(now, { weekStartsOn: 1 }), to: endOfDay(now) };
  }

  if (searchParams.period === "month") {
    return { key: "month", from: startOfMonth(now), to: endOfDay(now) };
  }

  return { key: "today", from: startOfDay(now), to: endOfDay(now) };
}
