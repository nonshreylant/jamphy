import { notFound } from "next/navigation";
import { PYQ_YEARS } from "@/lib/pyqPages";
import QuestionsHubClient from "../../QuestionsHubClient";

export function generateStaticParams() {
  return PYQ_YEARS.map((y) => ({ year: String(y) }));
}

export default async function QuestionsYearPage({ params }) {
  const { year } = await params;
  const yearNum = Number(year);
  if (!PYQ_YEARS.includes(yearNum)) notFound();
  return <QuestionsHubClient initialYear={yearNum} />;
}
