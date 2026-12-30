// Draws every star on the homepage. Each chapter has a "slot" in the page, and the stars
// fly from one slot's arrangement to the next as the visitor scrolls. Because positions are
// always measured from the slots, stars and their labels never drift apart.

export const STAR_BLUE = "#d6e3ff";
export const STAR_AMBER = "#f4c275";
export const BOUNCE_DAYS = 34;
export const SUBJECT_WIDTH = 98; // width of one subject's block of stars on wide screens

const SKY = 0;
const YEARS = 1;
const SUBJECTS = 2;
const PENDULUM = 3;
const BOUNCE = 4;
const COUNTDOWN = 5;
const CHAPTERS = 6;

const STICK_STARS = 40;
const START_ANGLE = 0.3;
const PENDULUM_SPEED = 3.1;
const STICK_SPEED = PENDULUM_SPEED * Math.sqrt(1.5); // the answer to the question itself
const TRACE_SECONDS = 9;

const clamp = (x) => Math.min(Math.max(x, 0), 1);
// The one easing curve used for all star travel.
const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);

// Repeatable random numbers, so the sky is the same on every visit.
function randomFrom(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function starSprite(color) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 64;
  const ctx = sprite.getContext("2d");
  const edge = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  edge.addColorStop(0, color);
  edge.addColorStop(0.86, color);
  edge.addColorStop(1, `${color}00`);
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, 64, 64);
  return sprite;
}

