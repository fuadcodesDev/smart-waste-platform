import { formatDateTime, formatStatus } from "@/lib/format";

export default function RequestTimeline({ timeline }) {
  if (!timeline || timeline.length === 0) {
    return <p className="text-sm opacity-70">No updates yet.</p>;
  }

  return (
    <ul className="space-y-4 border-l-2 border-success/40 pl-5">
      {timeline.map((event, index) => (
        <li key={index} className="relative">
          <span className="absolute -left-[1.65rem] top-1 h-3 w-3 rounded-full bg-success"></span>
          <p className="font-semibold">{formatStatus(event.status)}</p>
          {event.note && <p className="text-sm opacity-80">{event.note}</p>}
          <p className="text-xs opacity-60">{formatDateTime(event.at)}</p>
        </li>
      ))}
    </ul>
  );
}