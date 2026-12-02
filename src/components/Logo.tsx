export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 font-serif font-semibold text-xl text-ink whitespace-nowrap ${className}`}>
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-deep text-white text-sm shrink-0">
        H
      </span>
      <span>HerHealth AI</span>
    </div>
  );
}

export default Logo;