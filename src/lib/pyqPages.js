import { syllabus } from "../data/syllabus";

export const PYQ_YEARS = [
  2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015,
];

export const SUBJECT_SLUGS = [
  {
    slug: "mathematical-methods",
    subjectId: "math",
    seoTitle: "IIT JAM Mathematical Methods in Physics PYQs (2015–2026)",
    shortName: "Mathematical Methods",
    blurb:
      "Calculus, Vector Calculus, Fourier Series, Differential Equations, Matrices & Determinants, Complex Analysis, and Error Analysis.",
  },
  {
    slug: "mechanics",
    subjectId: "mechanics",
    seoTitle: "IIT JAM Mechanics & General Properties of Matter PYQs (2015–2026)",
    shortName: "Mechanics",
    blurb:
      "Newtonian Mechanics, Non-Inertial Frames, Central Force Motion, Gravitation, Conservation Laws, Collisions, Rigid Body Dynamics, and Fluid Mechanics.",
  },
  {
    slug: "waves-optics",
    subjectId: "waves",
    seoTitle: "IIT JAM Oscillations, Waves & Optics PYQs (2015–2026)",
    shortName: "Waves & Optics",
    blurb:
      "SHM, Damped & Forced Oscillations, Wave Motion, Dispersion, Doppler Effect, Lenses, Interference, Diffraction, and Polarization.",
  },
  {
    slug: "electricity-magnetism",
    subjectId: "em",
    seoTitle: "IIT JAM Electricity & Magnetism PYQs (2015–2026)",
    shortName: "Electricity & Magnetism",
    blurb:
      "Electrostatics, Laplace's Equation, Conductors, Dielectrics, Magnetostatics, Electromagnetic Induction, AC/LCR Circuits, and Maxwell's Equations.",
  },
  {
    slug: "thermodynamics-statistical-mechanics",
    subjectId: "thermo",
    seoTitle: "IIT JAM Thermodynamics & Statistical Mechanics PYQs (2015–2026)",
    shortName: "Thermodynamics & Stat Mech",
    blurb:
      "Kinetic Theory of Gases, Laws of Thermodynamics, Entropy, Carnot Cycle, Maxwell Relations, Phase Transitions, Partition Functions, and MB/BE/FD Statistics.",
  },
  {
    slug: "modern-physics",
    subjectId: "modern",
    seoTitle: "IIT JAM Modern Physics & Quantum Mechanics PYQs (2015–2026)",
    shortName: "Modern Physics",
    blurb:
      "Special Relativity, Photoelectric & Compton Effect, Bohr Model, 1D Schrödinger Equations, Potential Wells, Harmonic Oscillator, Tunneling, Nuclear Physics, and Radioactivity.",
  },
  {
    slug: "solid-state-electronics",
    subjectId: "solid",
    seoTitle: "IIT JAM Solid State Physics & Electronics PYQs (2015–2026)",
    shortName: "Solid State & Electronics",
    blurb:
      "Crystal Lattices, Bragg's Law & XRD, Semiconductors, p-n Junctions, Zener Regulators, BJTs, Operational Amplifiers, Boolean Algebra, and Logic Gates.",
  },
];

export function getAllPyqSlugs() {
  return [
    ...PYQ_YEARS.map((y) => String(y)),
    "tifr-jest",
    ...SUBJECT_SLUGS.map((s) => s.slug),
  ];
}

export function getSubjectMetaBySlug(slug) {
  const entry = SUBJECT_SLUGS.find((s) => s.slug === slug);
  if (!entry) return null;
  const syl = syllabus.find((s) => s.id === entry.subjectId);
  return { ...entry, syllabus: syl };
}
