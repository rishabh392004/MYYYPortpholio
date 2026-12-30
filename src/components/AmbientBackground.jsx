export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-[760px] z-0 overflow-hidden"
    >
      {/* Pure CSS static atmospheric glow — zero fixed repaint cost during scrolling */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% -15%, var(--ambient-top), transparent 70%), radial-gradient(circle at 82% 18%, var(--ambient-warm), transparent 46%)',
        }}
      />

      {/* Ultra-subtle hairline grid strictly behind the top hero area, fading smoothly to nothing */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--grid-line) 1px, transparent 1px), linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          backgroundPosition: 'center top',
          maskImage:
            'linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.35) 55%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.35) 55%, transparent 100%)',
        }}
      />
    </div>
  );
}
