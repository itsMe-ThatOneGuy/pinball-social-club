import type { CollectionEntry } from 'astro:content';
import type { normalizeCalendar } from '../utils/normalizeCalendar';

export type CalendarEntry = CollectionEntry<'calendarItems'>;

export type CalendarEvent = ReturnType<typeof normalizeCalendar>[number];
