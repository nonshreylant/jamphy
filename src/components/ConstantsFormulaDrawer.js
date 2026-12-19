"use client";

import { useState, useEffect, useMemo } from "react";
import MathText from "./MathText";

const OFFICIAL_CONSTANTS = [
  {
    group: "Electromagnetism & Light",
    items: [
      { label: "Speed of light", symbol: String.raw`$c$`, value: String.raw`$3.0 \times 10^{8}\ \text{m s}^{-1}$`, raw: "3e8" },
      { label: "Permittivity of free space", symbol: String.raw`$\epsilon_0$`, value: String.raw`$8.85 \times 10^{-12}\ \text{C}^2\text{N}^{-1}\text{m}^{-2}$`, raw: "8.85e-12" },
      { label: "Permeability of free space", symbol: String.raw`$\mu_0$`, value: String.raw`$4\pi \times 10^{-7}\ \text{N A}^{-2}$`, raw: "1.256637e-6" },
      { label: "Elementary charge", symbol: String.raw`$e$`, value: String.raw`$1.60 \times 10^{-19}\ \text{C}$`, raw: "1.6e-19" },
      { label: "Coulomb constant", symbol: String.raw`$\frac{1}{4\pi\epsilon_0}$`, value: String.raw`$8.99 \times 10^{9}\ \text{N m}^2\text{C}^{-2}$`, raw: "8.99e9" },
    ],
  },
  {
    group: "Quantum, Atomic & Particle Constants",
    items: [
      { label: "Planck's constant", symbol: String.raw`$h$`, value: String.raw`$6.626 \times 10^{-34}\ \text{J s} = 4.135 \times 10^{-15}\ \text{eV s}$`, raw: "6.626e-34" },
      { label: "Reduced Planck constant", symbol: String.raw`$\hbar$`, value: String.raw`$1.054 \times 10^{-34}\ \text{J s} = 6.582 \times 10^{-16}\ \text{eV s}$`, raw: "1.054e-34" },
      { label: "Photon energy-wavelength", symbol: String.raw`$hc$`, value: String.raw`$1240\ \text{eV nm}$`, raw: "1240" },
      { label: "Electron mass", symbol: String.raw`$m_e$`, value: String.raw`$9.11 \times 10^{-31}\ \text{kg} = 0.511\ \text{MeV}/c^2$`, raw: "9.11e-31" },
      { label: "Proton mass", symbol: String.raw`$m_p$`, value: String.raw`$1.6727 \times 10^{-27}\ \text{kg} = 938.28\ \text{MeV}/c^2$`, raw: "1.6727e-27" },
      { label: "Neutron mass", symbol: String.raw`$m_n$`, value: String.raw`$1.6750 \times 10^{-27}\ \text{kg} = 939.56\ \text{MeV}/c^2$`, raw: "1.675e-27" },
      { label: "Hydrogen ground state", symbol: String.raw`$E_1$`, value: String.raw`$-13.6\ \text{eV}$`, raw: "-13.6" },
      { label: "Bohr radius", symbol: String.raw`$a_0$`, value: String.raw`$0.529\ \text{\AA}$`, raw: "0.529e-10" },
      { label: "Compton wavelength", symbol: String.raw`$\lambda_C = h/(m_e c)$`, value: String.raw`$2.426 \times 10^{-12}\ \text{m}$`, raw: "2.426e-12" },
    ],
  },
  {
    group: "Thermodynamics & Gravitation",
    items: [
      { label: "Boltzmann constant", symbol: String.raw`$k_B$`, value: String.raw`$1.38 \times 10^{-23}\ \text{J K}^{-1} = 8.62 \times 10^{-5}\ \text{eV K}^{-1}$`, raw: "1.38e-23" },
      { label: "Thermal energy at 300 K", symbol: String.raw`$k_B T\ (300\text{ K})$`, value: String.raw`$25.85\ \text{meV} \approx 25\ \text{meV}$`, raw: "0.025" },
      { label: "Universal gas constant", symbol: String.raw`$R$`, value: String.raw`$8.314\ \text{J mol}^{-1}\text{K}^{-1}$`, raw: "8.314" },
      { label: "Avogadro's number", symbol: String.raw`$N_A$`, value: String.raw`$6.022 \times 10^{23}\ \text{mol}^{-1}$`, raw: "6.022e23" },
      { label: "Stefan-Boltzmann constant", symbol: String.raw`$\sigma$`, value: String.raw`$5.67 \times 10^{-8}\ \text{W m}^{-2}\text{K}^{-4}$`, raw: "5.67e-8" },
      { label: "Gravitational constant", symbol: String.raw`$G$`, value: String.raw`$6.67 \times 10^{-11}\ \text{m}^3\text{kg}^{-1}\text{s}^{-2}$`, raw: "6.67e-11" },
    ],
  },
];

