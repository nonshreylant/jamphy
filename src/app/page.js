import { questions } from "@/data/questions";
import { SUBJECT_SLUGS } from "@/lib/pyqPages";
import MathText from "@/components/MathText";
import HomePage from "@/components/home/HomePage";
import QuestionSky from "@/components/home/QuestionSky";
import PendulumQuestion from "@/components/home/PendulumQuestion";
import MistakeBounce from "@/components/home/MistakeBounce";
import ExamDawn from "@/components/home/ExamDawn";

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

const demo = questions.find((q) => q.year === 2023 && q.id === 23);

export default function Page() {
  return (
    <HomePage>
      <QuestionSky stars={stars} subjects={subjects} topics={topics} />
      <PendulumQuestion
        question={<MathText>{demo.question}</MathText>}
        options={demo.options.map((option, i) => (
          <MathText key={i}>{option}</MathText>
        ))}
        correctAnswer={demo.correctAnswer}
        reason={
          <MathText>
            {
              "The stick's mass is spread along its length, so $I = \\frac{1}{3}ml^2$ while gravity acts at $\\frac{l}{2}$. That gives $\\omega_r = \\sqrt{\\frac{3g}{2l}}$, against $\\omega_s = \\sqrt{\\frac{g}{l}}$ for the pendulum."
            }
          </MathText>
        }
      />
      <MistakeBounce />
      <ExamDawn />
    </HomePage>
  );
}
