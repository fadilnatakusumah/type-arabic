interface StarMarkProps {
  size?: number;
  className?: string;
  title?: string;
}

/**
 * The TypeArabic mark: an eight-fold star built from two overlapping squares,
 * with a cut-out centre. Geometric, not calligraphic — readable at 16 px.
 */
export function StarMark({ size = 20, className, title }: StarMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 1024 1024"
      className={className}
      role={title ? 'img' : 'presentation'}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      <g fill="currentColor">
        <polygon points="512,132 892,512 512,892 132,512" />
        <rect x="243.3" y="243.3" width="537.4" height="537.4" />
      </g>
      <circle cx="512" cy="512" r="92" fill="var(--bg)" />
    </svg>
  );
}