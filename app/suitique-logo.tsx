type SuitiqueLogoProps = {
  className?: string;
  /** Hide the wordmark and show only the lapel mark. */
  markOnly?: boolean;
};

export function SuitiqueMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="14" fill="#111315" />
      <path fill="#f6f5f2" d="M15 11H25L32 40L29 47L17 25L20 21L15 19Z" />
      <path fill="#f6f5f2" d="M49 11H39L32 40L35 47L47 25L44 21L49 19Z" />
      <circle cx="32" cy="53" r="3.4" fill="#b85d3b" />
    </svg>
  );
}

export default function SuitiqueLogo({ className, markOnly = false }: SuitiqueLogoProps) {
  return (
    <span className={`suitiqueLogo${className ? ` ${className}` : ""}`} aria-label="Suitique" role="img">
      <SuitiqueMark className="suitiqueLogoMark" />
      {!markOnly && <span className="suitiqueLogoWord" aria-hidden="true">Suitique</span>}
    </span>
  );
}
