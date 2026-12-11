const parts = { discover: 2, wireframe: 6, design: 8, ship: 3 } as const;

export function PrincipleIcon({ icon }: { icon: keyof typeof parts }) {
  return (
    <svg
      className={`principle-icon principle-icon-${icon}`}
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      overflow="visible"
      aria-hidden="true"
      focusable="false"
    >
      {Array.from({ length: parts[icon] }, (_, index) => (
        <use
          key={index}
          href={`/assets/know-me/work-${icon}.svg#Vector${index ? `_${index + 1}` : ""}`}
        />
      ))}
    </svg>
  );
}