const FORMULA_SHEETS = [
  {
    id: "math",
    title: "Mathematical Methods",
    short: "Math",
    formulas: [
      { name: "Gauss Divergence & Stokes", eq: String.raw`$\iiint_V (\vec{\nabla}\cdot\vec{F})\,dV = \oiint_S \vec{F}\cdot d\vec{S},\qquad \iint_S (\vec{\nabla}\times\vec{F})\cdot d\vec{S} = \oint_C \vec{F}\cdot d\vec{l}$` },
      { name: "Volume Elements", eq: String.raw`Cylindrical: $dV = \rho\,d\rho\,d\phi\,dz$ \quad | \quad Spherical: $dV = r^2\sin\theta\,dr\,d\theta\,d\phi$` },
      { name: "Fourier Series on $(-L, L)$", eq: String.raw`$a_n = \frac{1}{L}\int_{-L}^{L} f(x)\cos\frac{n\pi x}{L}dx,\quad b_n = \frac{1}{L}\int_{-L}^{L} f(x)\sin\frac{n\pi x}{L}dx$` },
      { name: "Cauchy Residue Theorem", eq: String.raw`$\oint_C f(z)\,dz = 2\pi i\sum \text{Res}(f, z_k)$` },
      { name: "Matrix Trace & Determinant", eq: String.raw`$\text{Tr}(A) = \sum \lambda_i,\qquad \det(A) = \prod \lambda_i,\qquad \det(e^A) = e^{\text{Tr}(A)}$` },
      { name: "Taylor Series", eq: String.raw`$f(x) = \sum_{n=0}^{\infty} \frac{f^{(n)}(a)}{n!}(x - a)^n$` },
    ],
  },
  {
    id: "mechanics",
    title: "Mechanics & General Properties",
    short: "Mechanics",
    formulas: [
      { name: "Polar Acceleration", eq: String.raw`$\vec{a} = (\ddot{r} - r\dot{\theta}^2)\hat{r} + (r\ddot{\theta} + 2\dot{r}\dot{\theta})\hat{\theta}$` },
      { name: "Rotating Frame Forces", eq: String.raw`$\vec{F}_{\text{Cor}} = -2m(\vec{\omega}\times\vec{v}'),\qquad \vec{F}_{\text{cfg}} = -m\vec{\omega}\times(\vec{\omega}\times\vec{r})$` },
      { name: "Kepler Orbit Eccentricity", eq: String.raw`$\varepsilon = \sqrt{1 + \frac{2E\ell^2}{m(GMm)^2}},\qquad \frac{dA}{dt} = \frac{\ell}{2m},\qquad T^2 = \frac{4\pi^2 a^3}{GM}$` },
      { name: "Parallel & Perp. Axis", eq: String.raw`$I = I_{\text{cm}} + Md^2,\qquad I_z = I_x + I_y\ \text{(planar lamina)}$` },
      { name: "Standard Moments of Inertia", eq: String.raw`Disk: $\frac{1}{2}MR^2$ | Solid Sphere: $\frac{2}{5}MR^2$ | Hollow Sphere: $\frac{2}{3}MR^2$ | Rod (center): $\frac{1}{12}ML^2$` },
      { name: "Bernoulli & Poiseuille", eq: String.raw`$P + \frac{1}{2}\rho v^2 + \rho gh = \text{const},\qquad Q = \frac{\pi \Delta P\, r^4}{8\eta L}$` },
    ],
  },
  {
    id: "waves",
    title: "Oscillations, Waves & Optics",
    short: "Waves",
    formulas: [
      { name: "Damped & Driven Resonance", eq: String.raw`$\omega_d = \sqrt{\omega_0^2 - \gamma^2},\qquad \omega_{\text{amp,max}} = \sqrt{\omega_0^2 - 2\gamma^2},\qquad Q = \frac{\omega_0}{2\gamma}$` },
      { name: "Phase & Group Velocity", eq: String.raw`$v_p = \frac{\omega}{k},\qquad v_g = \frac{d\omega}{dk} = v_p - \lambda\frac{dv_p}{d\lambda}$` },
      { name: "Doppler Effect (Sound)", eq: String.raw`$f' = f_0\frac{v \pm v_o}{v \mp v_s}$` },
      { name: "Thin Film & Newton's Rings", eq: String.raw`$2\mu t\cos r = m\lambda\ (\text{or }(m+\frac{1}{2})\lambda),\qquad r_n = \sqrt{n\lambda R}$` },
      { name: "Grating & Rayleigh Criterion", eq: String.raw`$d\sin\theta = m\lambda,\qquad R = \frac{\lambda}{\Delta\lambda} = mN,\qquad \theta_{\min} = \frac{1.22\lambda}{D}$` },
      { name: "Polarization & Waveplates", eq: String.raw`Malus: $I = I_0\cos^2\theta$ | Brewster: $\tan\theta_B = n_2/n_1$ | $\lambda/4$: $t = \frac{\lambda}{4|n_e - n_o|}$` },
    ],
  },
  {
    id: "em",
    title: "Electricity & Magnetism",
    short: "E&M",
    formulas: [
      { name: "Maxwell's Equations", eq: String.raw`$\nabla\cdot\vec{E} = \frac{\rho}{\epsilon_0},\ \nabla\cdot\vec{B} = 0,\ \nabla\times\vec{E} = -\frac{\partial\vec{B}}{\partial t},\ \nabla\times\vec{B} = \mu_0\vec{J} + \mu_0\epsilon_0\frac{\partial\vec{E}}{\partial t}$` },
      { name: "Electric Dipole Field & Potential", eq: String.raw`$V = \frac{\vec{p}\cdot\hat{r}}{4\pi\epsilon_0 r^2},\qquad \vec{E} = \frac{p}{4\pi\epsilon_0 r^3}(2\cos\theta\,\hat{r} + \sin\theta\,\hat{\theta})$` },
      { name: "Dielectrics & Bound Charges", eq: String.raw`$\vec{D} = \epsilon_0\vec{E} + \vec{P},\qquad \rho_b = -\vec{\nabla}\cdot\vec{P},\qquad \sigma_b = \vec{P}\cdot\hat{n}$` },
      { name: "Biot-Savart & Wire/Loop", eq: String.raw`Long wire: $B = \frac{\mu_0 I}{2\pi r}$ | Circular loop center: $B = \frac{\mu_0 I}{2R}$ | Solenoid: $B = \mu_0 n I$` },
      { name: "Poynting Vector & Skin Depth", eq: String.raw`$\vec{S} = \frac{1}{\mu_0}(\vec{E}\times\vec{B}),\qquad \langle S\rangle = \frac{1}{2}\epsilon_0 c E_0^2,\qquad \delta = \sqrt{\frac{2}{\mu\omega\sigma}}$` },
      { name: "LCR Resonance", eq: String.raw`$\omega_0 = \frac{1}{\sqrt{LC}},\qquad Q = \frac{1}{R}\sqrt{\frac{L}{C}} = \frac{\omega_0}{\Delta\omega}$` },
    ],
  },
  {
    id: "thermo",
    title: "Thermodynamics & Stat Mech",
    short: "Thermo",
    formulas: [
      { name: "Maxwell's Relations", eq: String.raw`$\left(\frac{\partial T}{\partial V}\right)_S = -\left(\frac{\partial P}{\partial S}\right)_V,\ \left(\frac{\partial T}{\partial P}\right)_S = \left(\frac{\partial V}{\partial S}\right)_P,\ \left(\frac{\partial S}{\partial V}\right)_T = \left(\frac{\partial P}{\partial T}\right)_V,\ \left(\frac{\partial S}{\partial P}\right)_T = -\left(\frac{\partial V}{\partial T}\right)_P$` },
      { name: "Thermodynamic Potentials", eq: String.raw`$dU = T dS - P dV,\ dH = T dS + V dP,\ dF = -S dT - P dV,\ dG = -S dT + V dP$` },
      { name: "Clausius-Clapeyron & Carnot", eq: String.raw`$\frac{dP}{dT} = \frac{L}{T\Delta V},\qquad \eta = 1 - \frac{T_C}{T_H},\qquad \text{COP}_{\text{ref}} = \frac{T_C}{T_H - T_C}$` },
      { name: "KTG Speeds & Mean Free Path", eq: String.raw`$v_p = \sqrt{\frac{2k_B T}{m}},\ \bar{v} = \sqrt{\frac{8k_B T}{\pi m}},\ v_{\text{rms}} = \sqrt{\frac{3k_B T}{m}},\ \lambda = \frac{1}{\sqrt{2}\pi d^2 n}$` },
      { name: "Canonical Partition Function", eq: String.raw`$Z = \sum e^{-\beta E_i},\ F = -k_B T\ln Z,\ U = -\frac{\partial\ln Z}{\partial\beta},\ P = k_B T\frac{\partial\ln Z}{\partial V}$` },
      { name: "Quantum Distributions & Fermi Energy", eq: String.raw`$f(E) = \frac{1}{e^{(E-\mu)/k_B T} \pm 1},\qquad E_F = \frac{\hbar^2}{2m}(3\pi^2 n)^{2/3},\qquad P_0 = \frac{2}{5}n E_F$` },
    ],
  },
  {
    id: "modern",
    title: "Modern Physics",
    short: "Modern",
    formulas: [
      { name: "Lorentz & Velocity Addition", eq: String.raw`$\gamma = \frac{1}{\sqrt{1 - v^2/c^2}},\qquad u_x = \frac{u'_x + v}{1 + u'_x v/c^2},\qquad E^2 = (pc)^2 + (m_0 c^2)^2$` },
      { name: "Compton & Photoelectric", eq: String.raw`$\Delta\lambda = \frac{h}{m_e c}(1 - \cos\theta),\qquad K_{\max} = h\nu - \phi = eV_s$` },
      { name: "1D Box & Harmonic Oscillator", eq: String.raw`Box: $E_n = \frac{n^2\pi^2\hbar^2}{2mL^2}$ \quad | \quad QHO: $E_n = \left(n + \frac{1}{2}\right)\hbar\omega$` },
      { name: "Hydrogen Atom", eq: String.raw`$E_n = -\frac{13.6 Z^2}{n^2}\text{ eV},\qquad r_n = \frac{n^2 a_0}{Z},\qquad \frac{1}{\lambda} = R_\infty Z^2\left(\frac{1}{n_1^2} - \frac{1}{n_2^2}\right)$` },
      { name: "Uncertainty & Commutators", eq: String.raw`$\Delta x\,\Delta p \ge \frac{\hbar}{2},\qquad [\hat{x}, \hat{p}_x] = i\hbar,\qquad [L_x, L_y] = i\hbar L_z$` },
      { name: "Nuclear Radius & Decay", eq: String.raw`$R = R_0 A^{1/3},\qquad N(t) = N_0 e^{-\lambda t},\qquad t_{1/2} = \frac{\ln 2}{\lambda} = \tau\ln 2$` },
    ],
  },
  {
    id: "solid",
    title: "Solid State & Electronics",
    short: "Solid State",
    formulas: [
      { name: "Bragg's Law & Cubic Spacing", eq: String.raw`$2d_{hkl}\sin\theta = n\lambda,\qquad d_{hkl} = \frac{a}{\sqrt{h^2 + k^2 + l^2}}$` },
      { name: "XRD Systematic Absences", eq: String.raw`SC: all $(hkl)$ | BCC: $h+k+l$ even | FCC: $h,k,l$ all even or all odd` },
      { name: "Semiconductors & p-n Junction", eq: String.raw`$n_i^2 = np \propto T^3 e^{-E_g/k_B T},\qquad N_A x_p = N_D x_n,\qquad W \propto \sqrt{V_{\text{bi}} + V_R}$` },
      { name: "BJT Relations", eq: String.raw`$I_E = I_B + I_C,\qquad I_C = \beta I_B,\qquad \alpha = \frac{\beta}{\beta + 1}$` },
      { name: "Op-Amp Gains", eq: String.raw`Inverting: $A_v = -\frac{R_f}{R_1}$ | Non-inverting: $A_v = 1 + \frac{R_f}{R_1}$ | Integrator: $V_o = -\frac{1}{RC}\int V_i\,dt$` },
      { name: "De Morgan's Laws", eq: String.raw`$\overline{A + B} = \bar{A}\cdot\bar{B},\qquad \overline{A\cdot B} = \bar{A} + \bar{B}$` },
    ],
  },
];

