// Comprehensive IIT JAM Physics Constants & Formula Reference
// Every formula includes explicit validity conditions, sign conventions, or common exam traps,
// plus optional diagram keys rendered by FormulaDiagram.js.

export const OFFICIAL_CONSTANTS = [
  {
    group: "Electromagnetism & Light",
    items: [
      { label: "Speed of light in vacuum", symbol: String.raw`$c$`, value: String.raw`$3.0 \times 10^{8}\ \text{m s}^{-1}$`, raw: "3e8" },
      { label: "Permittivity of free space", symbol: String.raw`$\epsilon_0$`, value: String.raw`$8.854 \times 10^{-12}\ \text{C}^2\text{N}^{-1}\text{m}^{-2}$`, raw: "8.854e-12" },
      { label: "Permeability of free space", symbol: String.raw`$\mu_0$`, value: String.raw`$4\pi \times 10^{-7}\ \text{N A}^{-2}$`, raw: "1.256637e-6" },
      { label: "Elementary charge", symbol: String.raw`$e$`, value: String.raw`$1.602 \times 10^{-19}\ \text{C}$`, raw: "1.602e-19" },
      { label: "Coulomb constant", symbol: String.raw`$\frac{1}{4\pi\epsilon_0}$`, value: String.raw`$8.99 \times 10^{9}\ \text{N m}^2\text{C}^{-2}$`, raw: "8.99e9" },
      { label: "Impedance of free space", symbol: String.raw`$Z_0 = \sqrt{\mu_0/\epsilon_0}$`, value: String.raw`$377\ \Omega$`, raw: "377" },
    ],
  },
  {
    group: "Quantum, Atomic & Nuclear Constants",
    items: [
      { label: "Planck's constant", symbol: String.raw`$h$`, value: String.raw`$6.626 \times 10^{-34}\ \text{J s} = 4.136 \times 10^{-15}\ \text{eV s}$`, raw: "6.626e-34" },
      { label: "Reduced Planck constant", symbol: String.raw`$\hbar = h/2\pi$`, value: String.raw`$1.055 \times 10^{-34}\ \text{J s} = 6.582 \times 10^{-16}\ \text{eV s}$`, raw: "1.055e-34" },
      { label: "Photon energy-wavelength shortcut", symbol: String.raw`$hc$`, value: String.raw`$1240\ \text{eV nm} = 12400\ \text{eV \AA}$`, raw: "1240" },
      { label: "Electron rest mass", symbol: String.raw`$m_e$`, value: String.raw`$9.11 \times 10^{-31}\ \text{kg} = 0.511\ \text{MeV}/c^2$`, raw: "9.11e-31" },
      { label: "Proton rest mass", symbol: String.raw`$m_p$`, value: String.raw`$1.6726 \times 10^{-27}\ \text{kg} = 938.27\ \text{MeV}/c^2$`, raw: "1.6726e-27" },
      { label: "Neutron rest mass", symbol: String.raw`$m_n$`, value: String.raw`$1.6749 \times 10^{-27}\ \text{kg} = 939.57\ \text{MeV}/c^2$`, raw: "1.6749e-27" },
      { label: "Atomic mass unit", symbol: String.raw`$1\ \text{u}$`, value: String.raw`$1.66 \times 10^{-27}\ \text{kg} = 931.5\ \text{MeV}/c^2$`, raw: "931.5" },
      { label: "Hydrogen ground state energy", symbol: String.raw`$E_1$`, value: String.raw`$-13.6\ \text{eV}$`, raw: "-13.6" },
      { label: "Bohr radius", symbol: String.raw`$a_0$`, value: String.raw`$0.529\ \text{\AA} = 5.29 \times 10^{-11}\ \text{m}$`, raw: "0.529e-10" },
      { label: "Rydberg constant", symbol: String.raw`$R_\infty$`, value: String.raw`$1.097 \times 10^{7}\ \text{m}^{-1}$`, raw: "1.097e7" },
      { label: "Compton wavelength", symbol: String.raw`$\lambda_C = h/(m_e c)$`, value: String.raw`$2.426 \times 10^{-12}\ \text{m} = 0.02426\ \text{\AA}$`, raw: "2.426e-12" },
      { label: "Bohr magneton", symbol: String.raw`$\mu_B = e\hbar/(2m_e)$`, value: String.raw`$9.274 \times 10^{-24}\ \text{J T}^{-1} = 5.788 \times 10^{-5}\ \text{eV T}^{-1}$`, raw: "9.274e-24" },
    ],
  },
  {
    group: "Thermodynamics, Stat Mech & Gravitation",
    items: [
      { label: "Boltzmann constant", symbol: String.raw`$k_B$`, value: String.raw`$1.38 \times 10^{-23}\ \text{J K}^{-1} = 8.617 \times 10^{-5}\ \text{eV K}^{-1}$`, raw: "1.38e-23" },
      { label: "Room temperature thermal energy", symbol: String.raw`$k_B T\ (300\text{ K})$`, value: String.raw`$25.85\ \text{meV} \approx \frac{1}{40}\ \text{eV}$`, raw: "0.02585" },
      { label: "Universal gas constant", symbol: String.raw`$R$`, value: String.raw`$8.314\ \text{J mol}^{-1}\text{K}^{-1}$`, raw: "8.314" },
      { label: "Avogadro's number", symbol: String.raw`$N_A$`, value: String.raw`$6.022 \times 10^{23}\ \text{mol}^{-1}$`, raw: "6.022e23" },
      { label: "Stefan-Boltzmann constant", symbol: String.raw`$\sigma$`, value: String.raw`$5.67 \times 10^{-8}\ \text{W m}^{-2}\text{K}^{-4}$`, raw: "5.67e-8" },
      { label: "Wien's displacement constant", symbol: String.raw`$b = \lambda_{\max} T$`, value: String.raw`$2.898 \times 10^{-3}\ \text{m K}$`, raw: "2.898e-3" },
      { label: "Gravitational constant", symbol: String.raw`$G$`, value: String.raw`$6.674 \times 10^{-11}\ \text{m}^3\text{kg}^{-1}\text{s}^{-2}$`, raw: "6.674e-11" },
      { label: "Standard gravity", symbol: String.raw`$g$`, value: String.raw`$9.8\ \text{m s}^{-2}$`, raw: "9.8" },
    ],
  },
];