export function createStarStory({ canvas, slots, skyText, stars, subjectCount, leadIndex, scene, still }) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const count = stars.length;
  const random = randomFrom(2027);
  const seed = Float32Array.from({ length: count }, random);
  const blue = starSprite(STAR_BLUE);
  const amber = starSprite(STAR_AMBER);
  const chapters = slots.map((slot) => slot.closest("[data-chapter]"));

  // Stars from the lead star's own paper take the small roles first.
  const helpers = stars.map((_, i) => i).filter((i) => i !== leadIndex);
  helpers.sort((a, b) => (stars[b][0] === stars[leadIndex][0]) - (stars[a][0] === stars[leadIndex][0]) || seed[a] - seed[b]);

  const plans = Array.from({ length: CHAPTERS }, () => ({
    x: new Float32Array(count),
    y: new Float32Array(count),
    size: new Float32Array(count),
    alpha: new Float32Array(count),
    fixed: new Uint8Array(count), // stays with the screen instead of the slot
  }));
  const px = new Float32Array(count);
  const py = new Float32Array(count);
  const target = new Float32Array(CHAPTERS).fill(0);
  const shown = new Float32Array(CHAPTERS).fill(0);
  const left = new Float32Array(CHAPTERS);
  const top = new Float32Array(CHAPTERS);
  const slotWidth = new Float32Array(CHAPTERS);
  const slotHeight = new Float32Array(CHAPTERS);

  let width = 0;
  let height = 0;
  let ratio = 1;
  let frame = 0;
  let last = 0;
  let clock = 0;
  let running = false;
  let started = false;
  let highlighted = -1;
  let picked = -1;

  const put = (chapter, i, x, y, size, alpha) => {
    const plan = plans[chapter];
    plan.x[i] = x;
    plan.y[i] = y;
    plan.size[i] = size;
    plan.alpha[i] = alpha;
    plan.fixed[i] = 0;
  };

  function layout() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    slots.forEach((slot, k) => {
      slotWidth[k] = slot.clientWidth;
      slotHeight[k] = slot.clientHeight;
    });
    const phone = width < 640;
    const place = randomFrom(41);

    // Sky: thin at the top, where it leaves the first screen, and clear of the words.
    const words = skyText.getBoundingClientRect();
    const sky = slots[SKY].getBoundingClientRect();
    const box = [words.left - sky.left - 24, words.top - sky.top - 24, words.right - sky.left + 24, words.bottom - sky.top + 24];
    for (let i = 0; i < count; i++) {
      let x;
      let y;
      do {
        x = place() * width;
        y = Math.pow(place(), 0.72) * height;
      } while (x > box[0] && x < box[2] && y > box[1] && y < box[3]);
      const near = seed[i] * seed[i];
      put(SKY, i, x, y, 0.7 + near * 1.3, 0.35 + seed[i] * 0.6);
    }

    // Years: one row a year, newest first.
    const labelWidth = phone ? 44 : 64;
    const perLine = phone ? 30 : 60;
    const lines = 60 / perLine;
    const yearStep = slotHeight[YEARS] / 12;
    const across = (slotWidth[YEARS] - labelWidth - 3) / (perLine - 1);
    stars.forEach(([year, id], i) => {
      const line = Math.floor((id - 1) / perLine);
      const x = labelWidth + ((id - 1) % perLine) * across;
      const y = (2026 - year + 0.5) * yearStep + (line - (lines - 1) / 2) * 10;
      put(YEARS, i, x, y, phone ? 1.9 : 2.6, 0.85);
    });

    // Subjects: blocks on a wide screen, rows on a phone.
    const filled = new Array(subjectCount).fill(0);
    stars.forEach(([, , subject], i) => {
      const n = filled[subject]++;
      if (phone) {
        const step = (slotWidth[SUBJECTS] - 4) / 37;
        const row = slotHeight[SUBJECTS] / subjectCount;
        put(SUBJECTS, i, 2 + (n % 38) * step, subject * row + 25 + Math.floor(n / 38) * 8, 1.8, 0.85);
      } else {
        const step = (SUBJECT_WIDTH - 5) / 7;
        const start = (subject * (slotWidth[SUBJECTS] - SUBJECT_WIDTH)) / (subjectCount - 1);
        put(SUBJECTS, i, start + 2.5 + (n % 8) * step, slotHeight[SUBJECTS] - 76 - Math.floor(n / 8) * step, 2.6, 0.85);
      }
    });

    // From here on, only a few stars have a job. The rest go back to being a faint sky.
    for (let i = 0; i < count; i++) {
      const x = place() * width;
      const y = place() * height;
      [PENDULUM, BOUNCE, COUNTDOWN].forEach((k) => {
        put(k, i, x, y, 0.6 + seed[i] * 0.6, i % 3 ? 0 : 0.1 + seed[i] * 0.2);
        plans[k].fixed[i] = 1;
      });
    }

    for (let day = 0; day <= BOUNCE_DAYS; day++) {
      put(BOUNCE, helpers[day], dayX(day), slotHeight[BOUNCE] - 4, 1.8, 0.5);
    }

    layoutCountdown();

    put(SKY, leadIndex, width * 0.76, height * (phone ? 0.2 : 0.36), phone ? 3.4 : 4.4, 1);
    plans[YEARS].size[leadIndex] = phone ? 3.4 : 4.4;
    plans[YEARS].alpha[leadIndex] = 1;
    plans[SUBJECTS].size[leadIndex] = phone ? 3.4 : 4.4;
    plans[SUBJECTS].alpha[leadIndex] = 1;
    moveActors(0);
    if (!running) draw(0);
  }

  // One star for each day left, set out like a calendar. The lead star is exam day.
  function layoutCountdown() {
    const exam = scene.exam;
    const days = exam ? Math.min(Math.max(exam.days, 1), count) : 0;
    const w = slotWidth[COUNTDOWN];
    const h = slotHeight[COUNTDOWN];
    if (!days) {
      put(COUNTDOWN, leadIndex, w / 2, h / 2, 8, 1);
      return;
    }
    const { columns, rows, offset } = calendarShape(exam);
    const stepX = w / columns;
    const stepY = h / rows;
    const size = Math.min(5, stepY * 0.2, stepX * 0.2);
    for (let day = 1; day <= days; day++) {
      const cell = offset + day - 1;
      const i = day === days ? leadIndex : helpers[day - 1];
      const x = ((cell % columns) + 0.5) * stepX;
      const y = (Math.floor(cell / columns) + 0.5) * stepY;
      put(COUNTDOWN, i, x, y, day === days ? size * 1.8 : size, day === days ? 1 : 0.9);
    }
  }

  const dayX = (day) => 10 + (day / BOUNCE_DAYS) * (slotWidth[BOUNCE] - 20);
  const hopHeight = (days) => (0.14 + Math.sqrt(days / 20) * 0.72) * (slotHeight[BOUNCE] - 24);

  function pendulumShape() {
    const w = slotWidth[PENDULUM];
    const h = slotHeight[PENDULUM];
    return { stickX: w * 0.32, bobX: w * 0.78, y: 6, length: Math.min(h * 0.6, w * 0.62) };
  }

  function moveActors(seconds) {
    // Pendulum and stick follow the exact small-angle solution.
    const swing = scene.pendulum;
    if (swing.released) swing.time = still ? (18 * Math.PI) / PENDULUM_SPEED + 0.01 : swing.time + seconds;
    const shape = pendulumShape();
    const stick = -START_ANGLE * Math.cos(STICK_SPEED * swing.time);
    const bob = -START_ANGLE * Math.cos(PENDULUM_SPEED * swing.time);
    for (let n = 0; n < STICK_STARS; n++) {
      const r = (shape.length * (n + 0.5)) / STICK_STARS;
      put(PENDULUM, helpers[n], shape.stickX + Math.sin(stick) * r, shape.y + Math.cos(stick) * r, 2.6, 0.95);
    }
    put(PENDULUM, leadIndex, shape.bobX + Math.sin(bob) * shape.length, shape.y + Math.cos(bob) * shape.length, 11, 1);
    if (swing.counters) {
      swing.counters[0].textContent = Math.floor((STICK_SPEED * swing.time) / (2 * Math.PI));
      swing.counters[1].textContent = Math.floor((PENDULUM_SPEED * swing.time) / (2 * Math.PI));
    }

    // Each bounce is a true projectile path.
    const bounce = scene.bounce;
    let day = bounce.day;
    let lift = 0;
    if (bounce.hop) {
      const { from, to, done } = bounce.hop;
      const length = 0.45 + Math.sqrt(to - from) * 0.17;
      bounce.progress = still ? 1 : clamp(bounce.progress + seconds / length);
      day = from + (to - from) * bounce.progress;
      lift = 4 * hopHeight(to - from) * bounce.progress * (1 - bounce.progress);
      if (bounce.progress === 1) {
        bounce.hop = null;
        done();
      }
    }
    put(BOUNCE, leadIndex, dayX(day), slotHeight[BOUNCE] - 14 - lift, 7, 1);
  }

  const below = (k, slot) => k >= PENDULUM && width < 1024 && slot.top - chapters[k].getBoundingClientRect().top > height * 0.45;

  // How far the stars have travelled into a chapter, from where its slot sits on the screen.
  function measure() {
    const view = canvas.getBoundingClientRect();
    for (let k = 0; k < CHAPTERS; k++) {
      const slot = slots[k].getBoundingClientRect();
      left[k] = slot.left - view.left;
      top[k] = slot.top - view.top;
      if (k === 0) continue;
      const middle = slot.top - view.top + slot.height / 2;
      const rest = Math.min(slot.top - chapters[k].getBoundingClientRect().top + slot.height / 2, height * 0.6);
      // When a slot sits below its text, as on a phone, wait until it is nearly on screen.
      const travel = below(k, slot) ? 0.5 : 0.95;
      target[k] = clamp(1 - (middle - rest) / (height * travel));
    }
  }

  function drawFigures() {
    const present = (k) => clamp((shown[k] - 0.82) / 0.18) * (k + 1 < CHAPTERS ? clamp(1 - shown[k + 1] / 0.18) : 1);
    ctx.lineCap = "round";

    const pendulum = present(PENDULUM);
    if (pendulum > 0) {
      const { stickX, bobX, y, length } = pendulumShape();
      const x0 = left[PENDULUM];
      const y0 = top[PENDULUM];
      ctx.globalAlpha = pendulum * 0.45;
      ctx.strokeStyle = STAR_BLUE;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      [stickX, bobX].forEach((x) => {
        ctx.moveTo(x0 + x - 26, y0 + y);
        ctx.lineTo(x0 + x + 26, y0 + y);
      });
      ctx.moveTo(x0 + bobX, y0 + y);
      ctx.lineTo(x0 + plans[PENDULUM].x[leadIndex], y0 + plans[PENDULUM].y[leadIndex]);
      ctx.stroke();

      const { time } = scene.pendulum;
      if (time > 0) {
        const w = slotWidth[PENDULUM];
        const h = slotHeight[PENDULUM];
        const from = Math.max(0, time - TRACE_SECONDS);
        const rows = [
          [STICK_SPEED, STAR_BLUE, h - (h - y - length) * 0.52],
          [PENDULUM_SPEED, STAR_AMBER, h - 14],
        ];
        rows.forEach(([speed, color, base]) => {
          ctx.globalAlpha = pendulum * 0.9;
          ctx.strokeStyle = color;
          ctx.beginPath();
          for (let t = from; t <= time; t += 0.035) {
            ctx.lineTo(x0 + ((t - from) / TRACE_SECONDS) * w, y0 + base - Math.cos(speed * t) * 12);
          }
          ctx.stroke();
        });
      }
    }

    const bounce = present(BOUNCE);
    if (bounce > 0) {
      const { trail, hop, progress } = scene.bounce;
      const ground = top[BOUNCE] + slotHeight[BOUNCE] - 14;
      ctx.lineWidth = 1.5;
      [...trail, ...(hop ? [hop] : [])].forEach((item) => {
        const end = item === hop ? progress : 1;
        const rise = hopHeight(item.to - item.from);
        ctx.globalAlpha = bounce * 0.5;
        ctx.strokeStyle = item.right ? STAR_BLUE : STAR_AMBER;
        ctx.beginPath();
        for (let t = 0; t < end; t += 0.02) {
          ctx.lineTo(left[BOUNCE] + dayX(item.from + (item.to - item.from) * t), ground - 4 * rise * t * (1 - t));
        }
        ctx.lineTo(left[BOUNCE] + dayX(item.from + (item.to - item.from) * end), ground - 4 * rise * end * (1 - end));
        ctx.stroke();
      });
    }
  }

  function draw(seconds) {
    if (!width) return;
    measure();
    // A short glide takes the steps out of mouse-wheel scrolling.
    const glide = still || !started ? 1 : 1 - Math.exp(-seconds / 0.11);
    started = true;
    let base = 0;
    for (let k = 1; k < CHAPTERS; k++) {
      const goal = still ? Math.round(target[k]) : target[k];
      shown[k] += (goal - shown[k]) * glide;
      if (Math.abs(goal - shown[k]) < 0.0005) shown[k] = goal;
      if (shown[k] === 1) base = k;
    }

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    drawFigures();

    const grouped = highlighted >= 0 && shown[SUBJECTS] > 0.9 && shown[PENDULUM] < 0.1;
    for (let n = 0; n <= count; n++) {
      // The lead star is drawn last so nothing covers it.
      const i = n === count ? leadIndex : n;
      if (n === leadIndex) continue;
      const lead = i === leadIndex;
      let plan = plans[base];
      let x = plan.x[i] + (plan.fixed[i] ? 0 : left[base]);
      let y = plan.y[i] + (plan.fixed[i] ? 0 : top[base]);
      let size = plan.size[i];
      let alpha = plan.alpha[i];
      for (let k = base + 1; k < CHAPTERS && shown[k] > 0; k++) {
        plan = plans[k];
        const t = ease(lead ? shown[k] : clamp(shown[k] * 1.35 - seed[i] * 0.35));
        const tx = plan.x[i] + (plan.fixed[i] ? 0 : left[k]);
        const ty = plan.y[i] + (plan.fixed[i] ? 0 : top[k]);
        // A slight curve, so the stars drift round each other instead of sliding in straight lines.
        const bend = Math.sin(Math.PI * t) * (seed[i] - 0.5) * 0.3;
        const dx = tx - x;
        const dy = ty - y;
        x += dx * t - dy * bend;
        y += dy * t + dx * bend;
        size += (plan.size[i] - size) * t;
        alpha += (plan.alpha[i] - alpha) * t;
        // On narrow screens the stars pass over text, so they stay faint until they land.
        if (width < 1024 && k >= PENDULUM && !lead) alpha *= 1 - 0.75 * Math.sin(Math.PI * t);
      }
      px[i] = x;
      py[i] = y;
      if (y < -20 || y > height + 20 || alpha < 0.01) continue;

      if (!still && !lead) alpha *= 0.86 + 0.14 * Math.sin(clock * (0.5 + seed[i]) + seed[i] * 40);
      const inGroup = grouped && stars[i][2] === highlighted;
      if (grouped && !inGroup) alpha *= 0.3;
      if (i === picked) {
        alpha = 1;
        size = Math.max(size, 4);
      }
      ctx.globalAlpha = alpha;
      ctx.drawImage(lead || inGroup || i === picked ? amber : blue, x - size, y - size, size * 2, size * 2);
    }

    if (scene.bounce.onArrive && shown[BOUNCE] > 0.985 && shown[COUNTDOWN] < 0.1) {
      const arrive = scene.bounce.onArrive;
      scene.bounce.onArrive = null;
      arrive();
    }
  }

  function tick(now) {
    const seconds = Math.min((now - (last || now)) / 1000, 0.05);
    last = now;
    clock += seconds;
    moveActors(shown[PENDULUM] > 0.98 || shown[BOUNCE] > 0.9 ? seconds : 0);
    draw(seconds);
    frame = requestAnimationFrame(tick);
  }

  const sizes = new ResizeObserver(layout);
  [canvas, ...slots].forEach((element) => sizes.observe(element));
  const visible = new IntersectionObserver(([entry]) => {
    running = entry.isIntersecting;
    cancelAnimationFrame(frame);
    last = 0;
    if (running) frame = requestAnimationFrame(tick);
  });
  visible.observe(canvas);

  return {
    layout,
    highlight(subject) {
      highlighted = subject;
    },
    // The star under the pointer, once the stars have settled.
    pick(clientX, clientY) {
      picked = -1;
      const moving = shown.some((value) => value > 0.02 && value < 0.98);
      if (moving || shown[PENDULUM] > 0) return null;
      const view = canvas.getBoundingClientRect();
      const x = clientX - view.left;
      const y = clientY - view.top;
      let nearest = 18 * 18;
      for (let i = 0; i < count; i++) {
        const distance = (px[i] - x) ** 2 + (py[i] - y) ** 2;
        if (distance < nearest) {
          nearest = distance;
          picked = i;
        }
      }
      return picked < 0 ? null : { index: picked, x: px[picked], y: py[picked], width };
    },
    clearPick() {
      picked = -1;
    },
    destroy() {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      visible.disconnect();
    },
  };
}

// Rows and columns for the countdown. Up to 12 weeks reads as a normal calendar.
export function calendarShape({ days, weekday }) {
  const total = Math.max(days, 1);
  const first = (((weekday - (total - 1)) % 7) + 7) % 7;
  const weeksPerRow = Math.ceil(Math.ceil((first + total) / 7) / 12);
  const columns = 7 * weeksPerRow;
  return { columns, rows: Math.ceil((first + total) / columns), offset: first, isCalendar: weeksPerRow === 1 };
}
