"use client";

/**
 * Crisp monochrome-editorial SVG physics diagrams for the IIT JAM Formula Sheet.
 * Designed specifically for Jamphy's dark glassmorphic surface.
 */
export default function FormulaDiagram({ type, compact = false }) {
  if (!type) return null;

  const wrapClass = compact
    ? "w-full rounded-xl bg-black/45 border border-white/[0.08] p-2.5 flex items-center justify-center overflow-hidden"
    : "w-full rounded-2xl bg-black/45 border border-white/[0.08] p-3.5 flex items-center justify-center overflow-hidden";

  const svgProps = {
    viewBox: "0 0 280 135",
    className: compact ? "w-full max-w-[250px] h-auto" : "w-full max-w-[280px] h-auto",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
  };

  const renderGraphic = () => {
    switch (type) {
      case "spherical_coords":
        return (
          <svg {...svgProps}>
            {/* Axes */}
            <line x1="125" y1="95" x2="125" y2="15" stroke="#a1a1aa" strokeWidth="1.3" />
            <line x1="125" y1="95" x2="225" y2="95" stroke="#a1a1aa" strokeWidth="1.3" />
            <line x1="125" y1="95" x2="72" y2="126" stroke="#a1a1aa" strokeWidth="1.3" />
            <text x="129" y="20" fill="#d4d4d8" fontSize="11" fontStyle="italic">z</text>
            <text x="228" y="99" fill="#d4d4d8" fontSize="11" fontStyle="italic">y</text>
            <text x="61" y="130" fill="#d4d4d8" fontSize="11" fontStyle="italic">x</text>
            {/* Vector r */}
            <line x1="125" y1="95" x2="188" y2="38" stroke="#ffffff" strokeWidth="2" />
            <circle cx="188" cy="38" r="3.5" fill="#ffffff" />
            <text x="194" y="37" fill="#ffffff" fontSize="10.5">P(r, θ, φ)</text>
            <text x="150" y="61" fill="#ffffff" fontSize="11" fontStyle="italic">r</text>
            {/* Projection */}
            <line x1="188" y1="38" x2="188" y2="108" stroke="#71717a" strokeWidth="1.1" strokeDasharray="3 3" />
            <line x1="125" y1="95" x2="188" y2="108" stroke="#71717a" strokeWidth="1.2" strokeDasharray="3 3" />
            {/* Angle theta */}
            <path d="M 125 65 A 30 30 0 0 1 147 75" stroke="#fbbf24" strokeWidth="1.5" />
            <text x="134" y="59" fill="#fbbf24" fontSize="11">θ</text>
            {/* Angle phi */}
            <path d="M 103 108 A 28 18 0 0 0 152 101" stroke="#34d399" strokeWidth="1.5" />
            <text x="122" y="121" fill="#34d399" fontSize="11">φ</text>
            <text x="165" y="124" fill="#a1a1aa" fontSize="9.5">r sin θ</text>
          </svg>
        );

      case "contour_residue":
        return (
          <svg {...svgProps}>
            <line x1="30" y1="88" x2="250" y2="88" stroke="#71717a" strokeWidth="1.2" />
            <line x1="140" y1="125" x2="140" y2="12" stroke="#71717a" strokeWidth="1.2" />
            <text x="234" y="102" fill="#a1a1aa" fontSize="10">Re(z)</text>
            <text x="146" y="20" fill="#a1a1aa" fontSize="10">Im(z)</text>
            {/* Semicircle contour */}
            <path d="M 65 88 A 75 70 0 0 1 215 88 Z" fill="#ffffff0a" stroke="#ffffff" strokeWidth="1.8" />
            {/* Arrows */}
            <path d="M 110 88 L 103 84 M 110 88 L 103 92" stroke="#ffffff" strokeWidth="1.5" />
            <path d="M 192 40 L 185 41 M 192 40 L 190 47" stroke="#ffffff" strokeWidth="1.5" />
            <text x="208" y="45" fill="#ffffff" fontSize="11" fontStyle="italic">C</text>
            {/* Poles inside */}
            <text x="108" y="58" fill="#fbbf24" fontSize="13" fontWeight="bold">×</text>
            <text x="118" y="55" fill="#fbbf24" fontSize="10">z₁</text>
            <text x="164" y="64" fill="#fbbf24" fontSize="13" fontWeight="bold">×</text>
            <text x="174" y="61" fill="#fbbf24" fontSize="10">z₂</text>
            {/* Pole outside */}
            <text x="162" y="116" fill="#71717a" fontSize="13">×</text>
            <text x="174" y="114" fill="#71717a" fontSize="9.5">outside (skip)</text>
          </svg>
        );

      case "polar_coords":
        return (
          <svg {...svgProps}>
            <line x1="55" y1="110" x2="235" y2="110" stroke="#71717a" strokeWidth="1.2" />
            <line x1="55" y1="110" x2="55" y2="18" stroke="#71717a" strokeWidth="1.2" />
            <text x="239" y="113" fill="#a1a1aa" fontSize="10.5">x</text>
            <text x="48" y="16" fill="#a1a1aa" fontSize="10.5">y</text>
            {/* Position vector */}
            <line x1="55" y1="110" x2="165" y2="52" stroke="#ffffff" strokeWidth="1.8" />
            <circle cx="165" cy="52" r="3.5" fill="#ffffff" />
            <text x="106" y="75" fill="#d4d4d8" fontSize="11" fontStyle="italic">r</text>
            {/* Angle */}
            <path d="M 92 110 A 37 37 0 0 0 86 94" stroke="#fbbf24" strokeWidth="1.4" />
            <text x="97" y="102" fill="#fbbf24" fontSize="11">θ</text>
            {/* r-hat */}
            <line x1="165" y1="52" x2="205" y2="31" stroke="#34d399" strokeWidth="2" />
            <path d="M 205 31 L 197 31 M 205 31 L 201 38" stroke="#34d399" strokeWidth="1.6" />
            <text x="210" y="34" fill="#34d399" fontSize="11">r̂</text>
            {/* theta-hat */}
            <line x1="165" y1="52" x2="144" y2="16" stroke="#fbbf24" strokeWidth="2" />
            <path d="M 144 16 L 143 24 M 144 16 L 151 20" stroke="#fbbf24" strokeWidth="1.6" />
            <text x="127" y="21" fill="#fbbf24" fontSize="11">θ̂</text>
          </svg>
        );

      case "incline_wedge":
        return (
          <svg {...svgProps}>
            {/* Wedge */}
            <polygon points="45,112 230,112 230,28" fill="#ffffff08" stroke="#a1a1aa" strokeWidth="1.5" />
            <path d="M 85 112 A 40 40 0 0 0 80 96" stroke="#fbbf24" strokeWidth="1.3" />
            <text x="91" y="106" fill="#fbbf24" fontSize="11">θ</text>
            {/* Block */}
            <g transform="translate(148,65) rotate(-24.4)">
              <rect x="-18" y="-14" width="36" height="24" rx="3" fill="#27272a" stroke="#ffffff" strokeWidth="1.6" />
              <text x="-5" y="2" fill="#ffffff" fontSize="10" fontStyle="italic">m</text>
              {/* Normal N */}
              <line x1="0" y1="-14" x2="0" y2="-44" stroke="#34d399" strokeWidth="1.8" />
              <text x="5" y="-36" fill="#34d399" fontSize="10">N</text>
              {/* Friction up incline */}
              <line x1="18" y1="6" x2="46" y2="6" stroke="#fbbf24" strokeWidth="1.6" />
              <text x="34" y="1" fill="#fbbf24" fontSize="10">f</text>
              {/* mg sin theta */}
              <line x1="-18" y1="2" x2="-48" y2="2" stroke="#f87171" strokeWidth="1.6" />
              <text x="-70" y="-3" fill="#f87171" fontSize="9.5">mg sinθ</text>
            </g>
            {/* Vertical mg */}
            <line x1="148" y1="65" x2="148" y2="108" stroke="#e4e4e7" strokeWidth="1.4" strokeDasharray="3 2" />
            <text x="153" y="104" fill="#e4e4e7" fontSize="10">mg</text>
          </svg>
        );

      case "rotating_frame":
        return (
          <svg {...svgProps}>
            {/* Rotating disk */}
            <ellipse cx="140" cy="86" rx="88" ry="30" fill="#ffffff08" stroke="#a1a1aa" strokeWidth="1.4" />
            {/* Axis omega */}
            <line x1="140" y1="115" x2="140" y2="16" stroke="#ffffff" strokeWidth="1.6" />
            <path d="M 140 16 L 136 24 M 140 16 L 144 24" stroke="#ffffff" strokeWidth="1.6" />
            <path d="M 127 32 A 14 6 0 1 0 153 32" stroke="#fbbf24" strokeWidth="1.4" />
            <text x="157" y="34" fill="#fbbf24" fontSize="11">ω</text>
            {/* Particle */}
            <circle cx="185" cy="88" r="4" fill="#ffffff" />
            {/* Centrifugal outward */}
            <line x1="185" y1="88" x2="235" y2="88" stroke="#f87171" strokeWidth="1.8" />
            <text x="206" y="81" fill="#f87171" fontSize="9.5">F_cfg</text>
            {/* v' and Coriolis */}
            <line x1="185" y1="88" x2="198" y2="68" stroke="#34d399" strokeWidth="1.6" />
            <text x="201" y="67" fill="#34d399" fontSize="10">v&apos;</text>
            <line x1="185" y1="88" x2="170" y2="105" stroke="#fbbf24" strokeWidth="1.6" />
            <text x="132" y="109" fill="#fbbf24" fontSize="9.5">F_Cor</text>
          </svg>
        );

      case "effective_potential":
        return (
          <svg {...svgProps}>
            {/* Axes */}
            <line x1="38" y1="120" x2="38" y2="14" stroke="#71717a" strokeWidth="1.3" />
            <line x1="30" y1="62" x2="255" y2="62" stroke="#71717a" strokeWidth="1.3" />
            <text x="14" y="22" fill="#d4d4d8" fontSize="10.5">V_eff</text>
            <text x="258" y="66" fill="#d4d4d8" fontSize="11" fontStyle="italic">r</text>
            {/* V_eff curve */}
            <path d="M 52 16 C 62 78, 86 110, 118 106 C 155 102, 185 72, 248 66" stroke="#ffffff" strokeWidth="2" />
            {/* E < 0 line */}
            <line x1="76" y1="88" x2="178" y2="88" stroke="#34d399" strokeWidth="1.4" strokeDasharray="4 3" />
            <circle cx="76" cy="88" r="2.8" fill="#34d399" />
            <circle cx="178" cy="88" r="2.8" fill="#34d399" />
            <text x="184" y="92" fill="#34d399" fontSize="9.5">E &lt; 0 (bound)</text>
            {/* Circular orbit minimum */}
            <circle cx="114" cy="106" r="3.2" fill="#fbbf24" />
            <text x="90" y="124" fill="#fbbf24" fontSize="9.5">r₀ (circular)</text>
            {/* E > 0 line */}
            <line x1="56" y1="40" x2="240" y2="40" stroke="#f87171" strokeWidth="1.2" strokeDasharray="4 3" />
            <text x="172" y="35" fill="#f87171" fontSize="9.5">E &gt; 0 (unbound)</text>
          </svg>
        );

      case "moments_inertia":
        return (
          <svg {...svgProps}>
            {/* Rod */}
            <line x1="18" y1="58" x2="72" y2="58" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="45" y1="26" x2="45" y2="90" stroke="#fbbf24" strokeWidth="1.2" strokeDasharray="3 2" />
            <text x="22" y="108" fill="#d4d4d8" fontSize="9.5">Rod: ML²/12</text>
            {/* Disk */}
            <circle cx="132" cy="58" r="24" fill="#ffffff12" stroke="#ffffff" strokeWidth="1.8" />
            <circle cx="132" cy="58" r="2.8" fill="#fbbf24" />
            <text x="103" y="108" fill="#d4d4d8" fontSize="9.5">Disk: MR²/2</text>
            {/* Solid Sphere */}
            <circle cx="222" cy="58" r="24" fill="#ffffff14" stroke="#ffffff" strokeWidth="1.8" />
            <ellipse cx="222" cy="58" rx="24" ry="8" stroke="#a1a1aa" strokeWidth="1" strokeDasharray="3 2" />
            <line x1="222" y1="24" x2="222" y2="92" stroke="#fbbf24" strokeWidth="1.2" strokeDasharray="3 2" />
            <text x="184" y="108" fill="#d4d4d8" fontSize="9.5">Sphere: 2MR²/5</text>
          </svg>
        );

      case "damped_osc":
        return (
          <svg {...svgProps}>
            <line x1="28" y1="75" x2="258" y2="75" stroke="#71717a" strokeWidth="1.2" />
            <line x1="28" y1="120" x2="28" y2="14" stroke="#71717a" strokeWidth="1.2" />
            <text x="16" y="22" fill="#d4d4d8" fontSize="10.5">x</text>
            <text x="260" y="79" fill="#d4d4d8" fontSize="10.5">t</text>
            {/* Underdamped */}
            <path d="M 28 24 C 46 24, 52 114, 70 112 C 88 110, 96 48, 118 50 C 138 52, 148 92, 170 90 C 192 88, 206 67, 245 75" stroke="#ffffff" strokeWidth="1.8" />
            {/* Critically damped */}
            <path d="M 28 24 C 55 24, 75 72, 130 74.5 L 245 75" stroke="#34d399" strokeWidth="1.6" />
            {/* Overdamped */}
            <path d="M 28 24 C 85 26, 135 58, 245 71" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="172" y="26" fill="#ffffff" fontSize="9.5">— Underdamped</text>
            <text x="172" y="40" fill="#34d399" fontSize="9.5">— Critical (fastest)</text>
            <text x="172" y="54" fill="#fbbf24" fontSize="9.5">-- Overdamped</text>
          </svg>
        );

      case "thin_film":
        return (
          <svg {...svgProps}>
            {/* Film band */}
            <rect x="20" y="52" width="240" height="44" fill="#ffffff10" />
            <line x1="20" y1="52" x2="260" y2="52" stroke="#ffffff" strokeWidth="1.4" />
            <line x1="20" y1="96" x2="260" y2="96" stroke="#a1a1aa" strokeWidth="1.4" />
            <text x="28" y="42" fill="#a1a1aa" fontSize="10">n₁ (air)</text>
            <text x="28" y="77" fill="#ffffff" fontSize="10">n₂ (film, t)</text>
            <text x="28" y="114" fill="#a1a1aa" fontSize="10">n₃</text>
            {/* Rays */}
            <line x1="78" y1="16" x2="118" y2="52" stroke="#fbbf24" strokeWidth="1.7" />
            {/* Ray 1 reflected */}
            <line x1="118" y1="52" x2="158" y2="16" stroke="#34d399" strokeWidth="1.7" />
            <text x="159" y="23" fill="#34d399" fontSize="9.5">Ray 1 (π if n₂&gt;n₁)</text>
            {/* Refracted & Ray 2 */}
            <line x1="118" y1="52" x2="142" y2="96" stroke="#fbbf24" strokeWidth="1.5" />
            <line x1="142" y1="96" x2="166" y2="52" stroke="#fbbf24" strokeWidth="1.5" />
            <line x1="166" y1="52" x2="206" y2="16" stroke="#34d399" strokeWidth="1.7" />
            <text x="207" y="34" fill="#34d399" fontSize="9.5">Ray 2</text>
            {/* Normal */}
            <line x1="118" y1="30" x2="118" y2="108" stroke="#71717a" strokeWidth="1" strokeDasharray="3 3" />
          </svg>
        );

      case "single_slit_diffraction":
        return (
          <svg {...svgProps}>
            <line x1="22" y1="108" x2="258" y2="108" stroke="#71717a" strokeWidth="1.2" />
            <line x1="140" y1="114" x2="140" y2="14" stroke="#71717a" strokeWidth="1.1" strokeDasharray="3 3" />
            {/* Sinc^2 profile */}
            <path d="M 28 108 Q 48 98 65 108 Q 85 88 105 108 C 118 108, 126 22, 140 22 C 154 22, 162 108, 175 108 Q 195 88 215 108 Q 232 98 252 108" stroke="#ffffff" strokeWidth="2" fill="#ffffff10" />
            <text x="145" y="25" fill="#fbbf24" fontSize="10">I₀ (central max)</text>
            <text x="96" y="124" fill="#a1a1aa" fontSize="9.5">-λ/a</text>
            <text x="167" y="124" fill="#a1a1aa" fontSize="9.5">+λ/a</text>
            <text x="206" y="124" fill="#a1a1aa" fontSize="9.5">+2λ/a</text>
          </svg>
        );

      case "brewster_angle":
        return (
          <svg {...svgProps}>
            <rect x="20" y="72" width="240" height="52" fill="#ffffff0a" />
            <line x1="20" y1="72" x2="260" y2="72" stroke="#ffffff" strokeWidth="1.5" />
            <line x1="140" y1="16" x2="140" y2="124" stroke="#71717a" strokeWidth="1.1" strokeDasharray="3 3" />
            {/* Incident */}
            <line x1="65" y1="22" x2="140" y2="72" stroke="#fbbf24" strokeWidth="1.8" />
            {/* Reflected (s-pol) */}
            <line x1="140" y1="72" x2="215" y2="22" stroke="#34d399" strokeWidth="1.8" />
            <circle cx="177" cy="47" r="3" fill="#34d399" />
            <text x="184" y="34" fill="#34d399" fontSize="9.5">100% s-pol</text>
            {/* Refracted (90 deg to reflected) */}
            <line x1="140" y1="72" x2="174" y2="122" stroke="#d4d4d8" strokeWidth="1.6" />
            {/* Right angle mark */}
            <path d="M 155 62 L 163 73 L 152 81" stroke="#fbbf24" strokeWidth="1.2" />
            <text x="167" y="69" fill="#fbbf24" fontSize="9.5">90°</text>
            <text x="115" y="45" fill="#fbbf24" fontSize="10.5">θ_B</text>
            <text x="30" y="64" fill="#a1a1aa" fontSize="9.5">n₁</text>
            <text x="30" y="90" fill="#a1a1aa" fontSize="9.5">n₂</text>
          </svg>
        );

      case "electric_dipole":
        return (
          <svg {...svgProps}>
            {/* Dipole arrow */}
            <line x1="100" y1="106" x2="100" y2="54" stroke="#ffffff" strokeWidth="2.2" />
            <path d="M 100 54 L 96 62 M 100 54 L 104 62" stroke="#ffffff" strokeWidth="2" />
            <circle cx="100" cy="106" r="4" fill="#f87171" />
            <circle cx="100" cy="54" r="4" fill="#34d399" />
            <text x="74" y="110" fill="#f87171" fontSize="10">-q</text>
            <text x="72" y="58" fill="#34d399" fontSize="10">+q</text>
            <text x="86" y="84" fill="#ffffff" fontSize="11" fontStyle="italic">p</text>
            {/* Vector r to P */}
            <line x1="100" y1="80" x2="195" y2="42" stroke="#a1a1aa" strokeWidth="1.4" strokeDasharray="3 2" />
            <circle cx="195" cy="42" r="3.2" fill="#ffffff" />
            <path d="M 100 50 A 28 28 0 0 1 124 69" stroke="#fbbf24" strokeWidth="1.3" />
            <text x="116" y="53" fill="#fbbf24" fontSize="10.5">θ</text>
            {/* Er and Etheta */}
            <line x1="195" y1="42" x2="232" y2="27" stroke="#34d399" strokeWidth="1.8" />
            <text x="234" y="28" fill="#34d399" fontSize="10">E_r</text>
            <line x1="195" y1="42" x2="210" y2="78" stroke="#fbbf24" strokeWidth="1.8" />
            <text x="215" y="79" fill="#fbbf24" fontSize="10">E_θ</text>
          </svg>
        );

      case "dielectric_boundary":
        return (
          <svg {...svgProps}>
            <rect x="20" y="68" width="240" height="56" fill="#ffffff0c" />
            <line x1="20" y1="68" x2="260" y2="68" stroke="#ffffff" strokeWidth="1.6" />
            <line x1="140" y1="14" x2="140" y2="124" stroke="#71717a" strokeWidth="1.1" strokeDasharray="3 3" />
            {/* Incoming D1 */}
            <line x1="95" y1="22" x2="140" y2="68" stroke="#34d399" strokeWidth="2" />
            {/* Outgoing D2 (larger angle if eps2 > eps1) */}
            <line x1="140" y1="68" x2="218" y2="108" stroke="#fbbf24" strokeWidth="2" />
            <text x="122" y="38" fill="#34d399" fontSize="10">θ₁</text>
            <text x="155" y="102" fill="#fbbf24" fontSize="10">θ₂</text>
            <text x="30" y="42" fill="#d4d4d8" fontSize="10.5">ε₁</text>
            <text x="30" y="96" fill="#d4d4d8" fontSize="10.5">ε₂ &gt; ε₁</text>
            <text x="166" y="42" fill="#a1a1aa" fontSize="9.5">E₁∥ = E₂∥</text>
            <text x="166" y="56" fill="#a1a1aa" fontSize="9.5">D₁⊥ = D₂⊥</text>
          </svg>
        );

      case "magnetic_dipole_loop":
        return (
          <svg {...svgProps}>
            {/* Loop in perspective */}
            <ellipse cx="95" cy="70" rx="22" ry="44" stroke="#ffffff" strokeWidth="2" fill="#ffffff08" />
            <line x1="95" y1="70" x2="95" y2="26" stroke="#fbbf24" strokeWidth="1.2" strokeDasharray="2 2" />
            <text x="82" y="48" fill="#fbbf24" fontSize="10.5">R</text>
            {/* Axis z */}
            <line x1="55" y1="70" x2="245" y2="70" stroke="#71717a" strokeWidth="1.2" />
            <circle cx="195" cy="70" r="3.5" fill="#34d399" />
            {/* B vector */}
            <line x1="195" y1="70" x2="238" y2="70" stroke="#34d399" strokeWidth="2.2" />
            <path d="M 238 70 L 230 66 M 238 70 L 230 74" stroke="#34d399" strokeWidth="1.8" />
            <text x="220" y="58" fill="#34d399" fontSize="11">B(z)</text>
            <text x="145" y="84" fill="#a1a1aa" fontSize="10">z</text>
            <text x="64" y="122" fill="#d4d4d8" fontSize="10">Current I</text>
          </svg>
        );

      case "lcr_resonance":
        return (
          <svg {...svgProps}>
            <line x1="30" y1="112" x2="255" y2="112" stroke="#71717a" strokeWidth="1.2" />
            <line x1="30" y1="112" x2="30" y2="14" stroke="#71717a" strokeWidth="1.2" />
            <text x="14" y="24" fill="#d4d4d8" fontSize="10.5">I</text>
            <text x="256" y="116" fill="#d4d4d8" fontSize="10.5">ω</text>
            {/* Resonance peak */}
            <path d="M 38 109 C 80 107, 108 98, 124 55 C 132 32, 136 24, 140 24 C 144 24, 148 32, 156 55 C 172 98, 200 107, 245 109" stroke="#ffffff" strokeWidth="2" fill="#ffffff0e" />
            {/* w0 */}
            <line x1="140" y1="24" x2="140" y2="112" stroke="#fbbf24" strokeWidth="1.2" strokeDasharray="3 3" />
            <text x="133" y="126" fill="#fbbf24" fontSize="10.5">ω₀</text>
            {/* FWHM */}
            <line x1="118" y1="62" x2="162" y2="62" stroke="#34d399" strokeWidth="1.6" />
            <text x="168" y="65" fill="#34d399" fontSize="9.5">Δω = R/L (I₀/√2)</text>
          </svg>
        );

      case "thermo_square":
        return (
          <svg {...svgProps}>
            {/* Square */}
            <rect x="92" y="28" width="96" height="78" rx="4" fill="#ffffff06" stroke="#ffffff" strokeWidth="1.6" />
            {/* Diagonal arrows pointing down-left (S->T) and down-right (V->P) */}
            <line x1="100" y1="36" x2="180" y2="98" stroke="#fbbf24" strokeWidth="1.2" strokeDasharray="3 2" />
            <path d="M 180 98 L 172 97 M 180 98 L 178 90" stroke="#fbbf24" strokeWidth="1.3" />
            <line x1="180" y1="36" x2="100" y2="98" stroke="#34d399" strokeWidth="1.2" strokeDasharray="3 2" />
            <path d="M 100 98 L 108 97 M 100 98 L 102 90" stroke="#34d399" strokeWidth="1.3" />
            {/* Corners: S, V top; P, T bottom */}
            <text x="76" y="33" fill="#ffffff" fontSize="12" fontWeight="bold">S</text>
            <text x="193" y="33" fill="#ffffff" fontSize="12" fontWeight="bold">V</text>
            <text x="76" y="111" fill="#ffffff" fontSize="12" fontWeight="bold">P</text>
            <text x="193" y="111" fill="#ffffff" fontSize="12" fontWeight="bold">T</text>
            {/* Potentials on edges: U top, F right, G bottom, H left */}
            <text x="135" y="21" fill="#fbbf24" fontSize="12" fontWeight="bold">U</text>
            <text x="195" y="72" fill="#fbbf24" fontSize="12" fontWeight="bold">F</text>
            <text x="135" y="123" fill="#fbbf24" fontSize="12" fontWeight="bold">G</text>
            <text x="74" y="72" fill="#fbbf24" fontSize="12" fontWeight="bold">H</text>
            <text x="8" y="68" fill="#71717a" fontSize="8.5">Away from arrow = -</text>
          </svg>
        );

      case "carnot_pv_ts":
        return (
          <svg {...svgProps}>
            {/* P-V on left */}
            <line x1="22" y1="108" x2="122" y2="108" stroke="#71717a" strokeWidth="1.2" />
            <line x1="22" y1="108" x2="22" y2="18" stroke="#71717a" strokeWidth="1.2" />
            <text x="12" y="24" fill="#d4d4d8" fontSize="10">P</text>
            <text x="124" y="111" fill="#d4d4d8" fontSize="10">V</text>
            <path d="M 42 36 Q 66 44 92 52 Q 100 72 110 90 Q 82 84 56 76 Q 48 56 42 36 Z" fill="#ffffff10" stroke="#ffffff" strokeWidth="1.6" />
            <text x="58" y="36" fill="#fbbf24" fontSize="9">T_H</text>
            <text x="72" y="99" fill="#34d399" fontSize="9">T_C</text>
            {/* T-S on right */}
            <line x1="158" y1="108" x2="258" y2="108" stroke="#71717a" strokeWidth="1.2" />
            <line x1="158" y1="108" x2="158" y2="18" stroke="#71717a" strokeWidth="1.2" />
            <text x="148" y="24" fill="#d4d4d8" fontSize="10">T</text>
            <text x="260" y="111" fill="#d4d4d8" fontSize="10">S</text>
            <rect x="180" y="36" width="58" height="46" fill="#ffffff12" stroke="#ffffff" strokeWidth="1.6" />
            <text x="163" y="40" fill="#fbbf24" fontSize="8.5">T_H</text>
            <text x="163" y="84" fill="#34d399" fontSize="8.5">T_C</text>
            <text x="188" y="63" fill="#d4d4d8" fontSize="9">W = Area</text>
          </svg>
        );

      case "quantum_distributions":
        return (
          <svg {...svgProps}>
            <line x1="34" y1="112" x2="256" y2="112" stroke="#71717a" strokeWidth="1.2" />
            <line x1="34" y1="112" x2="34" y2="16" stroke="#71717a" strokeWidth="1.2" />
            <text x="14" y="24" fill="#d4d4d8" fontSize="10">f(E)</text>
            <text x="258" y="115" fill="#d4d4d8" fontSize="10">E</text>
            {/* FD at T=0 step */}
            <path d="M 34 42 L 136 42 L 136 112" stroke="#ffffff" strokeWidth="1.8" />
            {/* FD at T>0 smooth */}
            <path d="M 34 42 C 102 42, 120 46, 136 77 C 152 108, 170 111, 245 112" stroke="#34d399" strokeWidth="1.6" strokeDasharray="4 2" />
            {/* BE diverging at mu */}
            <path d="M 142 18 C 148 56, 168 92, 245 107" stroke="#fbbf24" strokeWidth="1.5" />
            <text x="131" y="126" fill="#ffffff" fontSize="9.5">E_F</text>
            <text x="174" y="26" fill="#ffffff" fontSize="9">— FD (T=0)</text>
            <text x="174" y="39" fill="#34d399" fontSize="9">-- FD (T&gt;0)</text>
            <text x="174" y="52" fill="#fbbf24" fontSize="9">— BE (E&gt;μ)</text>
          </svg>
        );

      case "compton_scattering":
        return (
          <svg {...svgProps}>
            {/* Incoming photon */}
            <path d="M 24 68 Q 32 60 40 68 T 56 68 T 72 68 T 88 68 T 104 68" stroke="#fbbf24" strokeWidth="1.8" />
            <text x="34" y="54" fill="#fbbf24" fontSize="10">λ (incident)</text>
            {/* Target electron */}
            <circle cx="118" cy="68" r="5" fill="#ffffff" />
            <line x1="118" y1="68" x2="236" y2="68" stroke="#71717a" strokeWidth="1" strokeDasharray="3 3" />
            {/* Scattered photon */}
            <line x1="122" y1="65" x2="214" y2="24" stroke="#34d399" strokeWidth="1.8" />
            <text x="184" y="20" fill="#34d399" fontSize="10">λ&apos; &gt; λ</text>
            <path d="M 152 68 A 34 34 0 0 0 148 54" stroke="#34d399" strokeWidth="1.3" />
            <text x="157" y="60" fill="#34d399" fontSize="10">θ</text>
            {/* Recoil electron */}
            <line x1="122" y1="71" x2="196" y2="112" stroke="#d4d4d8" strokeWidth="1.6" />
            <text x="199" y="116" fill="#d4d4d8" fontSize="9.5">e⁻ recoil (φ)</text>
          </svg>
        );

      case "infinite_well":
        return (
          <svg {...svgProps}>
            {/* Walls */}
            <line x1="65" y1="16" x2="65" y2="115" stroke="#ffffff" strokeWidth="2.2" />
            <line x1="215" y1="16" x2="215" y2="115" stroke="#ffffff" strokeWidth="2.2" />
            <line x1="65" y1="115" x2="215" y2="115" stroke="#ffffff" strokeWidth="2" />
            <text x="58" y="128" fill="#a1a1aa" fontSize="10">0</text>
            <text x="212" y="128" fill="#a1a1aa" fontSize="10">L</text>
            <text x="22" y="34" fill="#71717a" fontSize="9.5">V = ∞</text>
            {/* n=1 */}
            <line x1="65" y1="100" x2="215" y2="100" stroke="#71717a" strokeWidth="0.9" strokeDasharray="3 3" />
            <path d="M 65 100 Q 140 72 215 100" stroke="#34d399" strokeWidth="1.8" />
            <text x="222" y="103" fill="#34d399" fontSize="9.5">n=1 (E₁)</text>
            {/* n=2 */}
            <line x1="65" y1="68" x2="215" y2="68" stroke="#71717a" strokeWidth="0.9" strokeDasharray="3 3" />
            <path d="M 65 68 Q 102.5 46 140 68 Q 177.5 90 215 68" stroke="#fbbf24" strokeWidth="1.8" />
            <text x="222" y="71" fill="#fbbf24" fontSize="9.5">n=2 (4E₁)</text>
            {/* n=3 */}
            <line x1="65" y1="34" x2="215" y2="34" stroke="#71717a" strokeWidth="0.9" strokeDasharray="3 3" />
            <path d="M 65 34 Q 90 18 115 34 Q 140 50 165 34 Q 190 18 215 34" stroke="#ffffff" strokeWidth="1.6" />
            <text x="222" y="37" fill="#ffffff" fontSize="9.5">n=3 (9E₁)</text>
          </svg>
        );

      case "tunneling_barrier":
        return (
          <svg {...svgProps}>
            {/* Barrier */}
            <rect x="115" y="28" width="54" height="86" fill="#ffffff12" stroke="#a1a1aa" strokeWidth="1.5" />
            <line x1="20" y1="114" x2="260" y2="114" stroke="#71717a" strokeWidth="1.2" />
            <text x="131" y="22" fill="#d4d4d8" fontSize="10">V₀</text>
            <text x="138" y="128" fill="#a1a1aa" fontSize="9.5">a</text>
            {/* Energy line E < V0 */}
            <line x1="20" y1="70" x2="260" y2="70" stroke="#71717a" strokeWidth="1" strokeDasharray="3 3" />
            <text x="24" y="64" fill="#fbbf24" fontSize="9.5">E &lt; V₀</text>
            {/* Incident wave */}
            <path d="M 24 70 Q 36 48 48 70 T 72 70 T 96 70 T 115 56" stroke="#ffffff" strokeWidth="1.8" />
            {/* Exponential decay inside */}
            <path d="M 115 56 C 132 62, 148 66, 169 67" stroke="#fbbf24" strokeWidth="2" />
            {/* Transmitted wave */}
            <path d="M 169 67 Q 181 63 193 70 T 217 70 T 241 70 T 256 70" stroke="#34d399" strokeWidth="1.8" />
            <text x="184" y="54" fill="#34d399" fontSize="9.5">T ≈ e⁻²ᵏᵃ</text>
          </svg>
        );

      case "cubic_lattices":
        return (
          <svg {...svgProps}>
            {/* SC */}
            <rect x="24" y="34" width="46" height="46" stroke="#a1a1aa" strokeWidth="1.2" />
            {[
              [24, 34], [70, 34], [24, 80], [70, 80],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="4" fill="#ffffff" />
            ))}
            <text x="27" y="102" fill="#d4d4d8" fontSize="10" fontWeight="bold">SC (Z=1)</text>
            <text x="28" y="116" fill="#71717a" fontSize="9">52% APF</text>
            {/* BCC */}
            <rect x="117" y="34" width="46" height="46" stroke="#a1a1aa" strokeWidth="1.2" />
            {[
              [117, 34], [163, 34], [117, 80], [163, 80],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="4" fill="#ffffff" />
            ))}
            <circle cx="140" cy="57" r="4.8" fill="#fbbf24" />
            <text x="116" y="102" fill="#d4d4d8" fontSize="10" fontWeight="bold">BCC (Z=2)</text>
            <text x="120" y="116" fill="#71717a" fontSize="9">68% APF</text>
            {/* FCC */}
            <rect x="210" y="34" width="46" height="46" stroke="#a1a1aa" strokeWidth="1.2" />
            {[
              [210, 34], [256, 34], [210, 80], [256, 80],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="4" fill="#ffffff" />
            ))}
            {[
              [233, 34], [233, 80], [210, 57], [256, 57], [233, 57],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="3.4" fill="#34d399" />
            ))}
            <text x="209" y="102" fill="#d4d4d8" fontSize="10" fontWeight="bold">FCC (Z=4)</text>
            <text x="213" y="116" fill="#71717a" fontSize="9">74% APF</text>
          </svg>
        );

      case "bragg_diffraction":
        return (
          <svg {...svgProps}>
            {/* Lattice planes */}
            <line x1="30" y1="62" x2="250" y2="62" stroke="#71717a" strokeWidth="1.2" strokeDasharray="4 3" />
            <line x1="30" y1="104" x2="250" y2="104" stroke="#71717a" strokeWidth="1.2" strokeDasharray="4 3" />
            {[60, 110, 160, 210].map((x) => (
              <g key={x}>
                <circle cx={x} cy="62" r="3" fill="#d4d4d8" />
                <circle cx={x} cy="104" r="3" fill="#d4d4d8" />
              </g>
            ))}
            {/* Ray 1 */}
            <line x1="48" y1="22" x2="110" y2="62" stroke="#ffffff" strokeWidth="1.7" />
            <line x1="110" y1="62" x2="172" y2="22" stroke="#ffffff" strokeWidth="1.7" />
            {/* Ray 2 */}
            <line x1="88" y1="56" x2="160" y2="104" stroke="#fbbf24" strokeWidth="1.7" />
            <line x1="160" y1="104" x2="232" y2="56" stroke="#fbbf24" strokeWidth="1.7" />
            {/* Spacing d */}
            <line x1="40" y1="62" x2="40" y2="104" stroke="#34d399" strokeWidth="1.4" />
            <text x="24" y="86" fill="#34d399" fontSize="10.5">d</text>
            <text x="78" y="58" fill="#fbbf24" fontSize="10">θ</text>
            <text x="112" y="124" fill="#d4d4d8" fontSize="10">ΔL = 2d sinθ = nλ</text>
          </svg>
        );

      case "zener_regulator":
        return (
          <svg {...svgProps}>
            {/* Input Vin */}
            <text x="16" y="44" fill="#d4d4d8" fontSize="10.5">V_in</text>
            <line x1="42" y1="40" x2="72" y2="40" stroke="#ffffff" strokeWidth="1.6" />
            {/* Series Resistor Rs */}
            <rect x="72" y="33" width="38" height="14" rx="2" stroke="#ffffff" strokeWidth="1.5" fill="#18181b" />
            <text x="84" y="27" fill="#a1a1aa" fontSize="9.5">R_s</text>
            <line x1="110" y1="40" x2="224" y2="40" stroke="#ffffff" strokeWidth="1.6" />
            {/* Zener Diode (reverse biased, cathode up) */}
            <line x1="150" y1="40" x2="150" y2="106" stroke="#fbbf24" strokeWidth="1.5" />
            <polygon points="142,78 158,78 150,64" fill="#fbbf24" />
            <path d="M 140 60 L 143 64 L 157 64 L 160 68" stroke="#fbbf24" strokeWidth="1.6" />
            <text x="162" y="74" fill="#fbbf24" fontSize="9.5">V_Z</text>
            {/* Load RL */}
            <line x1="210" y1="40" x2="210" y2="56" stroke="#ffffff" strokeWidth="1.5" />
            <rect x="203" y="56" width="14" height="34" rx="2" stroke="#34d399" strokeWidth="1.5" fill="#18181b" />
            <line x1="210" y1="90" x2="210" y2="106" stroke="#ffffff" strokeWidth="1.5" />
            <text x="223" y="76" fill="#34d399" fontSize="9.5">R_L (V_o)</text>
            {/* Ground rail */}
            <line x1="42" y1="106" x2="224" y2="106" stroke="#71717a" strokeWidth="1.5" />
            <text x="110" y="122" fill="#a1a1aa" fontSize="9.5">I_s = I_Z + I_L</text>
          </svg>
        );

      case "opamp_inverting":
        return (
          <svg {...svgProps}>
            {/* Input + R1 */}
            <text x="14" y="59" fill="#d4d4d8" fontSize="10">V_i</text>
            <line x1="34" y1="55" x2="54" y2="55" stroke="#ffffff" strokeWidth="1.5" />
            <rect x="54" y="48" width="32" height="14" rx="2" stroke="#ffffff" strokeWidth="1.4" fill="#18181b" />
            <text x="64" y="43" fill="#a1a1aa" fontSize="9.5">R₁</text>
            <line x1="86" y1="55" x2="128" y2="55" stroke="#ffffff" strokeWidth="1.5" />
            {/* Virtual ground dot */}
            <circle cx="106" cy="55" r="3" fill="#fbbf24" />
            <text x="90" y="74" fill="#fbbf24" fontSize="8.5">V₋ = 0</text>
            {/* Feedback Rf */}
            <line x1="106" y1="55" x2="106" y2="22" stroke="#34d399" strokeWidth="1.4" />
            <line x1="106" y1="22" x2="140" y2="22" stroke="#34d399" strokeWidth="1.4" />
            <rect x="140" y="15" width="34" height="14" rx="2" stroke="#34d399" strokeWidth="1.4" fill="#18181b" />
            <text x="152" y="12" fill="#34d399" fontSize="9.5">R_f</text>
            <line x1="174" y1="22" x2="212" y2="22" stroke="#34d399" strokeWidth="1.4" />
            <line x1="212" y1="22" x2="212" y2="68" stroke="#34d399" strokeWidth="1.4" />
            {/* Op-amp triangle */}
            <polygon points="128,42 128,94 188,68" fill="#ffffff0a" stroke="#ffffff" strokeWidth="1.7" />
            <text x="134" y="59" fill="#ffffff" fontSize="11">−</text>
            <text x="134" y="84" fill="#ffffff" fontSize="11">+</text>
            {/* Ground on + */}
            <line x1="128" y1="80" x2="106" y2="80" stroke="#a1a1aa" strokeWidth="1.4" />
            <line x1="106" y1="80" x2="106" y2="104" stroke="#a1a1aa" strokeWidth="1.4" />
            <line x1="97" y1="104" x2="115" y2="104" stroke="#a1a1aa" strokeWidth="1.5" />
            <line x1="100" y1="109" x2="112" y2="109" stroke="#a1a1aa" strokeWidth="1.3" />
            {/* Output */}
            <line x1="188" y1="68" x2="236" y2="68" stroke="#ffffff" strokeWidth="1.6" />
            <text x="240" y="72" fill="#ffffff" fontSize="10.5">V_o</text>
          </svg>
        );

      default:
        return null;
    }
  };

  return <div className={wrapClass}>{renderGraphic()}</div>;
}
