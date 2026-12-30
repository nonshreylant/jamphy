// Shared layout for every homepage section, so they keep one left edge, one text scale
// and one rhythm. "hold" is how long a section stays put while the visitor scrolls.
export function Chapter({ hold = "", bare = false, children }) {
  return (
    <div className={`relative ${hold}`}>
      <div data-chapter className={`relative min-h-[100svh] ${hold ? "sticky top-0" : ""}`}>
        {bare ? (
          children
        ) : (
          <div className="relative mx-auto flex min-h-[100svh] w-full max-w-5xl flex-col justify-center px-6 py-14 sm:px-10">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}

export function Heading({ children }) {
  return (
    <h2 className="max-w-[17ch] text-[2.25rem] font-light leading-[1.08] tracking-tight text-balance text-white sm:text-[3.5rem]">
      {children}
    </h2>
  );
}

export function Lede({ children }) {
  return (
    <p className="mt-4 max-w-[46ch] text-base font-light leading-relaxed text-pretty text-zinc-300 sm:mt-5 sm:text-lg">
      {children}
    </p>
  );
}

// The same glass pill as the button on the first screen.
export const pill =
  "inline-flex min-h-[48px] items-center justify-center rounded-[2rem] border border-white/15 bg-white/[0.06] px-7 text-sm font-medium tracking-wide text-white/90 transition-colors hover:bg-white/[0.12] disabled:border-white/[0.06] disabled:bg-transparent disabled:text-zinc-600";
