const LOCALE = 'en-US';
export const CLUB_TIME_ZONE = 'America/Chicago';

export function normalizeDate(date: Date): Date {
	return new Date(
		Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
	);
}

export function getToday(
	referenceDate = new Date(),
	timeZone = CLUB_TIME_ZONE,
): Date {
	const parts = new Intl.DateTimeFormat(LOCALE, {
		timeZone,
		year: 'numeric',
		month: 'numeric',
		day: 'numeric',
	}).formatToParts(referenceDate);

	const year = Number(parts.find((part) => part.type === 'year')?.value);

	const month = Number(parts.find((part) => part.type === 'month')?.value);

	const day = Number(parts.find((part) => part.type === 'day')?.value);

	return new Date(Date.UTC(year, month - 1, day));
}

export function formatDate(
	date: Date,
	options: Intl.DateTimeFormatOptions,
): string {
	return date.toLocaleDateString(LOCALE, {
		...options,
		timeZone: 'UTC',
	});
}

export function formatFullDate(date: Date): string {
	return formatDate(date, {
		weekday: 'long',
		month: 'long',
		day: 'numeric',
		year: 'numeric',
	});
}

export function formatMonthYear(date: Date): string {
	return formatDate(date, {
		month: 'long',
		year: 'numeric',
	});
}

export function formatShortMonth(date: Date): string {
	return formatDate(date, {
		month: 'short',
	});
}

export function formatShortWeekday(date: Date): string {
	return formatDate(date, {
		weekday: 'short',
	});
}
