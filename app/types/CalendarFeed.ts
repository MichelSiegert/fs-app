import { CalendarEvent } from "./CalendarEvent";

export interface CalendarFeed {
  name: string;
  generatedAt: string;
  timeZone: string;
  entries: CalendarEvent[];
}