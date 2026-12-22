// Clean, syllabus-complete IIT JAM Physics Constants & Formula Reference
// Each formula uses cleanly stacked `eqs` lines and proper LaTeX in `condition` so nothing overflows or clashes.

export const OFFICIAL_CONSTANTS = [
  {
    group: "Electromagnetism & Light",
    items: [
      { label: "Speed of light", symbol: String.raw`$c$`, value: String.raw`$3.0 \times 10^{8}\ \text{m s}^{-1}$`, raw: "3e8" },
      { label: "Permittivity of free space", symbol: String.raw`$\epsilon_0$`, value: String.raw`$8.854 \times 10^{-12}\ \text{C}^2\text{N}^{-1}\text{m}^{-2}$`, raw: "8.854e-12" },
      { label: "Permeability of free space", symbol: String.raw`$\mu_0$`, value: String.raw`$4\pi \times 10^{-7}\ \text{N A}^{-2}$`, raw: "1.256637e-6" },
      { label: "Elementary charge", symbol: String.raw`$e$`, value: String.raw`$1.602 \times 10^{-19}\ \text{C}$`, raw: "1.602e-19" },
      { label: "Coulomb constant", symbol: String.raw`$\frac{1}{4\pi\epsilon_0}$`, value: String.raw`$8.99 \times 10^{9}\ \text{N m}^2\text{C}^{-2}$`, raw: "8.99e9" },
      { label: "Impedance of free space", symbol: String.raw`$Z_0$`, value: String.raw`$377\ \Omega$`, raw: "377" },
    ],
  },
  {
    group: "Quantum, Atomic & Nuclear",
    items: [
      { label: "Planck's constant", symbol: String.raw`$h$`, value: String.raw`$6.626 \times 10^{-34}\ \text{J s} = 4.136 \times 10^{-15}\ \text{eV s}$`, raw: "6.626e-34" },
      { label: "Reduced Planck constant", symbol: String.raw`$\hbar$`, value: String.raw`$1.055 \times 10^{-34}\ \text{J s} = 6.582 \times 10^{-16}\ \text{eV s}$`, raw: "1.055e-34" },
      { label: "Photon shortcut", symbol: String.raw`$hc$`, value: String.raw`$1240\ \text{eV nm}$`, raw: "1240" },
      { label: "Electron mass", symbol: String.raw`$m_e$`, value: String.raw`$9.11 \times 10^{-31}\ \text{kg} = 0.511\ \text{MeV}/c^2$`, raw: "9.11e-31" },
      { label: "Proton mass", symbol: String.raw`$m_p$`, value: String.raw`$1.6726 \times 10^{-27}\ \text{kg} = 938.27\ \text{MeV}/c^2$`, raw: "1.6726e-27" },
      { label: "Neutron mass", symbol: String.raw`$m_n$`, value: String.raw`$1.6749 \times 10^{-27}\ \text{kg} = 939.57\ \text{MeV}/c^2$`, raw: "1.6749e-27" },
      { label: "Atomic mass unit", symbol: String.raw`$1\ \text{u}$`, value: String.raw`$931.5\ \text{MeV}/c^2$`, raw: "931.5" },
      { label: "Hydrogen ground state", symbol: String.raw`$E_1$`, value: String.raw`$-13.6\ \text{eV}$`, raw: "-13.6" },
      { label: "Bohr radius", symbol: String.raw`$a_0$`, value: String.raw`$0.529\ \text{\AA}$`, raw: "0.529e-10" },
      { label: "Rydberg constant", symbol: String.raw`$R_\infty$`, value: String.raw`$1.097 \times 10^{7}\ \text{m}^{-1}$`, raw: "1.097e7" },
      { label: "Compton wavelength", symbol: String.raw`$\lambda_C$`, value: String.raw`$2.426 \times 10^{-12}\ \text{m}$`, raw: "2.426e-12" },
      { label: "Bohr magneton", symbol: String.raw`$\mu_B$`, value: String.raw`$9.274 \times 10^{-24}\ \text{J T}^{-1}$`, raw: "9.274e-24" },
    ],
  },
  {
    group: "Thermodynamics & Gravitation",
    items: [
      { label: "Boltzmann constant", symbol: String.raw`$k_B$`, value: String.raw`$1.38 \times 10^{-23}\ \text{J K}^{-1} = 8.617 \times 10^{-5}\ \text{eV K}^{-1}$`, raw: "1.38e-23" },
      { label: "Thermal energy (300 K)", symbol: String.raw`$k_B T$`, value: String.raw`$25.85\ \text{meV} \approx \frac{1}{40}\ \text{eV}$`, raw: "0.02585" },
      { label: "Universal gas constant", symbol: String.raw`$R$`, value: String.raw`$8.314\ \text{J mol}^{-1}\text{K}^{-1}$`, raw: "8.314" },
      { label: "Avogadro's number", symbol: String.raw`$N_A$`, value: String.raw`$6.022 \times 10^{23}\ \text{mol}^{-1}$`, raw: "6.022e23" },
      { label: "Stefan-Boltzmann constant", symbol: String.raw`$\sigma$`, value: String.raw`$5.67 \times 10^{-8}\ \text{W m}^{-2}\text{K}^{-4}$`, raw: "5.67e-8" },
      { label: "Wien constant", symbol: String.raw`$\lambda_{\max} T$`, value: String.raw`$2.898 \times 10^{-3}\ \text{m K}$`, raw: "2.898e-3" },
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
            name: "Taylor & Maclaurin Expansions",
            eqs: [
              String.raw`$f(x) = \sum_{n=0}^{\infty} \frac{f^{(n)}(a)}{n!}(x - a)^n$`,
              String.raw`$\ln(1+x) = x - \frac{x^2}{2} + \frac{x^3}{3} - \cdots$`,
              String.raw`$(1+x)^n = 1 + nx + \frac{n(n-1)}{2!}x^2 + \cdots$`,
            ],
            condition: String.raw`$\ln(1+x)$ converges for $-1 < x \le 1$; binomial series requires $|x| < 1$.`,
          },
          {
            name: "Extrema of Two Variables",
            eqs: [
              String.raw`$f_x = 0,\quad f_y = 0,\quad D = f_{xx}f_{yy} - f_{xy}^2$`,
            ],
            condition: String.raw`$D > 0, f_{xx} > 0$: min; $D > 0, f_{xx} < 0$: max; $D < 0$: saddle; $D = 0$: inconclusive.`,
          },
          {
            name: "Jacobian Transformation",
            eqs: [
              String.raw`$dx\,dy = \left|\frac{\partial(x,y)}{\partial(u,v)}\right|du\,dv$`,
            ],
            condition: String.raw`Always take the absolute value $|J|$ inside multiple integrals.`,
          },
          {
            name: "Gaussian & Gamma Integrals",
            eqs: [
              String.raw`$\int_0^\infty e^{-\alpha x^2}\,dx = \frac{1}{2}\sqrt{\frac{\pi}{\alpha}}$`,
              String.raw`$\int_0^\infty x^n e^{-\alpha x}\,dx = \frac{\Gamma(n+1)}{\alpha^{n+1}},\quad \Gamma\!\left(\frac{1}{2}\right) = \sqrt{\pi}$`,
            ],
            condition: String.raw`Valid for $\operatorname{Re}(\alpha) > 0$. Use $\Gamma(z+1) = z\,\Gamma(z)$ and $\Gamma(n+1) = n!$.`,
          },
        ],
      },
      {
        subtopic: "Vector Calculus & Coordinates",
        formulas: [
          {
            name: "Curvilinear Volume Elements",
            eqs: [
              String.raw`Cylindrical: $dV = \rho\,d\rho\,d\phi\,dz$`,
              String.raw`Spherical: $dV = r^2\sin\theta\,dr\,d\theta\,d\phi$`,
            ],
            condition: String.raw`Spherical limits: $r \in [0,\infty)$, $\theta \in [0,\pi]$, $\phi \in [0,2\pi)$.`,
            diagram: "spherical_coords",
          },
          {
            name: "Gauss Divergence & Stokes' Theorems",
            eqs: [
              String.raw`$\iiint_V (\vec{\nabla}\cdot\vec{F})\,dV = \oiint_S \vec{F}\cdot d\vec{S}$`,
              String.raw`$\iint_S (\vec{\nabla}\times\vec{F})\cdot d\vec{S} = \oint_C \vec{F}\cdot d\vec{l}$`,
            ],
            condition: String.raw`Gauss needs a closed surface $S$ (outward normal); Stokes applies to any open surface $S$ bounded by $C$.`,
          },
          {
            name: "Vector Identities & Conservative Fields",
            eqs: [
              String.raw`$\vec{\nabla}\times(\vec{\nabla}\phi) = \vec{0},\qquad \vec{\nabla}\cdot(\vec{\nabla}\times\vec{A}) = 0$`,
              String.raw`$\vec{\nabla}\times(\vec{\nabla}\times\vec{A}) = \vec{\nabla}(\vec{\nabla}\cdot\vec{A}) - \nabla^2\vec{A}$`,
            ],
            condition: String.raw`$\vec{\nabla}\times\vec{F} = \vec{0}$ on a simply connected domain implies $\vec{F} = -\vec{\nabla}V$.`,
          },
          {
            name: "Directional Derivative",
            eqs: [
              String.raw`$D_{\hat{u}} f = \vec{\nabla} f \cdot \hat{u}$`,
            ],
            condition: String.raw`$\hat{u}$ must be normalized ($|\hat{u}| = 1$). Maximum rate of change is $|\vec{\nabla}f|$ along $\vec{\nabla}f$.`,
          },
        ],
      },
      {
        subtopic: "Fourier Series & ODEs",
        formulas: [
          {
            name: "Fourier Series on $(-L, L)$",
            eqs: [
              String.raw`$f(x) = \frac{a_0}{2} + \sum_{n=1}^{\infty}\left(a_n\cos\frac{n\pi x}{L} + b_n\sin\frac{n\pi x}{L}\right)$`,
              String.raw`$a_n = \frac{1}{L}\int_{-L}^{L} f(x)\cos\frac{n\pi x}{L}\,dx,\quad b_n = \frac{1}{L}\int_{-L}^{L} f(x)\sin\frac{n\pi x}{L}\,dx$`,
            ],
            condition: String.raw`Even $f(x) \Rightarrow b_n = 0$; odd $f(x) \Rightarrow a_n = 0$. Converges to $\frac{1}{2}[f(x^+) + f(x^-)]$ at jumps.`,
          },
          {
            name: "First-Order Linear ODE",
            eqs: [
              String.raw`$\frac{dy}{dx} + P(x)y = Q(x)$`,
              String.raw`$\mu(x) = e^{\int P(x)\,dx},\qquad y\mu = \int Q(x)\mu(x)\,dx + C$`,
            ],
            condition: String.raw`Divide through first so the coefficient of $\frac{dy}{dx}$ is $1$.`,
          },
          {
            name: "Exact ODE Condition",
            eqs: [
              String.raw`$M(x,y)\,dx + N(x,y)\,dy = 0 \iff \frac{\partial M}{\partial y} = \frac{\partial N}{\partial x}$`,
            ],
            condition: String.raw`When exact, integrate $M$ w.r.t. $x$ plus terms of $N$ independent of $x$ w.r.t. $y$.`,
          },
        ],
      },
      {
        subtopic: "Matrices, Complex Analysis & Errors",
        formulas: [
          {
            name: "Trace, Determinant & Matrix Exponential",
            eqs: [
              String.raw`$\operatorname{Tr}(A) = \sum \lambda_i,\qquad \det(A) = \prod \lambda_i,\qquad \det(e^A) = e^{\operatorname{Tr}(A)}$`,
            ],
            condition: String.raw`Holds for all square matrices (counting multiplicity). Cayley–Hamilton: $A$ satisfies its own characteristic polynomial.`,
          },
          {
            name: "Hermitian, Unitary & Orthogonal Matrices",
            eqs: [
              String.raw`Hermitian ($A^\dagger = A$): $\lambda \in \mathbb{R}$`,
              String.raw`Unitary ($A^\dagger = A^{-1}$): $|\lambda| = 1$`,
              String.raw`Orthogonal ($A^T = A^{-1}$): $\det A = \pm 1$`,
            ],
            condition: String.raw`Eigenvectors of distinct eigenvalues of Hermitian or Unitary matrices are orthogonal.`,
          },
          {
            name: "Cauchy–Riemann & Residue Theorem",
            eqs: [
              String.raw`$u_x = v_y,\qquad u_y = -v_x$`,
              String.raw`$\oint_C f(z)\,dz = 2\pi i \sum \operatorname{Res}(f, z_k)$`,
            ],
            condition: String.raw`Include only poles strictly inside counterclockwise contour $C$. Simple pole: $\lim_{z\to z_0}(z-z_0)f(z)$.`,
            diagram: "contour_residue",
          },
          {
            name: "Propagation of Independent Errors",
            eqs: [
              String.raw`$Z = \frac{A^p B^q}{C^r} \implies \frac{\sigma_Z}{Z} = \sqrt{\left(p\frac{\sigma_A}{A}\right)^2 + \left(q\frac{\sigma_B}{B}\right)^2 + \left(r\frac{\sigma_C}{C}\right)^2}$`,
            ],
            condition: String.raw`Quadrature holds for statistically independent random errors; worst-case bound sums absolute fractional errors.`,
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
            eqs: [
              String.raw`$\vec{v} = \dot{r}\,\hat{r} + r\dot{\theta}\,\hat{\theta}$`,
              String.raw`$\vec{a} = (\ddot{r} - r\dot{\theta}^2)\hat{r} + (r\ddot{\theta} + 2\dot{r}\dot{\theta})\hat{\theta}$`,
            ],
            condition: String.raw`Valid for any planar motion; do not drop the $2\dot{r}\dot{\theta}\,\hat{\theta}$ term when $r$ varies.`,
            diagram: "polar_coords",
          },
          {
            name: "Friction & Motion on an Incline",
            eqs: [
              String.raw`$f_s \le \mu_s N,\qquad f_k = \mu_k N$`,
              String.raw`$a_{\text{down}} = g(\sin\theta - \mu_k\cos\theta)$`,
            ],
            condition: String.raw`Static friction is self-adjusting ($f_s = mg\sin\theta$ at rest, not $\mu_s N$ unless on the verge of slipping).`,
            diagram: "incline_wedge",
          },
          {
            name: "Work-Energy Theorem & Equilibrium",
            eqs: [
              String.raw`$W_{\text{all}} = \Delta K,\qquad \vec{F} = -\vec{\nabla}U$`,
              String.raw`Stable equilibrium: $U'(x_0) = 0,\quad U''(x_0) > 0$`,
            ],
            condition: String.raw`$W_{\text{all}} = \Delta K$ holds for all forces; $K + U = \text{const}$ holds only when non-conservative work vanishes.`,
          },
          {
            name: "Variable Mass (Rocket Equation)",
            eqs: [
              String.raw`$m\frac{d\vec{v}}{dt} = \vec{F}_{\text{ext}} + \vec{v}_{\text{rel}}\frac{dm}{dt}$`,
              String.raw`$v(t) = v_0 + u\ln\!\left(\frac{m_0}{m}\right) - gt$`,
            ],
            condition: String.raw`$\vec{v}_{\text{rel}}$ is exhaust velocity relative to the rocket ($\frac{dm}{dt} < 0$). Include $-gt$ only for vertical launch.`,
          },
        ],
      },
      {
        subtopic: "Non-Inertial Frames",
        formulas: [
          {
            name: "Forces in a Rotating Frame",
            eqs: [
              String.raw`$\vec{F}_{\text{Cor}} = -2m(\vec{\omega}\times\vec{v}')$`,
              String.raw`$\vec{F}_{\text{cfg}} = -m\,\vec{\omega}\times(\vec{\omega}\times\vec{r}')$`,
            ],
            condition: String.raw`Coriolis force acts only when $\vec{v}' \neq \vec{0}$ and does zero work (always $\perp \vec{v}'$).`,
          },
          {
            name: "Coriolis Deflection on Earth",
            eqs: [
              String.raw`$\Delta x_{\text{east}} = \frac{1}{3}\omega\cos\lambda\sqrt{\frac{8h^3}{g}}$`,
            ],
            condition: String.raw`$\lambda$ is latitude ($0$ at equator, $\pi/2$ at poles). Horizontal motion deflects right in N. Hemisphere.`,
          },
        ],
      },
      {
        subtopic: "Central Force & Gravitation",
        formulas: [
          {
            name: "Reduced Mass & Effective Potential",
            eqs: [
              String.raw`$\mu = \frac{m_1 m_2}{m_1 + m_2},\qquad V_{\text{eff}}(r) = V(r) + \frac{\ell^2}{2\mu r^2}$`,
            ],
            condition: String.raw`Circular orbit satisfies $V'_{\text{eff}}(r_0) = 0$; stable iff $V''_{\text{eff}}(r_0) > 0$.`,
            diagram: "effective_potential",
          },
          {
            name: "Keplerian Orbits & Eccentricity",
            eqs: [
              String.raw`$\varepsilon = \sqrt{1 + \frac{2E\ell^2}{\mu(GMm)^2}},\qquad E = -\frac{GMm}{2a}$`,
              String.raw`$T^2 = \frac{4\pi^2 a^3}{GM},\qquad \frac{dA}{dt} = \frac{\ell}{2\mu}$`,
            ],
            condition: String.raw`Valid for $1/r$ potentials. $E < 0$: ellipse; $E = 0$: parabola; $E > 0$: hyperbola. $E$ depends only on $a$.`,
          },
          {
            name: "Virial Theorem & Escape Speed",
            eqs: [
              String.raw`For $V(r) \propto r^n$: $\quad 2\langle K \rangle = n\langle V \rangle$`,
              String.raw`$v_{\text{orb}} = \sqrt{\frac{GM}{r}},\qquad v_{\text{esc}} = \sqrt{2}\,v_{\text{orb}}$`,
            ],
            condition: String.raw`Virial theorem holds for bound periodic orbits (gravity $n = -1 \Rightarrow \langle K\rangle = -E$).`,
          },
        ],
      },
      {
        subtopic: "Collisions, Rigid Body & Fluids",
        formulas: [
          {
            name: "Collisions & Coefficient of Restitution",
            eqs: [
              String.raw`$e = \frac{v_2 - v_1}{u_1 - u_2},\qquad \Delta K_{\text{loss}} = \frac{1}{2}\mu(u_1 - u_2)^2(1 - e^2)$`,
            ],
            condition: String.raw`$e = 1$: elastic; $e = 0$: perfectly inelastic. Equal-mass 2D elastic hit on stationary target exits at $90^\circ$.`,
          },
          {
            name: "Parallel & Perpendicular Axis Theorems",
            eqs: [
              String.raw`$I = I_{\text{cm}} + Md^2,\qquad I_z = I_x + I_y$`,
            ],
            condition: String.raw`Parallel axis must reference $I_{\text{cm}}$; perpendicular axis holds only for flat 2D planar laminas.`,
          },
          {
            name: "Moments of Inertia & Pure Rolling",
            eqs: [
              String.raw`Rod: $\frac{1}{12}ML^2$ | Ring: $MR^2$ | Disk: $\frac{1}{2}MR^2$`,
              String.raw`Hollow sphere: $\frac{2}{3}MR^2$ | Solid sphere: $\frac{2}{5}MR^2$`,
              String.raw`Incline rolling: $a = \frac{g\sin\theta}{1 + I_{\text{cm}}/(MR^2)}$`,
            ],
            condition: String.raw`Pure rolling requires $v_{\text{cm}} = \omega R$ and $\mu_s \ge \frac{\tan\theta}{1 + MR^2/I_{\text{cm}}}$.`,
            diagram: "moments_inertia",
          },
          {
            name: "Bernoulli, Poiseuille & Stokes' Law",
            eqs: [
              String.raw`$P + \frac{1}{2}\rho v^2 + \rho gh = \text{const},\qquad A_1 v_1 = A_2 v_2$`,
              String.raw`$Q = \frac{\pi \Delta P\, r^4}{8\eta L},\qquad F_d = 6\pi\eta r v$`,
            ],
            condition: String.raw`Bernoulli assumes steady, incompressible, inviscid flow along a streamline. Terminal speed $v_T \propto r^2$.`,
          },
        ],
      },
    ],
  },
  {
    id: "waves",
    title: "Oscillations, Waves & Optics",
    short: "Waves",
    sections: [
      {
        subtopic: "Oscillations & Resonance",
        formulas: [
          {
            name: "Simple & Physical Pendulum",
            eqs: [
              String.raw`$T_{\text{simple}} = 2\pi\sqrt{\frac{L}{g}},\qquad T_{\text{phys}} = 2\pi\sqrt{\frac{I}{mgd}}$`,
            ],
            condition: String.raw`Small-angle limit ($\sin\theta \approx \theta$). $I$ is about the pivot (not CM), $d$ is pivot-to-CM distance.`,
          },
          {
            name: "Damped & Forced Resonance",
            eqs: [
              String.raw`$\omega_d = \sqrt{\omega_0^2 - \gamma^2},\qquad Q = \frac{\omega_0}{2\gamma}$`,
              String.raw`$\omega_{\text{amp,max}} = \sqrt{\omega_0^2 - 2\gamma^2},\qquad \omega_{\text{power,max}} = \omega_0$`,
            ],
            condition: String.raw`Underdamped: $\gamma < \omega_0$; critical: $\gamma = \omega_0$; overdamped: $\gamma > \omega_0$. Amplitude peaks below $\omega_0$.`,
            diagram: "damped_osc",
          },
        ],
      },
      {
        subtopic: "Waves, Dispersion & Sound",
        formulas: [
          {
            name: "Phase & Group Velocity",
            eqs: [
              String.raw`$v_p = \frac{\omega}{k},\qquad v_g = \frac{d\omega}{dk} = v_p - \lambda\frac{dv_p}{d\lambda}$`,
            ],
            condition: String.raw`Normal dispersion ($\frac{dv_p}{d\lambda} > 0 \Rightarrow v_g < v_p$); anomalous ($v_g > v_p$).`,
          },
          {
            name: "Doppler Effect & Organ Pipes",
            eqs: [
              String.raw`$f' = f_0\frac{v \pm v_o}{v \mp v_s}$`,
              String.raw`Open: $f_n = \frac{nv}{2L}$ | Closed: $f_n = \frac{(2n-1)v}{4L}$`,
            ],
            condition: String.raw`Upper signs for approaching, lower for receding. Closed pipes produce odd harmonics only.`,
          },
        ],
      },
      {
        subtopic: "Optics: Lenses, Interference, Diffraction & Polarization",
        formulas: [
          {
            name: "Thin Lenses & Equivalent Focal Length",
            eqs: [
              String.raw`$\frac{1}{v} - \frac{1}{u} = \frac{1}{f} = (n - 1)\left(\frac{1}{R_1} - \frac{1}{R_2}\right)$`,
              String.raw`$\frac{1}{F} = \frac{1}{f_1} + \frac{1}{f_2} - \frac{d}{f_1 f_2}$`,
            ],
            condition: String.raw`Cartesian sign convention: incident light left to right; distances left of lens are negative.`,
          },
          {
            name: "YDSE, Thin Film & Newton's Rings",
            eqs: [
              String.raw`YDSE: $\beta = \frac{\lambda D}{d}$ | Newton's rings (dark): $r_n = \sqrt{n\lambda R}$`,
              String.raw`Thin film (reflected, 1 $\pi$-flip): $2\mu t\cos r = \left(m + \frac{1}{2}\right)\lambda$ (bright)`,
            ],
            condition: String.raw`Count $\pi$ phase flips ($n_{\text{low}} \to n_{\text{high}}$ adds $\pi$). With $0$ or $2$ flips, bright condition becomes $m\lambda$.`,
            diagram: "thin_film",
          },
          {
            name: "Michelson Interferometer",
            eqs: [
              String.raw`Mirror shift: $2\Delta d = m\lambda$`,
              String.raw`Slab insertion: $2(\mu - 1)t = m\lambda$`,
            ],
            condition: String.raw`Factor of $2$ accounts for the round-trip beam path (for YDSE single-pass slab, drop the $2$).`,
          },
          {
            name: "Single Slit, Grating & Rayleigh Criterion",
            eqs: [
              String.raw`Single slit: $I = I_0\left(\frac{\sin\beta}{\beta}\right)^2,\quad \beta = \frac{\pi a\sin\theta}{\lambda}$`,
              String.raw`Grating: $(a+b)\sin\theta = m\lambda,\quad R = mN$`,
              String.raw`Circular aperture: $\theta_{\min} = \frac{1.22\lambda}{D}$`,
            ],
            condition: String.raw`Missing orders occur when a grating maximum hits a single-slit minimum: $\frac{a+b}{a} = \frac{m}{p}$.`,
            diagram: "single_slit_diffraction",
          },
          {
            name: "Malus's Law, Brewster Angle & Waveplates",
            eqs: [
              String.raw`$I = I_0\cos^2\theta,\qquad \tan\theta_B = \frac{n_2}{n_1}$`,
              String.raw`$t_{\lambda/4} = \frac{\lambda}{4|n_e - n_o|},\qquad t_{\lambda/2} = \frac{\lambda}{2|n_e - n_o|}$`,
            ],
            condition: String.raw`Unpolarized light halves ($I_0/2$) through the first polarizer. At $\theta_B$, reflected and refracted rays are $\perp$.`,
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
        subtopic: "Electrostatics & Conductors",
        formulas: [
          {
            name: "Gauss's Law & Symmetric Fields",
            eqs: [
              String.raw`$\oiint \vec{E}\cdot d\vec{S} = \frac{Q_{\text{enc}}}{\epsilon_0},\qquad \vec{\nabla}\cdot\vec{E} = \frac{\rho}{\epsilon_0}$`,
              String.raw`Inside uniform sphere: $E = \frac{\rho r}{3\epsilon_0}$ | Cylinder: $E = \frac{\rho r}{2\epsilon_0}$`,
            ],
            condition: String.raw`Off-center spherical cavity (offset $\vec{d}$) inside uniform sphere has uniform field $\vec{E} = \frac{\rho\vec{d}}{3\epsilon_0}$.`,
          },
          {
            name: "Electric Dipole & Multipole Falloff",
            eqs: [
              String.raw`$V = \frac{\vec{p}\cdot\hat{r}}{4\pi\epsilon_0 r^2},\qquad \vec{E} = \frac{p}{4\pi\epsilon_0 r^3}(2\cos\theta\,\hat{r} + \sin\theta\,\hat{\theta})$`,
              String.raw`$U = -\vec{p}\cdot\vec{E},\qquad \vec{\tau} = \vec{p}\times\vec{E}$`,
            ],
            condition: String.raw`Far-field $E$ decay: monopole $1/r^2$, dipole $1/r^3$, quadrupole $1/r^4$.`,
            diagram: "electric_dipole",
          },
          {
            name: "Method of Images",
            eqs: [
              String.raw`Grounded plane ($z=0$): $q' = -q$ at $-d,\quad W = -\frac{q^2}{16\pi\epsilon_0 d}$`,
              String.raw`Grounded sphere ($R$): $q' = -\frac{R}{a}q$ at $b = \frac{R^2}{a}$`,
            ],
            condition: String.raw`Energy $W$ carries $16\pi$ (not $8\pi$) because the field exists only in the half-space $z > 0$.`,
          },
          {
            name: "Capacitors & Energy Density",
            eqs: [
              String.raw`$C_{\text{pp}} = \frac{\epsilon A}{d},\quad C_{\text{cyl}} = \frac{2\pi\epsilon L}{\ln(b/a)},\quad C_{\text{sph}} = \frac{4\pi\epsilon ab}{b-a}$`,
              String.raw`$u_E = \frac{1}{2}\vec{D}\cdot\vec{E}$`,
            ],
            condition: String.raw`Isolated: $Q$ fixed (dielectric lowers $U$ by $K$). Battery connected: $V$ fixed (dielectric raises $U$ by $K$).`,
          },
        ],
      },
      {
        subtopic: "Dielectrics & Boundary Conditions",
        formulas: [
          {
            name: "Polarization & Bound Charges",
            eqs: [
              String.raw`$\vec{D} = \epsilon_0\vec{E} + \vec{P} = \epsilon\vec{E},\qquad \oint \vec{D}\cdot d\vec{S} = Q_{\text{free}}$`,
              String.raw`$\rho_b = -\vec{\nabla}\cdot\vec{P},\qquad \sigma_b = \vec{P}\cdot\hat{n}$`,
            ],
            condition: String.raw`Total bound charge of any isolated dielectric always sums to zero.`,
          },
          {
            name: "Dielectric Interface Conditions",
            eqs: [
              String.raw`$E_{1\parallel} = E_{2\parallel},\qquad D_{2\perp} - D_{1\perp} = \sigma_f$`,
              String.raw`$\frac{\tan\theta_1}{\tan\theta_2} = \frac{\epsilon_1}{\epsilon_2}\quad (\sigma_f = 0)$`,
            ],
            condition: String.raw`With $\sigma_f = 0$, field lines bend away from the normal when entering higher permittivity ($\epsilon_2 > \epsilon_1$).`,
            diagram: "dielectric_boundary",
          },
        ],
      },
      {
        subtopic: "Magnetostatics, Induction & AC Circuits",
        formulas: [
          {
            name: "Biot–Savart & Standard B-Fields",
            eqs: [
              String.raw`Finite wire: $B = \frac{\mu_0 I}{4\pi s}(\sin\theta_1 + \sin\theta_2)$`,
              String.raw`Loop axis: $B(z) = \frac{\mu_0 I R^2}{2(R^2 + z^2)^{3/2}}$ | Solenoid: $B = \mu_0 n I$`,
            ],
            condition: String.raw`Semi-infinite wire ($\theta_1 = 0, \theta_2 = \pi/2$) gives $B = \frac{\mu_0 I}{4\pi s}$, half of an infinite wire.`,
          },
          {
            name: "Lorentz Force & Cyclotron Motion",
            eqs: [
              String.raw`$\vec{F} = q(\vec{E} + \vec{v}\times\vec{B})$`,
              String.raw`$r_c = \frac{mv_\perp}{|q|B},\qquad \omega_c = \frac{|q|B}{m}$`,
            ],
            condition: String.raw`Magnetic force does zero work; non-relativistic $\omega_c$ is independent of particle speed.`,
          },
          {
            name: "Faraday's Law & Transients",
            eqs: [
              String.raw`$\mathcal{E} = -\frac{d\Phi_B}{dt},\qquad \tau_{RC} = RC,\qquad \tau_{RL} = \frac{L}{R},\qquad u_B = \frac{B^2}{2\mu_0}$`,
            ],
            condition: String.raw`In DC steady state ($t \to \infty$), capacitors act as open circuits and ideal inductors as short circuits.`,
          },
          {
            name: "Series LCR Resonance & Q-Factor",
            eqs: [
              String.raw`$\omega_0 = \frac{1}{\sqrt{LC}},\qquad \Delta\omega = \frac{R}{L},\qquad Q = \frac{\omega_0}{\Delta\omega} = \frac{1}{R}\sqrt{\frac{L}{C}}$`,
            ],
            condition: String.raw`At $\omega = \omega_0$: impedance $Z = R$ is minimum and power factor $\cos\phi = 1$.`,
            diagram: "lcr_resonance",
          },
        ],
      },
      {
        subtopic: "Maxwell's Equations & EM Waves",
        formulas: [
          {
            name: "Maxwell's Equations",
            eqs: [
              String.raw`$\vec{\nabla}\cdot\vec{E} = \frac{\rho}{\epsilon_0},\qquad \vec{\nabla}\cdot\vec{B} = 0$`,
              String.raw`$\vec{\nabla}\times\vec{E} = -\frac{\partial\vec{B}}{\partial t},\qquad \vec{\nabla}\times\vec{B} = \mu_0\vec{J} + \mu_0\epsilon_0\frac{\partial\vec{E}}{\partial t}$`,
            ],
            condition: String.raw`Displacement current $I_d = \epsilon_0 \frac{d\Phi_E}{dt}$ preserves continuity whenever electric flux varies.`,
          },
          {
            name: "Poynting Vector, Fresnel R & Skin Depth",
            eqs: [
              String.raw`$\vec{S} = \frac{1}{\mu_0}(\vec{E}\times\vec{B}),\qquad \langle S\rangle = \frac{1}{2}\epsilon_0 c E_0^2$`,
              String.raw`$R = \left(\frac{n_1 - n_2}{n_1 + n_2}\right)^2,\qquad \delta = \sqrt{\frac{2}{\mu\omega\sigma}}$`,
            ],
            condition: String.raw`Radiation pressure is $\langle S\rangle/c$ (absorption) or $2\langle S\rangle/c$ (reflection). $R$ holds at normal incidence ($\mu_1=\mu_2$).`,
          },
        ],
      },
    ],
  },
  {
    id: "thermo",
    title: "Thermodynamics & Stat Mech",
    short: "Thermo",
    sections: [
      {
        subtopic: "Laws, Entropy & Cycles",
        formulas: [
          {
            name: "First Law, Work & Adiabatic Processes",
            eqs: [
              String.raw`$dQ = dU + P\,dV,\qquad C_P - C_V = R$`,
              String.raw`$W_{\text{iso}} = nRT\ln\frac{V_2}{V_1},\qquad W_{\text{adia}} = \frac{P_1 V_1 - P_2 V_2}{\gamma - 1}$`,
            ],
            condition: String.raw`$PV^\gamma = \text{const}$ requires a reversible adiabatic ideal-gas process. Free expansion has $Q = W = \Delta U = 0$.`,
          },
          {
            name: "Entropy Change & Mixing",
            eqs: [
              String.raw`$\Delta S = nC_V\ln\frac{T_2}{T_1} + nR\ln\frac{V_2}{V_1}$`,
              String.raw`$\Delta S_{\text{mix}} = -R(n_1\ln x_1 + n_2\ln x_2)$`,
            ],
            condition: String.raw`Entropy is a state function (evaluate along any reversible path). Identical gases yield $\Delta S_{\text{mix}} = 0$.`,
          },
          {
            name: "Carnot Efficiency & COP",
            eqs: [
              String.raw`$\eta = 1 - \frac{T_C}{T_H},\qquad \text{COP}_{\text{ref}} = \frac{T_C}{T_H - T_C},\qquad \oint \frac{dQ}{T} \le 0$`,
            ],
            condition: String.raw`Temperatures $T_H, T_C$ must be in Kelvin. Equality in Clausius's theorem holds iff reversible.`,
            diagram: "carnot_pv_ts",
          },
        ],
      },
      {
        subtopic: "Potentials, Maxwell Relations & Phase Change",
        formulas: [
          {
            name: "Potentials & Maxwell Relations",
            eqs: [
              String.raw`$dU = TdS - PdV,\qquad dH = TdS + VdP$`,
              String.raw`$dF = -SdT - PdV,\qquad dG = -SdT + VdP$`,
              String.raw`$\left(\frac{\partial T}{\partial V}\right)_S = -\left(\frac{\partial P}{\partial S}\right)_V,\quad \left(\frac{\partial S}{\partial V}\right)_T = \left(\frac{\partial P}{\partial T}\right)_V$`,
            ],
            condition: String.raw`Use the Thermodynamic Square to read all four differentials and Maxwell relations without sign slips.`,
            diagram: "thermo_square",
          },
          {
            name: "General $C_P - C_V$ & Joule–Thomson",
            eqs: [
              String.raw`$C_P - C_V = TV\frac{\alpha^2}{\kappa_T},\qquad \mu_{JT} = \left(\frac{\partial T}{\partial P}\right)_H = \frac{1}{C_P}\left[T\left(\frac{\partial V}{\partial T}\right)_P - V\right]$`,
            ],
            condition: String.raw`Throttling is isenthalpic ($H = \text{const}$). Ideal gas has $\mu_{JT} = 0$; van der Waals inversion $T_i = \frac{2a}{Rb}$.`,
          },
          {
            name: "Clausius–Clapeyron Equation",
            eqs: [
              String.raw`$\frac{dP}{dT} = \frac{L}{T(V_2 - V_1)} = \frac{\Delta S}{\Delta V}$`,
            ],
            condition: String.raw`First-order transitions ($L \neq 0$). For ice $\to$ water, $V_2 < V_1 \Rightarrow \frac{dP}{dT} < 0$.`,
          },
        ],
      },
      {
        subtopic: "Kinetic Theory of Gases",
        formulas: [
          {
            name: "Maxwell–Boltzmann Speeds & Equipartition",
            eqs: [
              String.raw`$v_p = \sqrt{\frac{2k_B T}{m}},\qquad \bar{v} = \sqrt{\frac{8k_B T}{\pi m}},\qquad v_{\text{rms}} = \sqrt{\frac{3k_B T}{m}}$`,
              String.raw`$\langle E \rangle = \frac{f}{2}k_B T,\qquad \gamma = 1 + \frac{2}{f},\qquad \lambda = \frac{1}{\sqrt{2}\pi d^2 n}$`,
            ],
            condition: String.raw`Always $v_p < \bar{v} < v_{\text{rms}}$. Diatomic $\text{N}_2$: $f = 3$ (very low $T$), $5$ (room $T$), $7$ (high $T$).`,
          },
        ],
      },
      {
        subtopic: "Statistical Mechanics",
        formulas: [
          {
            name: "Microstate Counting ($N$ Particles in $g$ States)",
            eqs: [
              String.raw`Classical (MB): $\Omega_{\text{MB}} = g^N\ \text{(distinguishable)}$`,
              String.raw`Bosons (BE): $\Omega_{\text{BE}} = \binom{N + g - 1}{N} = \frac{(N + g - 1)!}{N!\,(g - 1)!}$`,
              String.raw`Fermions (FD): $\Omega_{\text{FD}} = \binom{g}{N} = \frac{g!}{N!\,(g - N)!}$`,
            ],
            condition: String.raw`Fermions require $N \le g$ (Pauli exclusion); bosons allow unlimited occupancy per state.`,
          },
          {
            name: "Microcanonical, Canonical & Grand Canonical Ensembles",
            eqs: [
              String.raw`Microcanonical: $S = k_B\ln\Omega,\qquad \frac{1}{T} = \left(\frac{\partial S}{\partial E}\right)_{V,N}$`,
              String.raw`Canonical: $Z = \sum_i g_i e^{-\beta E_i},\quad F = -k_B T\ln Z,\quad \langle E \rangle = -\frac{\partial\ln Z}{\partial\beta}$`,
              String.raw`Grand Canonical: $\mathcal{Z} = \sum_N z^N Z_N,\quad PV = k_B T\ln\mathcal{Z},\quad \langle N \rangle = z\frac{\partial\ln\mathcal{Z}}{\partial z}$`,
            ],
            condition: String.raw`Here $\beta = \frac{1}{k_B T}$ and fugacity $z = e^{\beta\mu}$. For $N$ indistinguishable classical particles, $Z_N = Z_1^N / N!$.`,
          },
          {
            name: "Energy Fluctuations & Common Partition Functions",
            eqs: [
              String.raw`$\langle (\Delta E)^2 \rangle = k_B T^2 C_V$`,
              String.raw`Spin-$1/2$ ($\pm\mu B$): $Z = 2\cosh(\beta\mu B),\qquad M = N\mu\tanh(\beta\mu B)$`,
              String.raw`1D QHO: $Z = \frac{1}{2\sinh(\beta\hbar\omega/2)},\qquad \langle E \rangle = \hbar\omega\!\left(\frac{1}{2} + \frac{1}{e^{\beta\hbar\omega} - 1}\right)$`,
            ],
            condition: String.raw`Relative energy fluctuation $\frac{\Delta E}{\langle E\rangle} \propto \frac{1}{\sqrt{N}} \to 0$ in the thermodynamic limit. For $\mu B \ll k_B T$, $\chi \propto \frac{1}{T}$ (Curie law).`,
          },
          {
            name: "MB, Bose–Einstein & Fermi–Dirac Distributions",
            eqs: [
              String.raw`Maxwell–Boltzmann: $\langle n_i \rangle = e^{-\beta(\varepsilon_i - \mu)}$`,
              String.raw`Bose–Einstein: $\langle n_i \rangle = \frac{1}{e^{\beta(\varepsilon_i - \mu)} - 1}$`,
              String.raw`Fermi–Dirac: $\langle n_i \rangle = \frac{1}{e^{\beta(\varepsilon_i - \mu)} + 1}$`,
            ],
            condition: String.raw`Bosons always obey $\mu \le \varepsilon_0$ (photons & phonons have $\mu = 0$). Fermions obey $0 \le \langle n_i \rangle \le 1$, with $f(E_F) = \frac{1}{2}$ at any $T > 0$.`,
            diagram: "quantum_distributions",
          },
          {
            name: "Density of States & $d$-Dimensional Scaling ($E = A p^s$)",
            eqs: [
              String.raw`$g(E)\,dE \propto V E^{\frac{d}{s} - 1}\,dE,\qquad PV = \frac{s}{d}\,U$`,
            ],
            condition: String.raw`3D non-relativistic ($s=2, d=3$): $PV = \frac{2}{3}U$; 3D ultra-relativistic / photons ($s=1, d=3$): $PV = \frac{1}{3}U$; 2D non-relativistic ($s=2, d=2$): $g(E) = \text{const}$ and $PV = U$.`,
          },
          {
            name: "Degenerate Fermi Gas (3D & 2D)",
            eqs: [
              String.raw`3D ($T=0$): $E_F = \frac{\hbar^2}{2m}(3\pi^2 n)^{2/3},\quad \langle E \rangle_0 = \frac{3}{5}N E_F,\quad P_0 = \frac{2}{5}n E_F$`,
              String.raw`2D ($T=0$): $E_F = \frac{\pi\hbar^2 n}{m}$ | Low-$T$ heat capacity: $C_V = \frac{\pi^2}{2}N k_B\frac{T}{T_F}$`,
            ],
            condition: String.raw`In $d$ dimensions, $E_F \propto n^{2/d}$ and $\langle E\rangle_0 = \frac{d}{d+2} N E_F$ (spin-$1/2$ degeneracy $g_s = 2$ assumed).`,
          },
          {
            name: "Bose–Einstein Condensation, Photons & Phonons",
            eqs: [
              String.raw`3D BEC: $T_c = \frac{2\pi\hbar^2}{m k_B}\!\left(\frac{n}{\zeta(3/2)}\right)^{2/3},\qquad \frac{N_0}{N} = 1 - \left(\frac{T}{T_c}\right)^{3/2}\ (T < T_c)$`,
              String.raw`Photons ($\mu = 0$): $U \propto V T^4,\quad S \propto V T^3,\quad C_V \propto T^3$`,
              String.raw`Debye phonons ($d$ dims): $C_V \propto T^d\ (T \ll \Theta_D)$ | Metals: $C_V = \gamma T + \alpha T^3$`,
            ],
            condition: String.raw`Here $\zeta(3/2) \approx 2.612$. No BEC occurs for free non-relativistic bosons in $d \le 2$. Above $T_c$, $N_0/N = 0$.`,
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
            eqs: [
              String.raw`$\gamma = \frac{1}{\sqrt{1 - v^2/c^2}},\qquad \Delta t = \gamma\,\Delta\tau,\qquad L = \frac{L_0}{\gamma}$`,
              String.raw`$u_x = \frac{u'_x + v}{1 + u'_x v/c^2}$`,
            ],
            condition: String.raw`Proper time $\Delta\tau$ is measured by a single clock at both events. Interval $c^2\Delta t^2 - \Delta x^2$ is invariant.`,
          },
          {
            name: "Relativistic Energy & Momentum",
            eqs: [
              String.raw`$E = \gamma m_0 c^2,\qquad E^2 = (pc)^2 + (m_0 c^2)^2,\qquad K = (\gamma - 1)m_0 c^2$`,
            ],
            condition: String.raw`Use $E_{\text{tot}}^2 - (p_{\text{tot}}c)^2 = \text{inv}$ for decays and collisions. For photons ($m_0 = 0$): $E = pc$.`,
          },
        ],
      },
      {
        subtopic: "Quantum Phenomena & Atomic",
        formulas: [
          {
            name: "Photoelectric, Compton & de Broglie",
            eqs: [
              String.raw`$K_{\max} = h\nu - \phi = eV_s,\qquad \Delta\lambda = \frac{h}{m_e c}(1 - \cos\theta)$`,
              String.raw`$\lambda_e(\text{\AA}) \approx \frac{12.27}{\sqrt{V\ (\text{Volts})}}$`,
            ],
            condition: String.raw`Compton shift depends only on scattering angle $\theta$, never on incident $\lambda$. Max shift at $\theta = 180^\circ$.`,
            diagram: "compton_scattering",
          },
          {
            name: "Blackbody Radiation & Bohr Atom",
            eqs: [
              String.raw`$I = \sigma T^4,\qquad u = \frac{4\sigma}{c}T^4,\qquad P_{\text{rad}} = \frac{u}{3}$`,
              String.raw`$E_n = -\frac{13.6 Z^2}{n^2}\text{ eV},\qquad r_n = \frac{n^2 a_0}{Z}$`,
            ],
            condition: String.raw`Hydrogen $1s$: most probable radius $r_{\text{mp}} = a_0$, mean radius $\langle r \rangle = \frac{3}{2}a_0$.`,
          },
        ],
      },
      {
        subtopic: "Quantum Mechanics & Nuclear",
        formulas: [
          {
            name: "1D Infinite Well & Harmonic Oscillator",
            eqs: [
              String.raw`Box: $E_n = \frac{n^2\pi^2\hbar^2}{2mL^2},\quad \psi_n = \sqrt{\frac{2}{L}}\sin\frac{n\pi x}{L}\ (n \ge 1)$`,
              String.raw`QHO: $E_n = \left(n + \frac{1}{2}\right)\hbar\omega,\quad a|n\rangle = \sqrt{n}|n-1\rangle$`,
            ],
            condition: String.raw`In every QHO eigenstate, $\langle x\rangle = \langle p\rangle = 0$ and $\langle T\rangle = \langle V\rangle = E_n/2$.`,
            diagram: "infinite_well",
          },
          {
            name: "Step Reflection & Barrier Tunneling",
            eqs: [
              String.raw`Step ($E > V_0$): $R = \left(\frac{k_1 - k_2}{k_1 + k_2}\right)^2,\quad T = \frac{4k_1 k_2}{(k_1 + k_2)^2}$`,
              String.raw`Thick barrier ($E < V_0$): $T \approx e^{-2\kappa a},\quad \kappa = \frac{\sqrt{2m(V_0 - E)}}{\hbar}$`,
            ],
            condition: String.raw`Probability current $J = \frac{\hbar}{2mi}(\psi^*\psi' - \psi\psi'^*)$ is conserved across stationary boundaries.`,
            diagram: "tunneling_barrier",
          },
          {
            name: "Commutators, Uncertainty & Scaling",
            eqs: [
              String.raw`$[\hat{x}, \hat{p}_x] = i\hbar,\qquad [L_x, L_y] = i\hbar L_z,\qquad \Delta A\,\Delta B \ge \frac{1}{2}|\langle[\hat{A},\hat{B}]\rangle|$`,
            ],
            condition: String.raw`For $V(x) = \lambda |x|^n$, energy eigenvalues scale as $E \propto \lambda^{2/(n+2)}$.`,
          },
          {
            name: "Nuclear Radius & Radioactive Decay",
            eqs: [
              String.raw`$R = R_0 A^{1/3},\qquad N(t) = N_0 e^{-\lambda t},\qquad t_{1/2} = \frac{\ln 2}{\lambda}$`,
              String.raw`Serial decay ($A \to B \to C$): $t_{\max}(B) = \frac{\ln(\lambda_2/\lambda_1)}{\lambda_2 - \lambda_1}$`,
            ],
            condition: String.raw`Nuclear density is independent of $A$. Secular equilibrium ($\lambda_1 \ll \lambda_2$): $\lambda_1 N_1 = \lambda_2 N_2$.`,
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
        subtopic: "Crystal Structure & XRD",
        formulas: [
          {
            name: "Cubic Unit Cells (SC, BCC, FCC)",
            eqs: [
              String.raw`SC: $Z = 1,\ \text{CN} = 6,\ a = 2r,\ \text{APF} = 52\%$`,
              String.raw`BCC: $Z = 2,\ \text{CN} = 8,\ a = \frac{4r}{\sqrt{3}},\ \text{APF} = 68\%$`,
              String.raw`FCC: $Z = 4,\ \text{CN} = 12,\ a = 2\sqrt{2}\,r,\ \text{APF} = 74\%$`,
            ],
            condition: String.raw`Reciprocal of BCC is FCC (and vice versa). Diamond cubic has $Z = 8$, $\text{CN} = 4$, $\text{APF} = 34\%$.`,
          },
          {
            name: "Bragg's Law & Systematic Absences",
            eqs: [
              String.raw`$2d_{hkl}\sin\theta = n\lambda,\qquad d_{hkl} = \frac{a}{\sqrt{h^2 + k^2 + l^2}}$`,
            ],
            condition: String.raw`Allowed $(hkl)$: SC (all); BCC ($h+k+l$ even); FCC ($h,k,l$ all even or all odd).`,
            diagram: "bragg_diffraction",
          },
        ],
      },
      {
        subtopic: "Semiconductors, Diodes & BJTs",
        formulas: [
          {
            name: "Carriers, Conductivity & Hall Effect",
            eqs: [
              String.raw`$np = n_i^2 \propto T^3 e^{-E_g/k_B T},\qquad \sigma = e(n\mu_e + p\mu_h)$`,
              String.raw`$R_H = \frac{1}{qn},\qquad V_H = \frac{IB}{nqt}$`,
            ],
            condition: String.raw`$np = n_i^2$ holds at thermal equilibrium for both intrinsic and doped crystals. $R_H < 0$ for $n$-type.`,
          },
          {
            name: "p-n Junction & Zener Regulator",
            eqs: [
              String.raw`$N_A x_p = N_D x_n,\qquad W \propto \sqrt{\left(\frac{1}{N_A} + \frac{1}{N_D}\right)(V_{\text{bi}} + V_R)}$`,
              String.raw`$I_S = I_Z + I_L$`,
            ],
            condition: String.raw`Depletion widens into the lightly doped side. Zener regulates only when $V_{\text{in}}\frac{R_L}{R_s + R_L} \ge V_Z$.`,
            diagram: "zener_regulator",
          },
          {
            name: "BJT DC Relations",
            eqs: [
              String.raw`$I_E = I_B + I_C,\qquad I_C = \beta I_B,\qquad \alpha = \frac{\beta}{\beta + 1}$`,
            ],
            condition: String.raw`Active region requires $V_{BE} \approx 0.7\text{ V}$ (Si) and $V_{CE} > V_{CE,\text{sat}} \approx 0.2\text{ V}$.`,
          },
        ],
      },
      {
        subtopic: "Op-Amps & Digital Logic",
        formulas: [
          {
            name: "Ideal Op-Amp Circuits",
            eqs: [
              String.raw`Inverting: $V_o = -\frac{R_f}{R_1}V_i$ | Non-inverting: $V_o = \left(1 + \frac{R_f}{R_1}\right)V_i$`,
              String.raw`Integrator: $V_o = -\frac{1}{RC}\int V_i\,dt$`,
            ],
            condition: String.raw`Virtual short ($V_+ = V_-$) holds only under negative feedback and below saturation ($|V_o| < V_{\text{sat}}$).`,
            diagram: "opamp_inverting",
          },
          {
            name: "De Morgan & Boolean Identities",
            eqs: [
              String.raw`$\overline{A + B} = \bar{A}\cdot\bar{B},\qquad \overline{A\cdot B} = \bar{A} + \bar{B}$`,
              String.raw`$A \oplus B = \bar{A}B + A\bar{B},\qquad A + \bar{A}B = A + B$`,
            ],
            condition: String.raw`Tied-input NAND or NOR acts as NOT. $A \oplus 1 = \bar{A}$ and $A \oplus 0 = A$.`,
          },
        ],
      },
    ],
  },
];