export const FORMULA_SHEETS = [
  {
    id: "math",
    title: "Mathematical Methods",
    short: "Math",
    sections: [
      {
        subtopic: "Calculus & Series",
        formulas: [
          {
            name: "Taylor & Maclaurin Series",
            eq: String.raw`$f(x) = \sum_{n=0}^{\infty} \frac{f^{(n)}(a)}{n!}(x - a)^n$` + "\n" + String.raw`$e^x = 1 + x + \frac{x^2}{2!} + \cdots,\quad \sin x = x - \frac{x^3}{3!} + \cdots,\quad \ln(1+x) = x - \frac{x^2}{2} + \frac{x^3}{3} - \cdots$`,
            condition: "ln(1+x) valid for -1 < x <= 1; (1+x)^n binomial series valid for |x| < 1.",
          },
          {
            name: "Extrema of Two-Variable Function f(x, y)",
            eq: String.raw`$f_x = 0,\ f_y = 0,\qquad D = f_{xx}f_{yy} - (f_{xy})^2$`,
            condition: "D > 0 & f_xx > 0 -> local min; D > 0 & f_xx < 0 -> local max; D < 0 -> saddle point; D = 0 -> inconclusive.",
          },
          {
            name: "Jacobian of Coordinate Transformation",
            eq: String.raw`$dx\,dy = \left|\frac{\partial(x,y)}{\partial(u,v)}\right|du\,dv,\qquad J = \det\begin{pmatrix}\partial x/\partial u & \partial x/\partial v\\ \partial y/\partial u & \partial y/\partial v\end{pmatrix}$`,
            condition: "Always take the absolute value |J| when changing variables in multiple integrals.",
          },
          {
            name: "Gaussian & Gamma Integrals",
            eq: String.raw`$\int_0^\infty e^{-\alpha x^2}dx = \frac{1}{2}\sqrt{\frac{\pi}{\alpha}},\quad \int_0^\infty x^n e^{-\alpha x}dx = \frac{\Gamma(n+1)}{\alpha^{n+1}},\quad \Gamma(1/2) = \sqrt{\pi}$`,
            condition: "Requires Re(alpha) > 0; Gamma(n+1) = n! for non-negative integers; Gamma(z+1) = z*Gamma(z).",
          },
        ],
      },
      {
        subtopic: "Vector Calculus & Coordinates",
        formulas: [
          {
            name: "Curvilinear Volume & Line Elements",
            eq: String.raw`Cylindrical: $d\vec{l} = d\rho\,\hat{\rho} + \rho\,d\phi\,\hat{\phi} + dz\,\hat{z},\quad dV = \rho\,d\rho\,d\phi\,dz$` + "\n" + String.raw`Spherical: $d\vec{l} = dr\,\hat{r} + r\,d\theta\,\hat{\theta} + r\sin\theta\,d\phi\,\hat{\phi},\quad dV = r^2\sin\theta\,dr\,d\theta\,d\phi$`,
            condition: "Spherical limits: r in [0, inf), polar theta in [0, pi], azimuth phi in [0, 2pi). Never forget the sin(theta) factor!",
            diagram: "spherical_coords",
          },
          {
            name: "Gauss Divergence & Stokes' Theorems",
            eq: String.raw`$\iiint_V (\vec{\nabla}\cdot\vec{F})\,dV = \oiint_S \vec{F}\cdot d\vec{S},\qquad \iint_S (\vec{\nabla}\times\vec{F})\cdot d\vec{S} = \oint_C \vec{F}\cdot d\vec{l}$`,
            condition: "Gauss requires a CLOSED surface S with outward normal; Stokes applies to any OPEN surface S bounded by closed curve C (right-hand rule).",
          },
          {
            name: "Key Vector Identities",
            eq: String.raw`$\vec{\nabla}\times(\vec{\nabla}\phi) = \vec{0},\qquad \vec{\nabla}\cdot(\vec{\nabla}\times\vec{A}) = 0,\qquad \vec{\nabla}\times(\vec{\nabla}\times\vec{A}) = \vec{\nabla}(\vec{\nabla}\cdot\vec{A}) - \nabla^2\vec{A}$`,
            condition: "Conservative field test: curl(F) = 0 in a simply connected domain implies F = -grad(V) and path-independent line integrals.",
          },
          {
            name: "Directional Derivative",
            eq: String.raw`$D_{\hat{u}} f = \vec{\nabla} f \cdot \hat{u}$`,
            condition: "u MUST be a UNIT vector (|u| = 1). Max rate of increase is |grad f| along grad f.",
          },
        ],
      },
      {
        subtopic: "Fourier Series & Differential Equations",
        formulas: [
          {
            name: "Fourier Series on (-L, L)",
            eq: String.raw`$f(x) = \frac{a_0}{2} + \sum_{n=1}^{\infty}\left(a_n\cos\frac{n\pi x}{L} + b_n\sin\frac{n\pi x}{L}\right)$` + "\n" + String.raw`$a_n = \frac{1}{L}\int_{-L}^{L} f(x)\cos\frac{n\pi x}{L}dx,\qquad b_n = \frac{1}{L}\int_{-L}^{L} f(x)\sin\frac{n\pi x}{L}dx$`,
            condition: "Even f(x) -> all b_n = 0; Odd f(x) -> all a_n = 0. At a jump discontinuity, series converges to the midpoint [f(x+) + f(x-)]/2.",
          },
          {
            name: "First-Order Linear ODE (Integrating Factor)",
            eq: String.raw`$\frac{dy}{dx} + P(x)y = Q(x) \implies \mu(x) = e^{\int P(x)\,dx},\quad y\mu = \int Q(x)\mu(x)\,dx + C$`,
            condition: "Coefficient of dy/dx MUST be normalized to 1 before reading P(x) and Q(x).",
          },
          {
            name: "Exact ODE Test",
            eq: String.raw`$M(x,y)\,dx + N(x,y)\,dy = 0 \quad \text{is exact iff} \quad \frac{\partial M}{\partial y} = \frac{\partial N}{\partial x}$`,
            condition: "If exact, solution is integral(M dx) + integral(terms of N free of x dy) = C.",
          },
        ],
      },
      {
        subtopic: "Matrices, Complex Analysis & Errors",
        formulas: [
          {
            name: "Eigenvalues, Trace, Determinant & Exponential",
            eq: String.raw`$\operatorname{Tr}(A) = \sum \lambda_i,\qquad \det(A) = \prod \lambda_i,\qquad \det(e^A) = e^{\operatorname{Tr}(A)}$`,
            condition: "Valid for all square matrices (counting algebraic multiplicities). Cayley-Hamilton: every matrix satisfies its own characteristic equation.",
          },
          {
            name: "Special Matrices Properties",
            eq: String.raw`Hermitian ($A^\dagger = A$): $\lambda \in \mathbb{R}$ | Unitary ($A^\dagger = A^{-1}$): $|\lambda| = 1$ | Orthogonal ($A^T = A^{-1}$): $\det A = \pm 1$`,
            condition: "Eigenvectors of distinct eigenvalues of Hermitian/Unitary/Normal matrices are automatically orthogonal.",
          },
          {
            name: "Cauchy-Riemann Equations & Residue Theorem",
            eq: String.raw`$u_x = v_y,\ u_y = -v_x\quad (\text{analytic } f = u+iv);\qquad \oint_C f(z)\,dz = 2\pi i\sum \operatorname{Res}(f, z_k)$`,
            condition: "Sum ONLY poles strictly INSIDE closed contour C (counterclockwise). Simple pole residue: lim_{z->z0} (z - z0)f(z).",
            diagram: "contour_residue",
          },
          {
            name: "Propagation of Independent Errors",
            eq: String.raw`If $Z = A^p B^q / C^r$: $\quad \frac{\sigma_Z}{Z} = \sqrt{\left(p\frac{\sigma_A}{A}\right)^2 + \left(q\frac{\sigma_B}{B}\right)^2 + \left(r\frac{\sigma_C}{C}\right)^2}$`,
            condition: "Quadrature addition holds for statistically INDEPENDENT random errors. For maximum worst-case bound, add absolute terms without squaring.",
          },
        ],
      },
    ],
  },
  {
    id: "mechanics",
    title: "Mechanics & General Properties",
    short: "Mechanics",
    sections: [
      {
        subtopic: "Kinematics, NLM & Work-Energy",
        formulas: [
          {
            name: "Plane Polar Velocity & Acceleration",
            eq: String.raw`$\vec{v} = \dot{r}\hat{r} + r\dot{\theta}\hat{\theta},\qquad \vec{a} = (\ddot{r} - r\dot{\theta}^2)\hat{r} + (r\ddot{\theta} + 2\dot{r}\dot{\theta})\hat{\theta}$`,
            condition: "Valid for any 2D planar motion. Note the Coriolis-like 2*r_dot*theta_dot term in the transverse component!",
            diagram: "polar_coords",
          },
          {
            name: "Friction & Motion on an Incline",
            eq: String.raw`$f_s \le \mu_s N,\qquad f_k = \mu_k N,\qquad a_{\text{down}} = g(\sin\theta - \mu_k\cos\theta)$`,
            condition: "Static friction is self-adjusting (f_s = mg sin(theta) at rest, NOT mu_s N unless at the verge of slipping!).",
            diagram: "incline_wedge",
          },
          {
            name: "Work-Energy Theorem & Conservative Force",
            eq: String.raw`$W_{\text{net}} = \Delta K,\qquad \vec{F} = -\vec{\nabla} U,\qquad \text{Stable eq.: } U'(x_0) = 0,\ U''(x_0) > 0$`,
            condition: "W_net = Delta K holds for ALL forces (conservative + friction + pseudo). Mechanical energy E = K + U is conserved ONLY if non-conservative work = 0.",
          },
          {
            name: "Variable Mass System (Rocket Equation)",
            eq: String.raw`$m\frac{d\vec{v}}{dt} = \vec{F}_{\text{ext}} + \vec{v}_{\text{rel}}\frac{dm}{dt},\qquad v(t) = v_0 + u\ln\!\left(\frac{m_0}{m}\right) - gt$`,
            condition: "v_rel is exhaust velocity RELATIVE to rocket; dm/dt < 0 when ejecting mass. Last term -gt applies only for vertical launch in uniform gravity.",
          },
        ],
      },
      {
        subtopic: "Non-Inertial Frames",
        formulas: [
          {
            name: "Pseudo Forces in a Rotating Frame",
            eq: String.raw`$\vec{F}_{\text{eff}} = \vec{F}_{\text{real}} - m\vec{a}_0 - 2m(\vec{\omega}\times\vec{v}') - m\vec{\omega}\times(\vec{\omega}\times\vec{r}') - m(\dot{\vec{\omega}}\times\vec{r}')$`,
            condition: "Coriolis force (-2m w x v') acts ONLY on particles moving in the rotating frame (v' != 0) and does ZERO work (always perpendicular to v').",
            diagram: "rotating_frame",
          },
          {
            name: "Coriolis Deflection on Earth",
            eq: String.raw`Horizontal deflection: right in Northern Hemisphere, left in Southern. Free fall east deflection: $\Delta x_{\text{east}} = \frac{1}{3}\omega\cos\lambda\sqrt{\frac{8h^3}{g}}$`,
            condition: "lambda is latitude (0 at equator, pi/2 at poles). Eastward deflection is maximum at the equator.",
          },
        ],
      },
      {
        subtopic: "Central Force & Gravitation",
        formulas: [
          {
            name: "Two-Body Reduced Mass & Effective Potential",
            eq: String.raw`$\mu = \frac{m_1 m_2}{m_1 + m_2},\qquad V_{\text{eff}}(r) = V(r) + \frac{\ell^2}{2\mu r^2}$`,
            condition: "Angular momentum l = mu r^2 theta_dot is conserved for ANY central force V(r). Circular orbit radius satisfies dV_eff/dr = 0; stable iff d^2 V_eff / dr^2 > 0.",
            diagram: "effective_potential",
          },
          {
            name: "Keplerian Orbits & Eccentricity",
            eq: String.raw`$\varepsilon = \sqrt{1 + \frac{2E\ell^2}{\mu(GMm)^2}},\qquad E = -\frac{GMm}{2a},\qquad T^2 = \frac{4\pi^2 a^3}{GM}$`,
            condition: "Valid ONLY for inverse-square 1/r potential. E < 0 (ellipse, 0<=e<1), E = 0 (parabola, e=1), E > 0 (hyperbola, e>1). Energy E depends ONLY on semi-major axis a!",
          },
          {
            name: "Virial Theorem & Escape / Orbital Speeds",
            eq: String.raw`For $V(r) \propto r^n$: $2\langle K \rangle = n\langle V \rangle$ | $v_{\text{orb}} = \sqrt{\frac{GM}{r}},\quad v_{\text{esc}} = \sqrt{\frac{2GM}{r}} = \sqrt{2}\,v_{\text{orb}}$`,
            condition: "Virial theorem holds for BOUND periodic orbits. For gravity (n = -1): <K> = -<V>/2 = -E; for SHO (n = 2): <K> = <V>.",
          },
        ],
      },
      {
        subtopic: "Collisions, Rigid Body & Fluids",
        formulas: [
          {
            name: "1D Collisions & Coefficient of Restitution",
            eq: String.raw`$e = \frac{v_2 - v_1}{u_1 - u_2},\qquad \Delta K_{\text{loss}} = \frac{1}{2}\mu(u_1 - u_2)^2(1 - e^2)$`,
            condition: "e = 1 (elastic, Delta K = 0), e = 0 (perfectly inelastic, stick together). In 2D elastic collision of EQUAL masses with one at rest, final angle between them is ALWAYS 90 deg.",
          },
          {
            name: "Parallel & Perpendicular Axis Theorems",
            eq: String.raw`$I = I_{\text{cm}} + Md^2,\qquad I_z = I_x + I_y$`,
            condition: "Parallel axis MUST pass through CM (I_cm, not an arbitrary axis!). Perpendicular axis holds ONLY for flat 2D planar laminas in the x-y plane.",
          },
          {
            name: "Standard Moments of Inertia & Rolling on Incline",
            eq: String.raw`Rod (CM): $\frac{1}{12}ML^2$ | Ring: $MR^2$ | Disk/Cyl: $\frac{1}{2}MR^2$ | Hollow Sph: $\frac{2}{3}MR^2$ | Solid Sph: $\frac{2}{5}MR^2$` + "\n" + String.raw`Rolling down incline: $a = \frac{g\sin\theta}{1 + I_{\text{cm}}/(MR^2)},\qquad \mu_{s,\min} = \frac{\tan\theta}{1 + MR^2/I_{\text{cm}}}$`,
            condition: "Pure rolling without slipping requires v_cm = omega R and static friction <= mu_s N (rolling friction does ZERO work).",
            diagram: "moments_inertia",
          },
          {
            name: "Bernoulli, Continuity, Poiseuille & Stokes",
            eq: String.raw`$A_1 v_1 = A_2 v_2,\quad P + \frac{1}{2}\rho v^2 + \rho gh = \text{const},\quad Q = \frac{\pi\Delta P\, r^4}{8\eta L},\quad F_d = 6\pi\eta r v$`,
            condition: "Bernoulli requires steady, incompressible, non-viscous, irrotational flow along a streamline. Stokes' terminal velocity v_T = 2 r^2 (rho_s - rho_f) g / (9 eta).",
          },
        ],
      },
    ],
  },
  {
    id: "waves",
    title: "Oscillations, Waves & Optics",
    short: "Waves & Optics",
    sections: [
      {
        subtopic: "SHM, Damped & Forced Oscillations",
        formulas: [
          {
            name: "Simple & Physical Pendulum",
            eq: String.raw`$T_{\text{simple}} = 2\pi\sqrt{\frac{L}{g}},\qquad T_{\text{phys}} = 2\pi\sqrt{\frac{I}{mgd}}$`,
            condition: "Small-angle limit (sin theta approx theta). I is moment of inertia about the PIVOT (not CM!), d is pivot-to-CM distance.",
          },
          {
            name: "Damped Harmonic Oscillator",
            eq: String.raw`$\ddot{x} + 2\gamma\dot{x} + \omega_0^2 x = 0 \implies \omega_d = \sqrt{\omega_0^2 - \gamma^2},\qquad E(t) \approx E_0 e^{-2\gamma t}$`,
            condition: "Underdamped: gamma < w0 (oscillates); Critical: gamma = w0 (fastest decay without oscillating); Overdamped: gamma > w0. Quality factor Q = w0 / (2 gamma).",
            diagram: "damped_osc",
          },
          {
            name: "Forced Resonance & Lissajous Figures",
            eq: String.raw`$\omega_{\text{amp,max}} = \sqrt{\omega_0^2 - 2\gamma^2},\qquad \omega_{\text{vel/power,max}} = \omega_0$`,
            condition: "Amplitude resonance occurs slightly BELOW w0 (requires w0 > sqrt(2) gamma), while velocity/power resonance occurs EXACTLY at w0!",
          },
        ],
      },
      {
        subtopic: "Waves, Dispersion & Sound",
        formulas: [
          {
            name: "Wave Speed, Phase Velocity & Group Velocity",
            eq: String.raw`$v_{\text{string}} = \sqrt{\frac{T}{\mu}},\quad v_{\text{sound}} = \sqrt{\frac{\gamma RT}{M}},\quad v_p = \frac{\omega}{k},\quad v_g = \frac{d\omega}{dk} = v_p - \lambda\frac{dv_p}{d\lambda}$`,
            condition: "Normal dispersion: dv_p/d(lambda) > 0 => v_g < v_p. Anomalous dispersion: v_g > v_p. Non-dispersive (w = ck): v_g = v_p.",
          },
          {
            name: "Doppler Effect & Organ Pipes",
            eq: String.raw`$f' = f_0\frac{v \pm v_o}{v \mp v_s}$` + "\n" + String.raw`Open pipe: $f_n = \frac{nv}{2L}\ (n=1,2,3\dots)$ | Closed pipe: $f_n = \frac{(2n-1)v}{4L}\ (\text{odd harmonics only})$`,
            condition: "Doppler signs: upper sign for approaching, lower for receding. Add/subtract wind speed w to v along the propagation direction.",
          },
        ],
      },
      {
        subtopic: "Optics: Interference, Diffraction & Polarization",
        formulas: [
          {
            name: "Thin Lenses & Lensmaker / Combination",
            eq: String.raw`$\frac{1}{v} - \frac{1}{u} = \frac{1}{f} = (n - 1)\left(\frac{1}{R_1} - \frac{1}{R_2}\right),\qquad \frac{1}{F} = \frac{1}{f_1} + \frac{1}{f_2} - \frac{d}{f_1 f_2}$`,
            condition: "Cartesian sign convention: light left->right, distances left of lens negative, right positive. Equivalent focal length formula holds for two thin lenses separated by d in air.",
          },
          {
            name: "YDSE, Thin Film & Newton's Rings",
            eq: String.raw`YDSE: $\beta = \frac{\lambda D}{d}$ | Thin film (reflected): $2\mu t\cos r = (m + \frac{1}{2})\lambda\ (\text{bright})$ | Newton's rings: $r_n = \sqrt{n\lambda R}\ (\text{dark})$`,
            condition: "Thin film formula flips if BOTH or NEITHER interface has a denser-medium pi phase shift! Always count phase flips (n_low -> n_high adds pi) before picking m vs m+1/2.",
            diagram: "thin_film",
          },
          {
            name: "Michelson Interferometer & Slab Shift",
            eq: String.raw`Mirror shift $\Delta d$: $2\Delta d = m\lambda$ | Slab insertion: $2(\mu - 1)t = m\lambda$`,
            condition: "Factor of 2 is because light traverses the arm twice (out and back). For YDSE single-pass slab, path diff is (mu - 1)t.",
          },
          {
            name: "Fraunhofer Single Slit, Grating & Rayleigh Limit",
            eq: String.raw`Single slit: $I = I_0\left(\frac{\sin\beta}{\beta}\right)^2,\ \beta = \frac{\pi a\sin\theta}{\lambda}$ (minima: $a\sin\theta = m\lambda$)` + "\n" + String.raw`Grating: $(a+b)\sin\theta = m\lambda,\ R = mN$ | Circular aperture: $\theta_{\min} = \frac{1.22\lambda}{D}$`,
            condition: "Missing orders in double-slit/grating occur when grating maximum coincides with single-slit minimum: (a+b)/a = m/p.",
            diagram: "single_slit_diffraction",
          },
          {
            name: "Malus's Law, Brewster Angle & Waveplates",
            eq: String.raw`$I = I_0\cos^2\theta,\qquad \tan\theta_B = \frac{n_2}{n_1},\qquad t_{\lambda/4} = \frac{\lambda}{4|n_e - n_o|},\qquad t_{\lambda/2} = \frac{\lambda}{2|n_e - n_o|}$`,
            condition: "Unpolarized light through first polarizer drops to I_0 / 2 (NOT cos^2). At Brewster angle, reflected ray is 100% s-polarized and perpendicular to refracted ray (theta_B + theta_r = 90 deg).",
            diagram: "brewster_angle",
          },
        ],
      },
    ],
  },
  {
    id: "em",
    title: "Electricity & Magnetism",
    short: "E&M",
    sections: [
      {
        subtopic: "Electrostatics, Dipoles & Conductors",
        formulas: [
          {
            name: "Gauss's Law & Symmetric Fields",
            eq: String.raw`$\oiint \vec{E}\cdot d\vec{S} = \frac{Q_{\text{enc}}}{\epsilon_0},\qquad \vec{\nabla}\cdot\vec{E} = \frac{\rho}{\epsilon_0}$` + "\n" + String.raw`Uniform sphere ($r<R$): $E = \frac{\rho r}{3\epsilon_0}$ | Cylinder ($r<R$): $E = \frac{\rho r}{2\epsilon_0}$ | Sheet: $E = \frac{\sigma}{2\epsilon_0}$`,
            condition: "Cavity trick (superposition): inside an off-center spherical cavity of offset d in a uniform sphere, E = rho * d / (3 epsilon_0) is UNIFORM!",
          },
          {
            name: "Electric Dipole & Multipole Falloff",
            eq: String.raw`$V = \frac{\vec{p}\cdot\hat{r}}{4\pi\epsilon_0 r^2},\qquad \vec{E} = \frac{p}{4\pi\epsilon_0 r^3}(2\cos\theta\,\hat{r} + \sin\theta\,\hat{\theta}),\qquad U = -\vec{p}\cdot\vec{E}$`,
            condition: "Far-field scaling: Monopole V ~ 1/r, E ~ 1/r^2 | Dipole V ~ 1/r^2, E ~ 1/r^3 | Quadrupole V ~ 1/r^3, E ~ 1/r^4.",
            diagram: "electric_dipole",
          },
          {
            name: "Method of Images (Charge Near Grounded Plane/Sphere)",
            eq: String.raw`Grounded plane at $z=0$: $q' = -q$ at $-d$, $F = -\frac{q^2}{16\pi\epsilon_0 d^2}$, $W = -\frac{q^2}{16\pi\epsilon_0 d}$` + "\n" + String.raw`Grounded sphere radius $R$: $q' = -\frac{R}{a}q$ at $b = \frac{R^2}{a}$`,
            condition: "Note the extra factor of 1/2 in energy W (16 pi instead of 8 pi!) because induced surface charge only exists in the half-space z > 0.",
          },
          {
            name: "Capacitors & Electrostatic Energy Density",
            eq: String.raw`$C_{\text{pp}} = \frac{\epsilon A}{d},\quad C_{\text{cyl}} = \frac{2\pi\epsilon L}{\ln(b/a)},\quad C_{\text{sph}} = \frac{4\pi\epsilon ab}{b-a},\quad u_E = \frac{1}{2}\vec{D}\cdot\vec{E}$`,
            condition: "Isolated capacitor -> Q constant (inserting dielectric lowers V & U by K). Connected to battery -> V constant (inserting dielectric raises Q & U by K).",
          },
        ],
      },
      {
        subtopic: "Dielectrics & Boundary Conditions",
        formulas: [
          {
            name: "Polarization, Bound Charges & Displacement Field",
            eq: String.raw`$\vec{D} = \epsilon_0\vec{E} + \vec{P} = \epsilon\vec{E},\qquad \rho_b = -\vec{\nabla}\cdot\vec{P},\qquad \sigma_b = \vec{P}\cdot\hat{n},\qquad \oint \vec{D}\cdot d\vec{S} = Q_{\text{free}}$`,
            condition: "Total bound charge of an isolated dielectric ALWAYS sums to zero (integral rho_b dV + integral sigma_b dS = 0).",
          },
          {
            name: "Electrostatic & Dielectric Boundary Conditions",
            eq: String.raw`$E_{1\parallel} = E_{2\parallel},\qquad D_{2\perp} - D_{1\perp} = \sigma_f,\qquad \frac{\tan\theta_1}{\tan\theta_2} = \frac{\epsilon_1}{\epsilon_2}\ (\sigma_f = 0)$`,
            condition: "At a charge-free interface (sigma_f = 0), field lines bend AWAY from the normal when entering a higher-permittivity medium (epsilon_2 > epsilon_1).",
            diagram: "dielectric_boundary",
          },
        ],
      },
      {
        subtopic: "Magnetostatics, Induction & AC Circuits",
        formulas: [
          {
            name: "Biot-Savart, Ampère's Law & Current Loop",
            eq: String.raw`Finite wire: $B = \frac{\mu_0 I}{4\pi s}(\sin\theta_1 + \sin\theta_2)$ | Loop axis: $B(z) = \frac{\mu_0 I R^2}{2(R^2 + z^2)^{3/2}}$ | Solenoid: $B = \mu_0 n I$`,
            condition: "Semi-infinite wire starting at perpendicular foot: theta_1 = 0, theta_2 = 90 deg => B = mu_0 I / (4 pi s) (half of infinite wire!).",
            diagram: "magnetic_dipole_loop",
          },
          {
            name: "Lorentz Force & Cyclotron Motion",
            eq: String.raw`$\vec{F} = q(\vec{E} + \vec{v}\times\vec{B}),\qquad r_c = \frac{mv_\perp}{|q|B},\qquad \omega_c = \frac{|q|B}{m},\qquad v_{\text{drift}} = \frac{\vec{E}\times\vec{B}}{B^2}$`,
            condition: "Magnetic force does ZERO work (speed |v| stays constant). Cyclotron frequency w_c is independent of radius/speed (non-relativistic).",
          },
          {
            name: "Faraday's Law, Inductance & RL / RC Transients",
            eq: String.raw`$\mathcal{E} = -\frac{d\Phi_B}{dt} = \oint (\vec{v}\times\vec{B})\cdot d\vec{l},\qquad \tau_{RC} = RC,\qquad \tau_{RL} = \frac{L}{R},\qquad u_B = \frac{B^2}{2\mu_0}$`,
            condition: "In DC steady state (t -> inf): capacitor acts as OPEN circuit, ideal inductor acts as SHORT circuit.",
          },
          {
            name: "Series LCR Resonance, Bandwidth & Q-Factor",
            eq: String.raw`$\omega_0 = \frac{1}{\sqrt{LC}},\qquad Z = \sqrt{R^2 + (\omega L - 1/\omega C)^2},\qquad \Delta\omega = \frac{R}{L},\qquad Q = \frac{\omega_0}{\Delta\omega} = \frac{1}{R}\sqrt{\frac{L}{C}}$`,
            condition: "At resonance (w = w0): Z = R (min), current is max and in phase with voltage (power factor cos phi = 1). Half-power frequencies: w_1,2 = w0 +/- R/(2L) for high Q.",
            diagram: "lcr_resonance",
          },
        ],
      },
      {
        subtopic: "Maxwell's Equations & EM Waves",
        formulas: [
          {
            name: "Complete Maxwell's Equations & Displacement Current",
            eq: String.raw`$\nabla\cdot\vec{E} = \frac{\rho}{\epsilon_0},\quad \nabla\cdot\vec{B} = 0,\quad \nabla\times\vec{E} = -\frac{\partial\vec{B}}{\partial t},\quad \nabla\times\vec{B} = \mu_0\vec{J} + \mu_0\epsilon_0\frac{\partial\vec{E}}{\partial t}$`,
            condition: "Displacement current I_d = epsilon_0 d(Phi_E)/dt is essential whenever electric flux changes (e.g., charging capacitor plates).",
          },
          {
            name: "EM Plane Waves, Poynting Vector & Radiation Pressure",
            eq: String.raw`$\vec{B} = \frac{1}{v}(\hat{k}\times\vec{E}),\quad \vec{S} = \frac{1}{\mu_0}(\vec{E}\times\vec{B}),\quad \langle S\rangle = \frac{1}{2}\epsilon_0 c E_0^2,\quad P_{\text{rad}} = \frac{\langle S\rangle}{c}\ (\text{or } \frac{2\langle S\rangle}{c})$`,
            condition: "Radiation pressure: <S>/c for perfect absorption, 2<S>/c for perfect normal reflection. In medium (n), v = c/n and E_0/B_0 = c/n.",
          },
          {
            name: "Normal-Incidence Fresnel Reflection & Skin Depth",
            eq: String.raw`$R = \left(\frac{n_1 - n_2}{n_1 + n_2}\right)^2,\qquad T = 1 - R = \frac{4n_1 n_2}{(n_1 + n_2)^2},\qquad \delta = \sqrt{\frac{2}{\mu\omega\sigma}}$`,
            condition: "R, T formula valid for normal incidence between non-magnetic media (mu_1 = mu_2 = mu_0). Skin depth delta holds for good conductors (sigma >> w epsilon).",
          },
        ],
      },
    ],
  },
  {
    id: "thermo",
    title: "Thermodynamics & Stat Mech",
    short: "Thermo & Stat",
    sections: [
      {
        subtopic: "Laws, Processes & Entropy",
        formulas: [
          {
            name: "First Law, Mayer's Relation & Processes",
            eq: String.raw`$dQ = dU + P\,dV,\qquad C_P - C_V = R\ (\text{ideal gas}),\qquad W_{\text{iso}} = nRT\ln\frac{V_2}{V_1},\qquad W_{\text{adia}} = \frac{P_1 V_1 - P_2 V_2}{\gamma - 1}$`,
            condition: "Adiabatic relation PV^gamma = const, TV^(gamma-1) = const requires REVERSIBLE adiabatic process of an ideal gas. For free expansion into vacuum: Q = W = Delta U = 0.",
          },
          {
            name: "Entropy Change of Ideal Gas & Mixing",
            eq: String.raw`$\Delta S = nC_V\ln\frac{T_2}{T_1} + nR\ln\frac{V_2}{V_1} = nC_P\ln\frac{T_2}{T_1} - nR\ln\frac{P_2}{P_1}$` + "\n" + String.raw`Mixing of distinct ideal gases: $\Delta S_{\text{mix}} = -R(n_1\ln x_1 + n_2\ln x_2) > 0$`,
            condition: "Entropy is a state function (compute along ANY reversible path connecting states 1 and 2). Mixing identical gases gives Delta S = 0 (Gibbs paradox).",
          },
          {
            name: "Carnot Engine, Refrigerator & Clausius Theorem",
            eq: String.raw`$\eta_{\text{Carnot}} = 1 - \frac{T_C}{T_H},\qquad \text{COP}_{\text{ref}} = \frac{T_C}{T_H - T_C},\qquad \oint \frac{dQ}{T} \le 0$`,
            condition: "T_H and T_C MUST be in Kelvin! Equality in Clausius integral holds iff the cycle is completely reversible.",
            diagram: "carnot_pv_ts",
          },
        ],
      },
      {
        subtopic: "Potentials, Maxwell Relations & Phase Transitions",
        formulas: [
          {
            name: "Thermodynamic Potentials & Maxwell Relations",
            eq: String.raw`$dU = TdS - PdV,\quad dH = TdS + VdP,\quad dF = -SdT - PdV,\quad dG = -SdT + VdP$` + "\n" + String.raw`$\left(\frac{\partial T}{\partial V}\right)_S = -\left(\frac{\partial P}{\partial S}\right)_V,\ \left(\frac{\partial T}{\partial P}\right)_S = \left(\frac{\partial V}{\partial S}\right)_P,\ \left(\frac{\partial S}{\partial V}\right)_T = \left(\frac{\partial P}{\partial T}\right)_V,\ \left(\frac{\partial S}{\partial P}\right)_T = -\left(\frac{\partial V}{\partial T}\right)_P$`,
            condition: "Memorize the Thermodynamic Square (Good Physicists Have Studied Under Very Fine Teachers) — never miss a minus sign!",
            diagram: "thermo_square",
          },
          {
            name: "TdS Equations, C_P - C_V General & Joule-Thomson",
            eq: String.raw`$C_P - C_V = T V \frac{\alpha^2}{\kappa_T},\qquad \mu_{JT} = \left(\frac{\partial T}{\partial P}\right)_H = \frac{1}{C_P}\left[T\left(\frac{\partial V}{\partial T}\right)_P - V\right]$`,
            condition: "Joule-Thomson throttling is ISENTHALPIC (H = const). For an ideal gas, mu_JT = 0; for a van der Waals gas, inversion temp T_i = 2a / (Rb).",
          },
          {
            name: "Clausius-Clapeyron Equation",
            eq: String.raw`$\frac{dP}{dT} = \frac{L}{T(V_2 - V_1)} = \frac{\Delta S}{\Delta V}$`,
            condition: "Applies to FIRST-ORDER phase transitions (non-zero latent heat L). For ice -> water, V_liquid < V_ice so dP/dT < 0 (pressure lowers melting point!).",
          },
        ],
      },
      {
        subtopic: "KTG & Statistical Mechanics",
        formulas: [
          {
            name: "Maxwell-Boltzmann Speeds & Equipartition",
            eq: String.raw`$v_p = \sqrt{\frac{2k_B T}{m}},\quad \bar{v} = \sqrt{\frac{8k_B T}{\pi m}},\quad v_{\text{rms}} = \sqrt{\frac{3k_B T}{m}},\quad \langle E \rangle = \frac{f}{2}k_B T,\quad \gamma = 1 + \frac{2}{f}$`,
            condition: "Always v_p < v_bar < v_rms (ratio 1 : 1.128 : 1.225). Diatomic N2: f = 3 (very low T), 5 (room T), 7 (high T vibrational).",
          },
          {
            name: "Ensembles & Canonical Partition Function",
            eq: String.raw`$S = k_B\ln\Omega,\qquad Z = \sum_i g_i e^{-\beta E_i},\qquad F = -k_B T\ln Z,\qquad \langle E \rangle = -\frac{\partial\ln Z}{\partial\beta},\qquad P = -\left(\frac{\partial F}{\partial V}\right)_T$`,
            condition: "For N INDISTINGUISHABLE non-interacting classical particles: Z_N = (Z_1)^N / N! (divide by N! to avoid Gibbs paradox).",
          },
          {
            name: "MB, Fermi-Dirac & Bose-Einstein Distributions",
            eq: String.raw`$f_{\text{MB}} = e^{-\beta(E-\mu)},\qquad f_{\text{FD}} = \frac{1}{e^{\beta(E-\mu)} + 1},\qquad f_{\text{BE}} = \frac{1}{e^{\beta(E-\mu)} - 1}$`,
            condition: "For bosons, mu <= E_ground always (otherwise occupancy becomes negative). For photons & phonons, particle number isn't conserved so mu = 0.",
            diagram: "quantum_distributions",
          },
          {
            name: "Fermi Gas & Debye Phonon Scaling (d Dimensions)",
            eq: String.raw`3D Fermi gas: $E_F = \frac{\hbar^2}{2m}(3\pi^2 n)^{2/3},\ \langle E \rangle_0 = \frac{3}{5}N E_F,\ P_0 = \frac{2}{5}n E_F$` + "\n" + String.raw`Low-T phonons ($d$ dims): $C_V \propto T^d$ | Low-T metals: $C_V = \gamma T + \alpha T^3$`,
            condition: "General density of states for dispersion E ~ p^s in d dimensions: g(E) ~ E^(d/s - 1). In 2D insulating crystal, low-T C_V ~ T^2; in 3D, C_V ~ T^3.",
          },
        ],
      },
    ],
  },
  {
    id: "modern",
    title: "Modern Physics",
    short: "Modern",
    sections: [
      {
        subtopic: "Special Relativity",
        formulas: [
          {
            name: "Lorentz Transformations, Dilation & Contraction",
            eq: String.raw`$\gamma = \frac{1}{\sqrt{1 - v^2/c^2}},\quad x' = \gamma(x - vt),\quad t' = \gamma\!\left(t - \frac{vx}{c^2}\right),\quad \Delta t = \gamma\Delta\tau,\quad L = \frac{L_0}{\gamma}$`,
            condition: "Proper time Delta tau is measured by a SINGLE clock present at both events. Spacetime interval s^2 = c^2 Delta t^2 - Delta x^2 is invariant across all inertial frames.",
          },
          {
            name: "Relativistic Velocity Addition & Doppler Shift",
            eq: String.raw`$u_x = \frac{u'_x + v}{1 + u'_x v/c^2},\qquad f_{\text{obs}} = f_0\sqrt{\frac{1 + \beta}{1 - \beta}}\ (\text{approaching})$`,
            condition: "Transverse velocity component transforms as u_y = u'_y / [gamma (1 + u'_x v/c^2)] — it ALSO changes!",
          },
          {
            name: "Relativistic Energy-Momentum Invariant",
            eq: String.raw`$E = \gamma m_0 c^2,\qquad p = \gamma m_0 v,\qquad E^2 = (pc)^2 + (m_0 c^2)^2,\qquad K = (\gamma - 1)m_0 c^2$`,
            condition: "Use E_tot^2 - (p_tot c)^2 = invariant in relativistic collisions & decays! For photons (m_0 = 0): E = pc.",
          },
        ],
      },
      {
        subtopic: "Quantum Phenomena & Atomic Physics",
        formulas: [
          {
            name: "Photoelectric, Compton & de Broglie Shortcuts",
            eq: String.raw`$K_{\max} = h\nu - \phi = eV_s,\qquad \Delta\lambda = \frac{h}{m_e c}(1 - \cos\theta),\qquad \lambda_e(\text{\AA}) \approx \frac{12.27}{\sqrt{V\ (\text{Volts})}}$`,
            condition: "Compton shift depends ONLY on scattering angle theta (independent of incident wavelength!). Max shift is 2 lambda_C = 0.0485 A at theta = 180 deg.",
            diagram: "compton_scattering",
          },
          {
            name: "Blackbody Radiation (Planck, Stefan, Wien)",
            eq: String.raw`$u(\nu) = \frac{8\pi h\nu^3}{c^3}\frac{1}{e^{h\nu/k_B T} - 1},\qquad I = \sigma T^4,\qquad \lambda_{\max} T = 2.898\times 10^{-3}\ \text{m K}$`,
            condition: "Cavity radiation energy density u = 4 sigma T^4 / c, radiation pressure P = u/3, entropy S proportional to V T^3.",
          },
          {
            name: "Bohr Hydrogen Atom & Ground-State Wavefunction",
            eq: String.raw`$E_n = -\frac{13.6 Z^2}{n^2}\text{ eV},\quad r_n = \frac{n^2 a_0}{Z},\quad \psi_{100} = \frac{1}{\sqrt{\pi a_0^3}}e^{-r/a_0}$`,
            condition: "For hydrogen 1s state: most probable radius r_mp = a_0, but expectation value <r> = (3/2) a_0! Replace m_e with reduced mass mu for positronium (E_1 = -6.8 eV).",
          },
        ],
      },
      {
        subtopic: "Quantum Mechanics",
        formulas: [
          {
            name: "1D Infinite Well (Box) & 3D Degeneracy",
            eq: String.raw`$E_n = \frac{n^2\pi^2\hbar^2}{2mL^2},\qquad \psi_n(x) = \sqrt{\frac{2}{L}}\sin\!\left(\frac{n\pi x}{L}\right),\qquad n = 1, 2, 3, \dots$`,
            condition: "For symmetric well [-L/2, L/2], odd n uses cos(n pi x / L) and even n uses sin(n pi x / L). Never starts at n = 0!",
            diagram: "infinite_well",
          },
          {
            name: "Quantum Harmonic Oscillator (Ladder Operators)",
            eq: String.raw`$E_n = \left(n + \frac{1}{2}\right)\hbar\omega,\qquad a|n\rangle = \sqrt{n}|n-1\rangle,\qquad a^\dagger|n\rangle = \sqrt{n+1}|n+1\rangle$` + "\n" + String.raw`$\hat{x} = \sqrt{\frac{\hbar}{2m\omega}}(a + a^\dagger),\qquad \hat{p} = i\sqrt{\frac{m\hbar\omega}{2}}(a^\dagger - a)$`,
            condition: "In every eigenstate |n>: <x> = <p> = 0, and <T> = <V> = E_n / 2. Ground state saturates uncertainty: Delta x * Delta p = hbar / 2.",
          },
          {
            name: "Step Potential & Quantum Tunneling Barrier",
            eq: String.raw`Step ($E > V_0$): $R = \left(\frac{k_1 - k_2}{k_1 + k_2}\right)^2,\ T = \frac{4k_1 k_2}{(k_1 + k_2)^2}$ | Thick barrier ($E < V_0$): $T \approx e^{-2\kappa a}$`,
            condition: "Here k_1 = sqrt(2mE)/hbar, k_2 = sqrt(2m(E-V_0))/hbar, kappa = sqrt(2m(V_0-E))/hbar. Probability current J = (hbar / 2mi)(psi* psi' - psi psi'*).",
            diagram: "tunneling_barrier",
          },
          {
            name: "Commutators, Uncertainty & Ehrenfest",
            eq: String.raw`$[\hat{x}, \hat{p}_x] = i\hbar,\qquad [L_x, L_y] = i\hbar L_z,\qquad \Delta A\,\Delta B \ge \frac{1}{2}|\langle[\hat{A}, \hat{B}]\rangle|,\qquad \frac{d\langle A \rangle}{dt} = \frac{1}{i\hbar}\langle[\hat{A}, \hat{H}]\rangle$`,
            condition: "For power-law potential V(x) = lambda |x|^n, ground state energy scales with lambda as E_0 ~ lambda^(2/(n+2)).",
          },
        ],
      },
      {
        subtopic: "Nuclear Physics & Radioactivity",
        formulas: [
          {
            name: "Nuclear Radius, Binding Energy & Q-Value",
            eq: String.raw`$R = R_0 A^{1/3}\ (R_0 \approx 1.2\text{ fm}),\qquad Q = (M_{\text{reactants}} - M_{\text{products}})c^2 = \Delta B_{\text{products}} - \Delta B_{\text{reactants}}$`,
            condition: "Nuclear density is nearly CONSTANT (independent of mass number A). Q > 0 means exothermic (spontaneous); Q < 0 requires threshold KE.",
          },
          {
            name: "Radioactive Decay Law & Serial Decay (A -> B -> C)",
            eq: String.raw`$N(t) = N_0 e^{-\lambda t},\quad t_{1/2} = \frac{\ln 2}{\lambda} = \tau\ln 2,\quad t_{\max}(B) = \frac{\ln(\lambda_2/\lambda_1)}{\lambda_2 - \lambda_1}$`,
            condition: "Secular equilibrium (lambda_1 << lambda_2): N_2/N_1 = lambda_1/lambda_2 (activities equal). Transient equilibrium (lambda_1 < lambda_2): N_2/N_1 = lambda_1/(lambda_2 - lambda_1).",
          },
        ],
      },
    ],
  },
  {
    id: "solid",
    title: "Solid State & Electronics",
    short: "Solid State",
    sections: [
      {
        subtopic: "Crystal Structure & X-Ray Diffraction",
        formulas: [
          {
            name: "Cubic Unit Cells (SC, BCC, FCC) & Packing Fraction",
            eq: String.raw`SC: $Z=1,\text{ CN}=6,\ a=2r,\ \text{APF}=52\%$ | BCC: $Z=2,\text{ CN}=8,\ a=\frac{4r}{\sqrt{3}},\ \text{APF}=68\%$ | FCC: $Z=4,\text{ CN}=12,\ a=2\sqrt{2}\,r,\ \text{APF}=74\%$`,
            condition: "Reciprocal lattice of SC is SC; BCC <-> FCC are reciprocal lattices of each other! Diamond cubic has Z = 8, CN = 4, APF = 34%.",
            diagram: "cubic_lattices",
          },
          {
            name: "Bragg's Law, Interplanar Spacing & Systematic Absences",
            eq: String.raw`$2d_{hkl}\sin\theta = n\lambda,\qquad d_{hkl} = \frac{a}{\sqrt{h^2 + k^2 + l^2}}$` + "\n" + String.raw`Allowed peaks: SC (all $hkl$) | BCC ($h+k+l$ even) | FCC ($h,k,l$ all even or all odd)`,
            condition: "Wait for the trap: sin^2(theta) ratio of first peaks gives lattice type! SC -> 1:2:3:4:5:6; BCC -> 1:2:3:4:5:6 (starts at 110: h^2+k^2+l^2=2,4,6); FCC -> 3:4:8:11:12!",
            diagram: "bragg_diffraction",
          },
        ],
      },
      {
        subtopic: "Semiconductors, Diodes & BJTs",
        formulas: [
          {
            name: "Intrinsic & Extrinsic Semiconductors + Hall Effect",
            eq: String.raw`$np = n_i^2 \propto T^3 e^{-E_g/k_B T},\qquad \sigma = e(n\mu_e + p\mu_h),\qquad R_H = \frac{1}{q n},\qquad V_H = \frac{I B}{n q t}$`,
            condition: "Mass-action law np = n_i^2 holds in thermal equilibrium for BOTH intrinsic and doped semiconductors. R_H < 0 for n-type (electrons), R_H > 0 for p-type (holes).",
          },
          {
            name: "p-n Junction Depletion Width & Zener Regulator",
            eq: String.raw`$N_A x_p = N_D x_n,\qquad W = \sqrt{\frac{2\epsilon}{e}\left(\frac{1}{N_A} + \frac{1}{N_D}\right)(V_{\text{bi}} + V_R)},\qquad I_S = I_Z + I_L$`,
            condition: "Depletion layer penetrates MORE deeply into the lightly doped side! Zener regulates ONLY when V_Thevenin = V_in * R_L / (R_s + R_L) >= V_Z.",
            diagram: "zener_regulator",
          },
          {
            name: "BJT Currents & DC Operating Point (Q-Point)",
            eq: String.raw`$I_E = I_B + I_C,\qquad I_C = \beta I_B,\qquad \alpha = \frac{\beta}{\beta + 1},\qquad V_{CE} = V_{CC} - I_C R_C - I_E R_E$`,
            condition: "Active mode requires Base-Emitter forward biased (V_BE approx 0.7 V for Si) and Collector-Base reverse biased (V_CE > V_CE,sat approx 0.2 V).",
          },
        ],
      },
      {
        subtopic: "Op-Amps & Digital Electronics",
        formulas: [
          {
            name: "Ideal Op-Amp Configurations (Virtual Short)",
            eq: String.raw`Inverting: $V_o = -\frac{R_f}{R_1}V_i$ | Non-Inverting: $V_o = \left(1 + \frac{R_f}{R_1}\right)V_i$ | Integrator: $V_o = -\frac{1}{RC}\int V_i\,dt$`,
            condition: "Virtual short (V+ = V-) holds ONLY with NEGATIVE feedback and when output is NOT saturated (|V_o| < V_sat)! Zero current enters both op-amp input terminals.",
            diagram: "opamp_inverting",
          },
          {
            name: "Boolean Algebra, De Morgan & Universal Gates",
            eq: String.raw`$\overline{A + B} = \bar{A}\cdot\bar{B},\qquad \overline{A\cdot B} = \bar{A} + \bar{B},\qquad A \oplus B = \bar{A}B + A\bar{B},\qquad A + \bar{A}B = A + B$`,
            condition: "NAND and NOR are universal gates. Tied-input NAND or NOR acts as a NOT gate. XOR with 1 inverts (A xor 1 = A_bar); XOR with 0 passes through (A xor 0 = A).",
          },
        ],
      },
    ],
  },
];
