/* eslint-disable @typescript-eslint/no-explicit-any */
import { CalendarFeed } from "@/app/types/CalendarFeed";
import { NextResponse } from "next/server";

const FEED_URL =
  "https://foerdeflow.stupa-haw-kiel.de/api/calendar/DHousIecllDdexGZ7OPgnQYX5y775qVjTxdS6vqkWxE.json";

export async function GET() {
  try {
    const res = await fetch(FEED_URL, {
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Upstream HTTP ${res.status}` },
        { status: res.status }
      );
    }

    const data: CalendarFeed = await res.json();
    const now = new Date();

    const upcomingSorted = (data.entries ?? [])
      .filter((entry) => {
        if (entry.cancelled) return false;
        const endOrStart = entry.end ? new Date(entry.end) : new Date(entry.start);
        console.log(endOrStart, entry);
        return endOrStart >= now;
      })
      .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());

    const seenSummaries = new Set<string>();
    const nextUniqueEvents = upcomingSorted.filter((entry) => {
      const normalizedTitle = entry.summary.trim().toLowerCase();
      if (seenSummaries.has(normalizedTitle)) {
        return false;
      }
      seenSummaries.add(normalizedTitle);
      return true;
    });

    const topFiveEvents = nextUniqueEvents.slice(0, 3);

    return NextResponse.json({
      ...data,
      entries: topFiveEvents,
    });
  } catch (err) {
    console.error("Failed to fetch events feed:", err);
    return NextResponse.json(
      { error: "Failed to fetch external feed" },
      { status: 502 }
    );
  }
}