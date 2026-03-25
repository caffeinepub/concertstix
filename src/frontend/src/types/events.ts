import type { Event } from "../backend.d";

export interface DisplayEvent extends Event {
  id: bigint;
}

export function toDisplayEvents(pairs: [bigint, Event][]): DisplayEvent[] {
  return pairs.map(([id, e]) => ({ ...e, id }));
}
