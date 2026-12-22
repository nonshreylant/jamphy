"use client";

/**
 * Minimal, pure-monochrome textbook SVG physics figures for Jamphy.
 * Strictly white/zinc strokes with generous spacing so labels never overlap.
 */
export default function FormulaDiagram({ type, compact = false }) {
  if (!type) return null;

  const wrapClass = compact
    ? "w-full rounded-xl bg-white/[0.02] border border-white/[0.06] p-2.5 flex items-center justify-center"
    : "w-full sm:w-56 shrink-0 rounded-xl bg-white/[0.02] border border-white/[0.07] p-3 flex items-center justify-center";

  const svgProps = {
    viewBox: "0 0 240 130",
    className: "w-full max-w-[230px] h-auto",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
  };

  const renderGraphic = () => {
    switch (type) {
      case "spherical_coords":
        return (
          <svg {...svgProps}>
            <line x1="105" y1="88" x2="105" y2="14" stroke="#71717a" strokeWidth="1.2" />
            <line x1="105" y1="88" x2="205" y2="88" stroke="#71717a" strokeWidth="1.2" />
            <line x1="105" y1="88" x2="55" y2="120" stroke="#71717a" strokeWidth="1.2" />
            <text x="110" y="20" fill="#a1a1aa" fontSize="10" fontStyle="italic">z</text>
            <text x="208" y="91" fill="#a1a1aa" fontSize="10" fontStyle="italic">y</text>
            <text x="45" y="122" fill="#a1a1aa" fontSize="10" fontStyle="italic">x</text>
            <line x1="105" y1="88" x2="170" y2="34" stroke="#ffffff" strokeWidth="1.6" />
            <circle cx="170" cy="34" r="3" fill="#ffffff" />
            <line x1="170" y1="34" x2="170" y2="102" stroke="#52525b" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="105" y1="88" x2="170" y2="102" stroke="#52525b" strokeWidth="1" strokeDasharray="3 3" />
            <path d="M 105 58 A 30 30 0 0 1 127 69" stroke="#d4d4d8" strokeWidth="1.2" />
            <text x="115" y="54" fill="#e4e4e7" fontSize="10">θ</text>
            <path d="M 84 101 A 26 16 0 0 0 134 94" stroke="#d4d4d8" strokeWidth="1.2" />
            <text x="104" y="114" fill="#e4e4e7" fontSize="10">φ</text>
            <text x="134" y="53" fill="#ffffff" fontSize="10" fontStyle="italic">r</text>
          </svg>
        );

      case "contour_residue":
        return (
          <svg {...svgProps}>
            <line x1="24" y1="88" x2="216" y2="88" stroke="#52525b" strokeWidth="1.2" />
            <line x1="120" y1="118" x2="120" y2="14" stroke="#52525b" strokeWidth="1.2" />
            <path d="M 54 88 A 66 64 0 0 1 186 88 Z" fill="#ffffff07" stroke="#e4e4e7" strokeWidth="1.5" />
            <text x="188" y="42" fill="#e4e4e7" fontSize="10.5" fontStyle="italic">C</text>
            <text x="90" y="60" fill="#ffffff" fontSize="12">×</text>
            <text x="100" y="56" fill="#a1a1aa" fontSize="9.5">z₁</text>
            <text x="142" y="66" fill="#ffffff" fontSize="12">×</text>
            <text x="152" y="62" fill="#a1a1aa" fontSize="9.5">z₂</text>
            <text x="198" y="101" fill="#71717a" fontSize="9">Re</text>
            <text x="125" y="21" fill="#71717a" fontSize="9">Im</text>
          </svg>
        );

      case "polar_coords":
        return (
          <svg {...svgProps}>
            <line x1="42" y1="104" x2="206" y2="104" stroke="#52525b" strokeWidth="1.2" />
            <line x1="42" y1="104" x2="42" y2="16" stroke="#52525b" strokeWidth="1.2" />
            <line x1="42" y1="104" x2="146" y2="52" stroke="#e4e4e7" strokeWidth="1.5" />
            <circle cx="146" cy="52" r="3" fill="#ffffff" />
            <path d="M 78 104 A 36 36 0 0 0 74 88" stroke="#a1a1aa" strokeWidth="1.2" />
            <text x="84" y="96" fill="#d4d4d8" fontSize="10">θ</text>
            <text x="90" y="71" fill="#d4d4d8" fontSize="10" fontStyle="italic">r</text>
            {/* r-hat */}
            <line x1="146" y1="52" x2="184" y2="33" stroke="#ffffff" strokeWidth="1.6" />
            <text x="190" y="34" fill="#ffffff" fontSize="10">r̂</text>
            {/* theta-hat */}
            <line x1="146" y1="52" x2="128" y2="18" stroke="#a1a1aa" strokeWidth="1.6" />
            <text x="114" y="22" fill="#d4d4d8" fontSize="10">θ̂</text>
          </svg>
        );

      case "incline_wedge":
        return (
          <svg {...svgProps}>
            <polygon points="36,108 204,108 204,30" fill="#ffffff06" stroke="#71717a" strokeWidth="1.3" />
            <path d="M 72 108 A 36 36 0 0 0 68 93" stroke="#a1a1aa" strokeWidth="1.1" />
            <text x="79" y="102" fill="#d4d4d8" fontSize="10">θ</text>
            <g transform="translate(132,63) rotate(-24.8)">
              <rect x="-15" y="-12" width="30" height="20" rx="2" fill="#18181b" stroke="#ffffff" strokeWidth="1.4" />
              <line x1="0" y1="-12" x2="0" y2="-38" stroke="#ffffff" strokeWidth="1.4" />
              <text x="6" y="-30" fill="#e4e4e7" fontSize="9.5">N</text>
              <line x1="15" y1="4" x2="38" y2="4" stroke="#a1a1aa" strokeWidth="1.3" />
              <text x="30" y="-2" fill="#a1a1aa" fontSize="9.5">f</text>
            </g>
            <line x1="132" y1="63" x2="132" y2="100" stroke="#a1a1aa" strokeWidth="1.2" strokeDasharray="3 2" />
            <text x="137" y="99" fill="#a1a1aa" fontSize="9.5">mg</text>
          </svg>
        );

      case "effective_potential":
        return (
          <svg {...svgProps}>
            <line x1="34" y1="114" x2="34" y2="14" stroke="#52525b" strokeWidth="1.2" />
            <line x1="26" y1="58" x2="218" y2="58" stroke="#52525b" strokeWidth="1.2" />
            <text x="10" y="22" fill="#a1a1aa" fontSize="9.5">V_eff</text>
            <text x="222" y="61" fill="#a1a1aa" fontSize="10" fontStyle="italic">r</text>
            <path d="M 48 16 C 58 76, 80 104, 110 100 C 144 96, 170 68, 214 62" stroke="#ffffff" strokeWidth="1.6" />
            <line x1="68" y1="84" x2="158" y2="84" stroke="#a1a1aa" strokeWidth="1.1" strokeDasharray="3 3" />
            <text x="164" y="87" fill="#a1a1aa" fontSize="9">E &lt; 0</text>
            <circle cx="105" cy="100" r="2.8" fill="#ffffff" />
            <text x="98" y="118" fill="#d4d4d8" fontSize="9.5">r₀</text>
          </svg>
        );

      case "moments_inertia":
        return (
          <svg {...svgProps}>
            {/* Rod */}
            <line x1="20" y1="56" x2="66" y2="56" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="43" y1="26" x2="43" y2="86" stroke="#71717a" strokeWidth="1.1" strokeDasharray="3 2" />
            <text x="33" y="106" fill="#a1a1aa" fontSize="9.5">Rod</text>
            {/* Disk */}
            <circle cx="120" cy="56" r="22" fill="#ffffff0a" stroke="#ffffff" strokeWidth="1.5" />
            <circle cx="120" cy="56" r="2.2" fill="#ffffff" />
            <text x="109" y="106" fill="#a1a1aa" fontSize="9.5">Disk</text>
            {/* Sphere */}
            <circle cx="196" cy="56" r="22" fill="#ffffff0c" stroke="#ffffff" strokeWidth="1.5" />
            <ellipse cx="196" cy="56" rx="22" ry="7" stroke="#71717a" strokeWidth="1" strokeDasharray="3 2" />
            <line x1="196" y1="26" x2="196" y2="86" stroke="#71717a" strokeWidth="1.1" strokeDasharray="3 2" />
            <text x="179" y="106" fill="#a1a1aa" fontSize="9.5">Sphere</text>
          </svg>
        );

      case "damped_osc":
        return (
          <svg {...svgProps}>
            <line x1="24" y1="70" x2="218" y2="70" stroke="#52525b" strokeWidth="1.1" />
            <line x1="24" y1="112" x2="24" y2="16" stroke="#52525b" strokeWidth="1.1" />
            <text x="13" y="22" fill="#a1a1aa" fontSize="9.5">x</text>
            <text x="222" y="73" fill="#a1a1aa" fontSize="9.5">t</text>
            {/* Underdamped */}
            <path d="M 24 24 C 40 24, 46 106, 62 104 C 78 102, 86 46, 104 48 C 122 50, 130 86, 150 84 C 168 82, 180 65, 210 70" stroke="#ffffff" strokeWidth="1.6" />
            {/* Critical */}
            <path d="M 24 24 C 50 24, 68 68, 120 69.5 L 210 70" stroke="#a1a1aa" strokeWidth="1.3" strokeDasharray="4 3" />
            <text x="148" y="26" fill="#e4e4e7" fontSize="9">— under</text>
            <text x="148" y="40" fill="#a1a1aa" fontSize="9">-- critical</text>
          </svg>
        );

      case "thin_film":
        return (
          <svg {...svgProps}>
            <rect x="20" y="50" width="200" height="40" fill="#ffffff08" />
            <line x1="20" y1="50" x2="220" y2="50" stroke="#e4e4e7" strokeWidth="1.2" />
            <line x1="20" y1="90" x2="220" y2="90" stroke="#71717a" strokeWidth="1.2" />
            <text x="26" y="41" fill="#71717a" fontSize="9.5">n₁</text>
            <text x="26" y="74" fill="#d4d4d8" fontSize="9.5">n₂ (t)</text>
            <text x="26" y="108" fill="#71717a" fontSize="9.5">n₃</text>
            <line x1="70" y1="16" x2="106" y2="50" stroke="#ffffff" strokeWidth="1.5" />
            <line x1="106" y1="50" x2="142" y2="16" stroke="#d4d4d8" strokeWidth="1.4" />
            <line x1="106" y1="50" x2="128" y2="90" stroke="#a1a1aa" strokeWidth="1.3" />
            <line x1="128" y1="90" x2="150" y2="50" stroke="#a1a1aa" strokeWidth="1.3" />
            <line x1="150" y1="50" x2="186" y2="16" stroke="#d4d4d8" strokeWidth="1.4" />
          </svg>
        );

      case "single_slit_diffraction":
        return (
          <svg {...svgProps}>
            <line x1="20" y1="102" x2="220" y2="102" stroke="#52525b" strokeWidth="1.1" />
            <line x1="120" y1="108" x2="120" y2="14" stroke="#52525b" strokeWidth="1" strokeDasharray="3 3" />
            <path d="M 26 102 Q 44 94 58 102 Q 74 86 90 102 C 102 102, 108 24, 120 24 C 132 24, 138 102, 150 102 Q 166 86 182 102 Q 196 94 214 102" stroke="#ffffff" strokeWidth="1.6" fill="#ffffff0a" />
            <text x="126" y="28" fill="#d4d4d8" fontSize="9.5">I₀</text>
            <text x="80" y="117" fill="#71717a" fontSize="9">-λ/a</text>
            <text x="142" y="117" fill="#71717a" fontSize="9">+λ/a</text>
          </svg>
        );

      case "brewster_angle":
        return (
          <svg {...svgProps}>
            <rect x="20" y="68" width="200" height="48" fill="#ffffff07" />
            <line x1="20" y1="68" x2="220" y2="68" stroke="#e4e4e7" strokeWidth="1.3" />
            <line x1="120" y1="14" x2="120" y2="118" stroke="#52525b" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="56" y1="22" x2="120" y2="68" stroke="#ffffff" strokeWidth="1.5" />
            <line x1="120" y1="68" x2="184" y2="22" stroke="#ffffff" strokeWidth="1.5" />
            <line x1="120" y1="68" x2="152" y2="114" stroke="#a1a1aa" strokeWidth="1.4" />
            <path d="M 134 58 L 141 68 L 131 76" stroke="#a1a1aa" strokeWidth="1.1" />
            <text x="144" y="64" fill="#d4d4d8" fontSize="9">90°</text>
            <text x="97" y="42" fill="#d4d4d8" fontSize="9.5">θ_B</text>
          </svg>
        );

      case "electric_dipole":
        return (
          <svg {...svgProps}>
            <line x1="82" y1="100" x2="82" y2="48" stroke="#ffffff" strokeWidth="1.8" />
            <circle cx="82" cy="100" r="3.2" fill="#71717a" />
            <circle cx="82" cy="48" r="3.2" fill="#ffffff" />
            <text x="58" y="103" fill="#a1a1aa" fontSize="9.5">-q</text>
            <text x="56" y="51" fill="#e4e4e7" fontSize="9.5">+q</text>
            <line x1="82" y1="74" x2="168" y2="40" stroke="#71717a" strokeWidth="1.2" strokeDasharray="3 2" />
            <circle cx="168" cy="40" r="2.8" fill="#ffffff" />
            <text x="94" y="52" fill="#d4d4d8" fontSize="9.5">θ</text>
            <line x1="168" y1="40" x2="202" y2="26" stroke="#ffffff" strokeWidth="1.5" />
            <text x="204" y="28" fill="#e4e4e7" fontSize="9.5">E_r</text>
            <line x1="168" y1="40" x2="181" y2="72" stroke="#a1a1aa" strokeWidth="1.5" />
            <text x="186" y="74" fill="#a1a1aa" fontSize="9.5">E_θ</text>
          </svg>
        );

      case "dielectric_boundary":
        return (
          <svg {...svgProps}>
            <rect x="20" y="64" width="200" height="52" fill="#ffffff08" />
            <line x1="20" y1="64" x2="220" y2="64" stroke="#e4e4e7" strokeWidth="1.3" />
            <line x1="120" y1="14" x2="120" y2="116" stroke="#52525b" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="82" y1="22" x2="120" y2="64" stroke="#ffffff" strokeWidth="1.6" />
            <line x1="120" y1="64" x2="190" y2="100" stroke="#d4d4d8" strokeWidth="1.6" />
            <text x="103" y="38" fill="#d4d4d8" fontSize="9.5">θ₁</text>
            <text x="134" y="96" fill="#d4d4d8" fontSize="9.5">θ₂</text>
            <text x="28" y="42" fill="#a1a1aa" fontSize="10">ε₁</text>
            <text x="28" y="94" fill="#a1a1aa" fontSize="10">ε₂</text>
          </svg>
        );

      case "lcr_resonance":
        return (
          <svg {...svgProps}>
            <line x1="26" y1="106" x2="216" y2="106" stroke="#52525b" strokeWidth="1.1" />
            <line x1="26" y1="106" x2="26" y2="16" stroke="#52525b" strokeWidth="1.1" />
            <path d="M 34 103 C 70 101, 94 92, 108 52 C 114 32, 117 24, 120 24 C 123 24, 126 32, 132 52 C 146 92, 170 101, 208 103" stroke="#ffffff" strokeWidth="1.6" fill="#ffffff0a" />
            <line x1="120" y1="24" x2="120" y2="106" stroke="#71717a" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="102" y1="60" x2="138" y2="60" stroke="#d4d4d8" strokeWidth="1.3" />
            <text x="114" y="120" fill="#e4e4e7" fontSize="9.5">ω₀</text>
            <text x="145" y="63" fill="#a1a1aa" fontSize="9">Δω = R/L</text>
          </svg>
        );

      case "thermo_square":
        return (
          <svg {...svgProps}>
            <rect x="78" y="28" width="84" height="72" rx="3" fill="#ffffff06" stroke="#e4e4e7" strokeWidth="1.4" />
            <line x1="86" y1="36" x2="154" y2="92" stroke="#71717a" strokeWidth="1.1" strokeDasharray="3 2" />
            <line x1="154" y1="36" x2="86" y2="92" stroke="#71717a" strokeWidth="1.1" strokeDasharray="3 2" />
            <text x="64" y="33" fill="#ffffff" fontSize="11" fontWeight="600">S</text>
            <text x="167" y="33" fill="#ffffff" fontSize="11" fontWeight="600">V</text>
            <text x="64" y="105" fill="#ffffff" fontSize="11" fontWeight="600">P</text>
            <text x="167" y="105" fill="#ffffff" fontSize="11" fontWeight="600">T</text>
            <text x="116" y="21" fill="#a1a1aa" fontSize="11">U</text>
            <text x="169" y="68" fill="#a1a1aa" fontSize="11">F</text>
            <text x="116" y="117" fill="#a1a1aa" fontSize="11">G</text>
            <text x="62" y="68" fill="#a1a1aa" fontSize="11">H</text>
          </svg>
        );

      case "carnot_pv_ts":
        return (
          <svg {...svgProps}>
            {/* P-V */}
            <line x1="20" y1="104" x2="106" y2="104" stroke="#52525b" strokeWidth="1.1" />
            <line x1="20" y1="104" x2="20" y2="20" stroke="#52525b" strokeWidth="1.1" />
            <path d="M 38 36 Q 60 44 82 52 Q 89 70 96 86 Q 72 80 50 72 Q 44 54 38 36 Z" fill="#ffffff0c" stroke="#ffffff" strokeWidth="1.4" />
            <text x="10" y="25" fill="#a1a1aa" fontSize="9">P</text>
            <text x="108" y="107" fill="#a1a1aa" fontSize="9">V</text>
            {/* T-S */}
            <line x1="136" y1="104" x2="220" y2="104" stroke="#52525b" strokeWidth="1.1" />
            <line x1="136" y1="104" x2="136" y2="20" stroke="#52525b" strokeWidth="1.1" />
            <rect x="156" y="38" width="48" height="40" fill="#ffffff0c" stroke="#ffffff" strokeWidth="1.4" />
            <text x="126" y="25" fill="#a1a1aa" fontSize="9">T</text>
            <text x="222" y="107" fill="#a1a1aa" fontSize="9">S</text>
          </svg>
        );

      case "quantum_distributions":
        return (
          <svg {...svgProps}>
            <line x1="28" y1="106" x2="216" y2="106" stroke="#52525b" strokeWidth="1.1" />
            <line x1="28" y1="106" x2="28" y2="16" stroke="#52525b" strokeWidth="1.1" />
            <path d="M 28 40 L 116 40 L 116 106" stroke="#ffffff" strokeWidth="1.5" />
            <path d="M 28 40 C 86 40, 102 44, 116 73 C 130 102, 146 105, 208 106" stroke="#a1a1aa" strokeWidth="1.3" strokeDasharray="4 2" />
            <text x="110" y="120" fill="#d4d4d8" fontSize="9.5">E_F</text>
            <text x="148" y="30" fill="#e4e4e7" fontSize="9">— T = 0</text>
            <text x="148" y="44" fill="#a1a1aa" fontSize="9">-- T &gt; 0</text>
          </svg>
        );

      case "compton_scattering":
        return (
          <svg {...svgProps}>
            <line x1="24" y1="66" x2="104" y2="66" stroke="#ffffff" strokeWidth="1.5" />
            <circle cx="108" cy="66" r="4" fill="#ffffff" />
            <line x1="108" y1="66" x2="206" y2="66" stroke="#52525b" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="112" y1="63" x2="188" y2="24" stroke="#ffffff" strokeWidth="1.5" />
            <line x1="112" y1="69" x2="178" y2="106" stroke="#a1a1aa" strokeWidth="1.4" />
            <text x="48" y="56" fill="#d4d4d8" fontSize="9.5">λ</text>
            <text x="170" y="22" fill="#e4e4e7" fontSize="9.5">λ&apos;</text>
            <text x="144" y="57" fill="#d4d4d8" fontSize="9.5">θ</text>
            <text x="182" y="110" fill="#a1a1aa" fontSize="9.5">e⁻</text>
          </svg>
        );

      case "infinite_well":
        return (
          <svg {...svgProps}>
            <line x1="54" y1="16" x2="54" y2="108" stroke="#e4e4e7" strokeWidth="1.8" />
            <line x1="186" y1="16" x2="186" y2="108" stroke="#e4e4e7" strokeWidth="1.8" />
            <line x1="54" y1="108" x2="186" y2="108" stroke="#e4e4e7" strokeWidth="1.6" />
            <path d="M 54 94 Q 120 70 186 94" stroke="#ffffff" strokeWidth="1.5" />
            <path d="M 54 62 Q 87 44 120 62 Q 153 80 186 62" stroke="#d4d4d8" strokeWidth="1.4" />
            <path d="M 54 32 Q 76 18 98 32 Q 120 46 142 32 Q 164 18 186 32" stroke="#a1a1aa" strokeWidth="1.3" />
            <text x="49" y="121" fill="#71717a" fontSize="9.5">0</text>
            <text x="183" y="121" fill="#71717a" fontSize="9.5">L</text>
            <text x="194" y="96" fill="#a1a1aa" fontSize="9">n=1</text>
            <text x="194" y="65" fill="#a1a1aa" fontSize="9">n=2</text>
            <text x="194" y="35" fill="#a1a1aa" fontSize="9">n=3</text>
          </svg>
        );

      case "tunneling_barrier":
        return (
          <svg {...svgProps}>
            <rect x="96" y="28" width="48" height="78" fill="#ffffff0c" stroke="#71717a" strokeWidth="1.3" />
            <line x1="20" y1="106" x2="220" y2="106" stroke="#52525b" strokeWidth="1.1" />
            <path d="M 24 68 Q 34 48 44 68 T 64 68 T 84 68 T 96 56" stroke="#ffffff" strokeWidth="1.5" />
            <path d="M 96 56 C 110 61, 126 65, 144 66" stroke="#d4d4d8" strokeWidth="1.6" strokeDasharray="3 2" />
            <path d="M 144 66 Q 154 62 164 68 T 184 68 T 204 68" stroke="#a1a1aa" strokeWidth="1.4" />
            <text x="114" y="22" fill="#d4d4d8" fontSize="9.5">V₀</text>
            <text x="117" y="120" fill="#71717a" fontSize="9.5">a</text>
          </svg>
        );

      case "bragg_diffraction":
        return (
          <svg {...svgProps}>
            <line x1="26" y1="60" x2="214" y2="60" stroke="#52525b" strokeWidth="1.1" strokeDasharray="4 3" />
            <line x1="26" y1="98" x2="214" y2="98" stroke="#52525b" strokeWidth="1.1" strokeDasharray="4 3" />
            <line x1="46" y1="22" x2="100" y2="60" stroke="#ffffff" strokeWidth="1.5" />
            <line x1="100" y1="60" x2="154" y2="22" stroke="#ffffff" strokeWidth="1.5" />
            <line x1="82" y1="54" x2="142" y2="98" stroke="#a1a1aa" strokeWidth="1.4" />
            <line x1="142" y1="98" x2="202" y2="54" stroke="#a1a1aa" strokeWidth="1.4" />
            <line x1="36" y1="60" x2="36" y2="98" stroke="#d4d4d8" strokeWidth="1.2" />
            <text x="22" y="83" fill="#d4d4d8" fontSize="9.5">d</text>
            <text x="72" y="54" fill="#d4d4d8" fontSize="9.5">θ</text>
          </svg>
        );

      case "zener_regulator":
        return (
          <svg {...svgProps}>
            <line x1="32" y1="40" x2="62" y2="40" stroke="#e4e4e7" strokeWidth="1.4" />
            <rect x="62" y="33" width="34" height="14" rx="2" stroke="#e4e4e7" strokeWidth="1.3" fill="#18181b" />
            <text x="72" y="27" fill="#a1a1aa" fontSize="9">R_s</text>
            <line x1="96" y1="40" x2="196" y2="40" stroke="#e4e4e7" strokeWidth="1.4" />
            <line x1="134" y1="40" x2="134" y2="100" stroke="#ffffff" strokeWidth="1.3" />
            <polygon points="127,74 141,74 134,62" fill="#e4e4e7" />
            <path d="M 125 58 L 128 62 L 140 62 L 143 66" stroke="#ffffff" strokeWidth="1.4" />
            <text x="144" y="72" fill="#d4d4d8" fontSize="9">V_Z</text>
            <line x1="186" y1="40" x2="186" y2="54" stroke="#e4e4e7" strokeWidth="1.3" />
            <rect x="180" y="54" width="12" height="32" rx="2" stroke="#a1a1aa" strokeWidth="1.3" fill="#18181b" />
            <line x1="186" y1="86" x2="186" y2="100" stroke="#e4e4e7" strokeWidth="1.3" />
            <text x="197" y="74" fill="#a1a1aa" fontSize="9">R_L</text>
            <line x1="32" y1="100" x2="196" y2="100" stroke="#52525b" strokeWidth="1.3" />
            <text x="12" y="43" fill="#a1a1aa" fontSize="9">V_in</text>
          </svg>
        );

      case "opamp_inverting":
        return (
          <svg {...svgProps}>
            <text x="12" y="59" fill="#a1a1aa" fontSize="9">V_i</text>
            <line x1="30" y1="55" x2="48" y2="55" stroke="#e4e4e7" strokeWidth="1.3" />
            <rect x="48" y="49" width="28" height="12" rx="2" stroke="#e4e4e7" strokeWidth="1.3" fill="#18181b" />
            <text x="57" y="44" fill="#a1a1aa" fontSize="8.5">R₁</text>
            <line x1="76" y1="55" x2="112" y2="55" stroke="#e4e4e7" strokeWidth="1.3" />
            <line x1="94" y1="55" x2="94" y2="24" stroke="#a1a1aa" strokeWidth="1.2" />
            <line x1="94" y1="24" x2="124" y2="24" stroke="#a1a1aa" strokeWidth="1.2" />
            <rect x="124" y="18" width="30" height="12" rx="2" stroke="#a1a1aa" strokeWidth="1.2" fill="#18181b" />
            <text x="134" y="14" fill="#a1a1aa" fontSize="8.5">R_f</text>
            <line x1="154" y1="24" x2="188" y2="24" stroke="#a1a1aa" strokeWidth="1.2" />
            <line x1="188" y1="24" x2="188" y2="66" stroke="#a1a1aa" strokeWidth="1.2" />
            <polygon points="112,42 112,90 168,66" fill="#ffffff08" stroke="#ffffff" strokeWidth="1.5" />
            <text x="118" y="58" fill="#ffffff" fontSize="10">−</text>
            <text x="118" y="81" fill="#ffffff" fontSize="10">+</text>
            <line x1="112" y1="78" x2="94" y2="78" stroke="#71717a" strokeWidth="1.2" />
            <line x1="94" y1="78" x2="94" y2="100" stroke="#71717a" strokeWidth="1.2" />
            <line x1="86" y1="100" x2="102" y2="100" stroke="#71717a" strokeWidth="1.3" />
            <line x1="168" y1="66" x2="210" y2="66" stroke="#e4e4e7" strokeWidth="1.4" />
            <text x="214" y="69" fill="#e4e4e7" fontSize="9.5">V_o</text>
          </svg>
        );

      default:
        return null;
    }
  };

  return <div className={wrapClass}>{renderGraphic()}</div>;
}
