import type { Modality } from "@/lib/content/types";
import { WEEKDAYS_SHORT, fmtTime } from "@/lib/hours";

export function scheduleText(m: Modality) {
  if (!m.schedule.length) return m.scheduleNote || "Consulte os horários.";
  return m.schedule.map((s) => `${WEEKDAYS_SHORT[s.weekday]} ${fmtTime(s.start)}–${fmtTime(s.end)}`).join(" · ");
}
