import Link from "next/link";
import { format, parseISO } from "date-fns";

export default function ReportStub({ params }: { params: { date: string } }) {
  let friendly = params.date;
  try {
    friendly = format(parseISO(params.date), "EEEE, MMMM d yyyy");
  } catch {
    /* ignore parse errors */
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Link href="/app/calendar" className="btn mb-6 inline-block">
        ← Calendar
      </Link>
      <div className="card card--lg text-center">
        <div className="text-5xl mb-4">💌</div>
        <h2 className="mb-3">Report card</h2>
        <p className="font-mono text-sm uppercase opacity-70 mb-4">{friendly}</p>
        <p className="opacity-70">
          The full report card view (with partner reactions) is coming next — Top 3 status,
          habits done/missed, tracker values + trend, and the teacher-style reaction panel.
        </p>
      </div>
    </div>
  );
}
