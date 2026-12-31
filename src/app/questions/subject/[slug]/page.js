import { notFound } from "next/navigation";
import { SUBJECT_SLUGS } from "@/lib/pyqPages";
import { syllabus } from "@/data/syllabus";
import QuestionsHubClient from "../../QuestionsHubClient";

export function generateStaticParams() {
  return SUBJECT_SLUGS.map((s) => ({ slug: s.slug }));
}

export default async function QuestionsSubjectPage({ params }) {
  const { slug } = await params;
  const slugEntry = SUBJECT_SLUGS.find(
    (s) => s.slug === slug || s.subjectId === slug
  );
  const matched = slugEntry
    ? syllabus.find((s) => s.id === slugEntry.subjectId)
    : syllabus.find((s) => s.id === slug);
  if (!matched) notFound();
  return <QuestionsHubClient initialSubject={matched.id} />;
}
