export const parseSaleDate = (dateInput: string): Date => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    return new Date(`${dateInput}T12:00:00.000Z`);
  }
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error('Invalid date format');
  }
  return parsed;
};

export const getStartOfDayUTC = (date: Date): Date => {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 0, 0, 0, 0)
  );
};

export const getEndOfDayUTC = (date: Date): Date => {
  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
      23,
      59,
      59,
      999
    )
  );
};

export const resolveDateRange = (
  range?: string,
  startDate?: string,
  endDate?: string
): { start?: Date; end?: Date } => {
  const now = new Date();
  const todayStart = getStartOfDayUTC(now);
  const todayEnd = getEndOfDayUTC(now);

  switch (range) {
    case 'today':
      return { start: todayStart, end: todayEnd };
    case 'yesterday': {
      const y = new Date(todayStart);
      y.setUTCDate(y.getUTCDate() - 1);
      return { start: getStartOfDayUTC(y), end: getEndOfDayUTC(y) };
    }
    case '7d':
    case 'last7days':
    case 'weekly': {
      const s = new Date(todayStart);
      s.setUTCDate(s.getUTCDate() - 6);
      return { start: s, end: todayEnd };
    }
    case '30d':
    case 'last30days':
    case 'monthly': {
      const s = new Date(todayStart);
      s.setUTCDate(s.getUTCDate() - 29);
      return { start: s, end: todayEnd };
    }
    case 'daily':
      return { start: todayStart, end: todayEnd };
    default: {
      const start = startDate
        ? getStartOfDayUTC(new Date(startDate))
        : undefined;
      const end = endDate ? getEndOfDayUTC(new Date(endDate)) : undefined;
      return { start, end };
    }
  }
};
