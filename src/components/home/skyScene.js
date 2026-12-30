import {
  BufferAttribute,
  BufferGeometry,
  OrthographicCamera,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from "three";

const FIRST_YEAR = 2015;
const YEARS = 12;

// Repeatable random numbers, so the sky looks the same on every visit.
function randomFrom(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Positions are in CSS pixels from the top left, so HTML labels line up with the stars.
export function layoutSky(stars, subjects, width, height) {
  const narrow = width < 640;
  const pad = narrow ? 20 : Math.max(48, (width - 1180) / 2);
  const top = height * (narrow ? 0.4 : 0.44);
  const bottom = height * (narrow ? 0.93 : 0.9);
  const random = randomFrom(2027);

  // Keep the stars clear of the words.
  const textRight = narrow ? width : pad + 580;
  const textTop = height * 0.09;
  const textBottom = Math.max(height * (narrow ? 0.38 : 0.48), narrow ? 300 : 400);
  const sky = stars.map(() => {
    let spot;
    do spot = [random() * width, random() * height];
    while (spot[0] < textRight && spot[1] > textTop && spot[1] < textBottom);
    return spot;
  });

  const yearLabelWidth = narrow ? 44 : 64;
  const perLine = narrow ? 30 : 60;
  const lines = 60 / perLine;
  const xStep = (width - pad * 2 - yearLabelWidth) / (perLine - 1);
  const yearStep = Math.min((bottom - top) / YEARS, 40);
  const lineStep = Math.min(yearStep * 0.36, 12);
  const byYear = stars.map(([year, id]) => {
    const row = YEARS - 1 - (year - FIRST_YEAR);
    const i = id - 1;
    return [
      pad + yearLabelWidth + (i % perLine) * xStep,
      top + (row + 0.5) * yearStep + (Math.floor(i / perLine) - (lines - 1) / 2) * lineStep,
    ];
  });
  const yearLabels = Array.from({ length: YEARS }, (_, row) => ({
    year: FIRST_YEAR + YEARS - 1 - row,
    x: pad,
    y: top + (row + 0.5) * yearStep,
  }));

  const placed = subjects.map(() => 0);
  let bySubject;
  let subjectLabels;
  if (narrow) {
    const rowHeight = (bottom - top) / subjects.length;
    const columns = 38;
    const step = (width - pad * 2) / (columns - 1);
    const dotStep = Math.min(step, (rowHeight - 24) / 3);
    bySubject = stars.map(([, , s]) => {
      const i = placed[s]++;
      return [pad + (i % columns) * step, top + s * rowHeight + 24 + Math.floor(i / columns) * dotStep];
    });
    subjectLabels = subjects.map((_, s) => ({ x: pad, y: top + s * rowHeight, width: width - pad * 2 }));
  } else {
    const columnWidth = (width - pad * 2) / subjects.length;
    const across = 8;
    const step = Math.min((columnWidth - 28) / (across - 1), (bottom - top - 64) / 14);
    const base = bottom - 64;
    bySubject = stars.map(([, , s]) => {
      const i = placed[s]++;
      return [pad + s * columnWidth + (i % across) * step, base - Math.floor(i / across) * step];
    });
    subjectLabels = subjects.map((_, s) => ({ x: pad + s * columnWidth - 3, y: base + 18, width: columnWidth - 16 }));
  }

  return { width, sky, byYear, bySubject, yearLabels, subjectLabels };
}

const vertexShader = `
  attribute vec2 aYear;
  attribute vec2 aSubject;
  attribute float aSeed;
  attribute float aGroup;
  uniform float uStage;
  uniform float uTime;
  uniform float uTwinkle;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform float uGroup;
  uniform float uPicked;
  attribute float aIndex;
  varying float vAlpha;
  varying float vWarm;

  float move(float t) { return smoothstep(aSeed * 0.4, aSeed * 0.4 + 0.6, t); }

  void main() {
    float a = move(clamp(uStage, 0.0, 1.0));
    float b = move(clamp(uStage - 1.0, 0.0, 1.0));
    vec2 from = mix(position.xy, aYear, a);
    vec2 to = mix(from, aSubject, b);
    vec2 way = b > 0.0 ? aSubject - aYear : aYear - position.xy;
    float bend = sin(3.14159 * (b > 0.0 ? b : a)) * (aSeed - 0.5) * 0.35;
    to += vec2(-way.y, way.x) * bend;

    float twinkle = 0.72 + 0.28 * sin(uTime * (0.6 + aSeed) + aSeed * 40.0);
    float skyAlpha = (0.3 + 0.7 * aSeed) * mix(1.0, twinkle, uTwinkle);
    float inGroup = uGroup < 0.0 ? 1.0 : step(abs(aGroup - uGroup), 0.5);
    float picked = step(abs(aIndex - uPicked), 0.5);
    vWarm = max(picked, uGroup < 0.0 ? 0.0 : inGroup);
    vAlpha = max(mix(skyAlpha, 0.85, a) * mix(0.25, 1.0, inGroup), picked);
    gl_PointSize = uPixelRatio * (mix(uSize * (0.6 + aSeed * 0.8), uSize, a) + picked * 5.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(to, 0.0, 1.0);
  }
`;

const fragmentShader = `
  varying float vAlpha;
  varying float vWarm;
  void main() {
    float edge = 1.0 - smoothstep(0.32, 0.5, length(gl_PointCoord - 0.5));
    vec3 color = mix(vec3(0.84, 0.89, 1.0), vec3(0.96, 0.76, 0.46), vWarm);
    gl_FragColor = vec4(color, edge * vAlpha);
  }
`;

export function createSky(canvas, stars, still) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
  const scene = new Scene();
  const camera = new OrthographicCamera(0, 1, 0, 1, -1, 1);
  const geometry = new BufferGeometry();
  const count = stars.length;
  const random = randomFrom(11);
  const seeds = Float32Array.from({ length: count }, random);

  const buffers = {
    position: new BufferAttribute(new Float32Array(count * 3), 3),
    aYear: new BufferAttribute(new Float32Array(count * 2), 2),
    aSubject: new BufferAttribute(new Float32Array(count * 2), 2),
    aSeed: new BufferAttribute(seeds, 1),
    aGroup: new BufferAttribute(Float32Array.from(stars, (s) => s[2]), 1),
    aIndex: new BufferAttribute(Float32Array.from(stars, (_, i) => i), 1),
  };
  Object.entries(buffers).forEach(([name, buffer]) => geometry.setAttribute(name, buffer));

  const uniforms = {
    uStage: { value: 0 },
    uTime: { value: 0 },
    uTwinkle: { value: still ? 0 : 1 },
    uPixelRatio: { value: 1 },
    uSize: { value: 4 },
    uGroup: { value: -1 },
    uPicked: { value: -1 },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);

  let layout = null;
  let frame = 0;
  let running = false;

  const draw = (time = 0) => {
    uniforms.uTime.value = time / 1000;
    renderer.render(scene, camera);
  };
  const loop = (time) => {
    draw(time);
    frame = requestAnimationFrame(loop);
  };

  return {
    resize(nextLayout, width, height) {
      layout = nextLayout;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      camera.right = width;
      camera.bottom = height;
      camera.updateProjectionMatrix();
      uniforms.uPixelRatio.value = ratio;
      uniforms.uSize.value = width < 640 ? 4.5 : 6;
      for (let i = 0; i < count; i++) {
        buffers.position.setXYZ(i, layout.sky[i][0], layout.sky[i][1], 0);
        buffers.aYear.setXY(i, ...layout.byYear[i]);
        buffers.aSubject.setXY(i, ...layout.bySubject[i]);
      }
      buffers.position.needsUpdate = true;
      buffers.aYear.needsUpdate = true;
      buffers.aSubject.needsUpdate = true;
      draw();
    },
    set(name, value) {
      uniforms[name].value = value;
      if (!running) draw();
    },
    // Nearest star to a point, or null. Only used once stars have settled.
    pick(x, y) {
      if (!layout) return null;
      const stage = uniforms.uStage.value;
      const near = Math.round(stage);
      if (Math.abs(stage - near) > 0.02) return null;
      const spots = [layout.sky, layout.byYear, layout.bySubject][near];
      let best = null;
      let bestDistance = 22 * 22;
      spots.forEach(([sx, sy], i) => {
        const distance = (sx - x) ** 2 + (sy - y) ** 2;
        if (distance < bestDistance) {
          bestDistance = distance;
          best = { index: i, x: sx, y: sy };
        }
      });
      return best;
    },
    play(active) {
      if (active === running || still) return;
      running = active;
      if (active) frame = requestAnimationFrame(loop);
      else cancelAnimationFrame(frame);
    },
    destroy() {
      cancelAnimationFrame(frame);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
