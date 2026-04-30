interface Props {
  answered: number;
  total: number;
}

export function ProgressBar({ answered, total }: Props) {
  const pct = total === 0 ? 0 : Math.min(100, Math.round((answered / total) * 100));
  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-xs font-medium text-bxf-muted">
        <span>
          Đã trả lời <strong className="text-bxf-ink">{answered}</strong> / {total} câu
        </span>
        <span>{pct}%</span>
      </div>
      <div
        className="mt-1 h-2 w-full overflow-hidden rounded-full bg-bxf-line"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
      >
        <div
          className="h-full rounded-full bg-bxf-clay transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
