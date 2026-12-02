export interface CalendarEvent {
  uid: string;
  summary: string;
  allDay: boolean;
  start: string;
  end: string | null;
  location: string | null;
  description: string | null;
  conferenceUrl: string | null;
  categories: string[];
  cancelled: boolean;
}
