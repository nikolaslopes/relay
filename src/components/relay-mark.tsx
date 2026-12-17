type RelayMarkProps = {
  framed?: boolean;
  className?: string;
};

export function RelayMark({ framed = false, className }: RelayMarkProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      {framed ? <rect width="32" height="32" rx="8" fill="#090b10" /> : null}
      <rect x="6" y="12" width="7" height="8" rx="1.5" fill="#3dceb6" />
      <rect x="13" y="15" width="6" height="2" fill="#3dceb6" />
      <rect x="19" y="12" width="7" height="8" rx="1.5" fill="#3dceb6" />
    </svg>
  );
}
