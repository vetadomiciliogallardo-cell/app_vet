import Link from "next/link";

export function Logo({
  compact = false,
  tone = "dark",
}: {
  compact?: boolean;
  tone?: "dark" | "white";
}) {
  const light = tone === "white";
  return (
    <Link href="/" className="group flex items-center gap-2.5">
      <span
        className={`grid size-10 shrink-0 place-items-center rounded-xl shadow-sm transition-transform group-hover:-rotate-6 ${
          light ? "bg-white text-brand" : "bg-brand text-cream"
        }`}
      >
        <svg viewBox="0 0 24 24" className="size-6" fill="none" aria-hidden="true">
          <path
            d="M12 20.5c-3.6 0-6.5-2.3-6.5-5.4 0-2.6 2-4.2 3.4-5.6 1-1 1.6-2.3 1.9-3.4.2-.7 1.1-.8 1.5-.2.7 1.2 1.2 2.6 2.4 3.6 1.5 1.3 3.8 2.9 3.8 5.6 0 3.1-2.9 5.4-6.5 5.4Z"
            fill="currentColor"
          />
          <circle cx="6.4" cy="6.6" r="1.9" fill="currentColor" />
          <circle cx="17.6" cy="6.6" r="1.9" fill="currentColor" />
        </svg>
      </span>
      {!compact && (
        <span className="leading-tight">
          <span
            className={`block font-display text-[15px] font-bold tracking-tight ${
              light ? "text-white" : "text-ink"
            }`}
          >
            Vet a Domicilio
          </span>
          <span
            className={`block text-[11px] font-medium tracking-wide ${
              light ? "text-mist" : "text-sage"
            }`}
          >
            Dra. Claudia Gallardo
          </span>
        </span>
      )}
    </Link>
  );
}

export default Logo;
