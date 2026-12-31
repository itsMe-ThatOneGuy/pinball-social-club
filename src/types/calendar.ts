import type { CollectionEntry } from 'astro:content';
import type { normalizeCalendar } from '../utils/calendar.ts';

export type CalendarEntry = CollectionEntry<'calendarItems'>;

export type CalendarEvent = ReturnType<typeof normalizeCalendar>[number];
