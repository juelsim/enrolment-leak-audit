export function Slider({
  id,
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (n: number) => void;
  format?: (n: number) => string;
}) {
  const show = (n: number) => (format ? format(n) : String(n));
  return (
    <div>
      <div className="tnum mb-6 text-5xl font-bold text-ink sm:text-6xl">
        {show(value)}
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={Math.max(min, max)}
        step={step}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-11 w-full cursor-pointer accent-accent"
      />
      <div className="tnum mt-1 flex justify-between text-sm text-muted">
        <span>{show(min)}</span>
        <span>{show(Math.max(min, max))}</span>
      </div>
    </div>
  );
}
