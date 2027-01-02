import { questions } from "@/data/questions";
import { SUBJECT_SLUGS } from "@/lib/pyqPages";
import MathText from "@/components/MathText";
import HomePage from "@/components/home/HomePage";
import StarStory from "@/components/home/StarStory";

export const metadata = {
  alternates: {
    canonical: "/",
  },
};

// The full question bank is large, so the browser only gets what the star map needs.
const topics = [...new Set(questions.map((q) => q.subject))];
const topicIndex = new Map(topics.map((topic, i) => [topic, i]));
const subjects = SUBJECT_SLUGS.map(({ slug, subjectId, shortName }) => ({
  slug,
  id: subjectId,
  name: shortName,
  count: questions.filter((q) => q.subjectId === subjectId).length,
})).sort((a, b) => b.count - a.count);
const subjectIndex = new Map(subjects.map((subject, i) => [subject.id, i]));
const stars = questions.map((q) => [
  q.year,
  q.id,
  subjectIndex.get(q.subjectId),
  topicIndex.get(q.subject),
]);

// The one star the visitor follows down the page.
const lead = questions.findIndex((q) => q.year === 2023 && q.id === 23);
const leadQuestion = questions[lead];

export default function Page() {
  return (
    <HomePage>
      <StarStory
        stars={stars}
        subjects={subjects}
        topics={topics}
        lead={lead}
        question={{
          text: <MathText>{leadQuestion.question}</MathText>,
          options: leadQuestion.options.map((option, i) => <MathText key={i}>{option}</MathText>),
          correctAnswer: leadQuestion.correctAnswer,
          reason: (
            <MathText>
              {
                "The stick's mass is spread along its length, so $I = \\frac{1}{3}ml^2$ while gravity acts at $\\frac{l}{2}$. That gives $\\omega_r = \\sqrt{\\frac{3g}{2l}}$, against $\\omega_s = \\sqrt{\\frac{g}{l}}$ for the pendulum."
              }
            </MathText>
          ),
        }}
      />
    </HomePage>
  );
}