export default function ConstantsFormulaDrawer({ isOpen, onClose, initialSubjectId = "math" }) {
  const [tab, setTab] = useState("constants"); // "constants" | "formulas"
  const [selectedSubject, setSelectedSubject] = useState(initialSubjectId || "math");
  const [search, setSearch] = useState("");
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    if (initialSubjectId && FORMULA_SHEETS.some((s) => s.id === initialSubjectId)) {
      setSelectedSubject(initialSubjectId);
    }
  }, [initialSubjectId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const filteredConstants = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return OFFICIAL_CONSTANTS;
    return OFFICIAL_CONSTANTS.map((g) => ({
      ...g,
      items: g.items.filter(
        (it) => it.label.toLowerCase().includes(q) || it.symbol.toLowerCase().includes(q)
      ),
    })).filter((g) => g.items.length > 0);
  }, [search]);

  const activeSheet = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (q) {
      const matches = FORMULA_SHEETS.flatMap((s) =>
        s.formulas
          .filter((f) => f.name.toLowerCase().includes(q) || s.title.toLowerCase().includes(q))
          .map((f) => ({ ...f, subjectTitle: s.short }))
      );
      return { title: `Search Results (${matches.length})`, formulas: matches };
    }
    return FORMULA_SHEETS.find((s) => s.id === selectedSubject) || FORMULA_SHEETS[0];
  }, [selectedSubject, search]);

  const copyValue = (key, raw) => {
    navigator.clipboard?.writeText(raw);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1200);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[135] flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full sm:max-w-lg h-[100dvh] bg-zinc-950/95 backdrop-blur-2xl border-l border-white/10 text-white flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 pt-4 pb-3 border-b border-white/10 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-zinc-500 font-medium">
              IIT JAM Reference
            </p>
            <h2 className="text-lg font-light tracking-wide text-white">
              Constants &amp; Formula Sheet
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reference drawer"
            className="w-8 h-8 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Tabs + Search */}
        <div className="px-5 py-3 border-b border-white/[0.08] space-y-3">
          <div className="flex items-center gap-5 border-b border-white/10">
            <button
              type="button"
              onClick={() => setTab("constants")}
              className={`pb-2 text-xs uppercase tracking-[0.18em] border-b-2 transition cursor-pointer ${
                tab === "constants"
                  ? "text-white border-white font-medium"
                  : "text-zinc-500 border-transparent hover:text-zinc-300 font-light"
              }`}
            >
              JAM Constants
            </button>
            <button
              type="button"
              onClick={() => setTab("formulas")}
              className={`pb-2 text-xs uppercase tracking-[0.18em] border-b-2 transition cursor-pointer ${
                tab === "formulas"
                  ? "text-white border-white font-medium"
                  : "text-zinc-500 border-transparent hover:text-zinc-300 font-light"
              }`}
            >
              Formula Sheets
            </button>
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              tab === "constants"
                ? "Search constant (e.g. Planck, Boltzmann, hc)..."
                : "Search formula (e.g. Maxwell, Bragg, Doppler)..."
            }
            className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 outline-none focus:border-white/30 transition"
          />

          {tab === "formulas" && !search.trim() && (
            <div className="flex flex-wrap gap-1.5">
              {FORMULA_SHEETS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSubject(s.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] border transition cursor-pointer ${
                    selectedSubject === s.id
                      ? "bg-white text-black border-white font-medium"
                      : "bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white"
                  }`}
                >
                  {s.short}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          {tab === "constants" ? (
            filteredConstants.length === 0 ? (
              <p className="text-center text-zinc-500 text-xs py-10">No matching constants.</p>
            ) : (
              filteredConstants.map((group) => (
                <div key={group.group} className="space-y-2">
                  <h3 className="text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-500">
                    {group.group}
                  </h3>
                  <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.08] bg-white/[0.02]">
                    {group.items.map((item) => (
                      <div
                        key={item.label}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-white/[0.03] transition"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-white font-normal">
                              <MathText>{item.symbol}</MathText>
                            </span>
                            <span className="text-[11px] text-zinc-500 font-light truncate">
                              {item.label}
                            </span>
                          </div>
                          <div className="text-xs text-zinc-200 mt-0.5">
                            <MathText>{item.value}</MathText>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyValue(item.label, item.raw)}
                          className="px-2 py-1 rounded-md bg-white/[0.05] hover:bg-white/10 text-[10px] uppercase tracking-wider text-zinc-400 hover:text-white transition shrink-0 cursor-pointer"
                          title={`Copy ${item.raw} for calculator`}
                        >
                          {copiedKey === item.label ? "Copied" : "Copy"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )
          ) : (
            <div className="space-y-3">
              <h3 className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-400">
                {activeSheet.title}
              </h3>
              {activeSheet.formulas.length === 0 ? (
                <p className="text-center text-zinc-500 text-xs py-10">No matching formulas.</p>
              ) : (
                activeSheet.formulas.map((f, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.08] space-y-2 overflow-x-auto"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] uppercase tracking-[0.14em] text-zinc-400 font-medium">
                        {f.name}
                      </span>
                      {f.subjectTitle && (
                        <span className="text-[10px] text-zinc-500">{f.subjectTitle}</span>
                      )}
                    </div>
                    <div className="text-sm text-zinc-100 leading-relaxed">
                      <MathText>{f.eq}</MathText>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
