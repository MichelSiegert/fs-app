"use client";

import { useEffect, useState } from "react";
import { CalendarFeed } from "../types/CalendarFeed";

function formatEventDate(startIso: string, endIso: string | null, allDay: boolean, timeZone: string) {
  const start = new Date(startIso);
  const dateFormatter = new Intl.DateTimeFormat("de-DE", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone,
  });

  if (allDay) {
    return `${dateFormatter.format(start)} · Ganztägig`;
  }

  const timeFormatter = new Intl.DateTimeFormat("de-DE", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  });

  const datePart = dateFormatter.format(start);
  const startTime = timeFormatter.format(start);

  if (!endIso) {
    return `${datePart} · ab ${startTime} Uhr`;
  }

  const endTime = timeFormatter.format(new Date(endIso));
  return `${datePart} · ${startTime} – ${endTime} Uhr`;
}

export function EventComponent() {
  const [data, setData] = useState<CalendarFeed | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const loadEvents = async () => {
      try {
        const req = await fetch("/api/events", { signal: controller.signal });
        if (!req.ok) throw new Error(`HTTP ${req.status}`);
        const res: CalendarFeed = await req.json();
        console.log(res);
        setData(res);
      } catch (e) {
        if ((e as Error).name !== "AbortError") {
          console.error("Failed to load events:", e);
        }
      } finally {
        setLoading(false);
      }
    };

    loadEvents();
    return () => controller.abort();
  }, []);

  const now = new Date();
  const timeZone = data?.timeZone || "Europe/Berlin";

  const upcomingEvents = (data?.entries ?? [])
    .filter((entry) => {
      if (entry.cancelled) return false;
      const compareDate = entry.end ? new Date(entry.end) : new Date(entry.start);
      return compareDate >= now;
    })
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());

  return (
    <div className="max-w-full mx-4">
      <div className="text-6xl text-center w-full mb-4 font-bold mt-5">
      Events an der Haw:
      </div>

      {loading ? (
        <div className="text-center py-8 text-4xl text-gray-500">
          Termine werden geladen...
        </div>
      ) : upcomingEvents.length > 0 ? (
        upcomingEvents.map((event) => (
          <div
            key={event.uid}
            className="w-full bg-white my-3 p-5 border border-gray-200 rounded-lg shadow-sm flex flex-col gap-2"
          >
            <div className="flex justify-between items-start gap-4">
              <div className="text-4xl font-bold text-gray-900">
                {event.summary}
              </div>
            </div>

            <div className="text-3xl font-medium text-emerald-700">
              {formatEventDate(event.start, event.end, event.allDay, timeZone)}
            </div>

            {event.location && (
              <div className="text-3xl text-gray-600">
              Wo:  {event.location}
              </div>
            )}

            {event.description && (
              <div className="text-3xl text-gray-700 mt-1">
                {event.description}
              </div>
            )}
          </div>
        ))
      ) : (
        <div className="text-center py-8 text-4xl text-gray-500 italic bg-gray-50 rounded-lg my-3 border border-dashed border-gray-200">
          Aktuell stehen keine Termine an!
        </div>
      )}
    </div>
  );
}