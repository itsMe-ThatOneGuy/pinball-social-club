import type { CollectionEntry } from 'astro:content';

import { normalizeDate, getToday, formatMonthYear } from './date';

import { slugify } from './string';

export function normalizeCalendar(entries: CollectionEntry<'calendarItems'>[]) {
	return entries
		.flatMap((entry) => {
			const titleSlug = slugify(entry.data.title);

			return entry.data.eventDates.map((date) => {
				const normalizedDate = normalizeDate(date);

				const year = normalizedDate.getUTCFullYear();

				const month = normalizedDate.getUTCMonth() + 1;

				const day = normalizedDate.getUTCDate();

				return {
					id: `${year}-${month}-${day}-${titleSlug}`,
					sourceId: entry.id,
					title: entry.data.title,
					date: normalizedDate,
					doorTime: entry.data.doorTime,
					startTime: entry.data.startTime,
					entryFee: entry.data.entryFee,
					prize: entry.data.prize,
					thumbnail: entry.data.thumbnail,
					descriptionHtml: entry.rendered?.html ?? '',
				};
			});
		})
		.sort((a, b) => a.date.getTime() - b.date.getTime());
}

type CalendarEvent = ReturnType<typeof normalizeCalendar>[number];

export function filterUpcomingEvents(
	entries: CalendarEvent[],
	referenceDate = new Date(),
): CalendarEvent[] {
	const today = getToday(referenceDate);

	return entries
		.filter((entry) => entry.date.getTime() >= today.getTime())
		.sort((a, b) => a.date.getTime() - b.date.getTime());
}

export function groupEventsByMonth(
	entries: CalendarEvent[],
): Map<string, CalendarEvent[]> {
	const groups = new Map<string, CalendarEvent[]>();

	for (const entry of entries) {
		const month = formatMonthYear(entry.date);

		const group = groups.get(month);

		if (group) {
			group.push(entry);
		} else {
			groups.set(month, [entry]);
		}
	}

	return groups;
}
