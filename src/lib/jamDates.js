// JAM Physics start and end times. IIT announces a new date each year, so add the
// next one here once the official schedule is out. Source for 2027:
// https://jam.iitkgp.ac.in/test-schedule.html
const JAM_PHYSICS = [
  { year: 2027, start: "2027-02-14T14:30:00+05:30", end: "2027-02-14T17:30:00+05:30" },
];

const INDIA_OFFSET = 5.5 * 3600000;
const DAY = 86400000;
const indiaDay = (time) => Math.floor((time + INDIA_OFFSET) / DAY);

// Null when the next date has not been announced.
export function nextJam(now = Date.now()) {
  const exam = JAM_PHYSICS.find((item) => Date.parse(item.end) > now);
  if (!exam) return null;
  const start = Date.parse(exam.start);
  return {
    year: exam.year,
    start,
    days: indiaDay(start) - indiaDay(now),
    minutes: Math.max(0, Math.ceil((start - now) / 60000)),
    // 0 is Monday
    weekday: (indiaDay(start) + 3) % 7,
  };
}
