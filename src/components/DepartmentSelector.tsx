import type { Department, DepartmentId } from '../types';
import { departments } from '../data/survey';

interface Props {
  onSelect: (id: DepartmentId) => void;
}

const COLORS: Record<DepartmentId, { ring: string; chip: string; emoji: string }> = {
  ban_hang: { ring: 'hover:border-orange-600', chip: 'bg-orange-100 text-orange-900', emoji: '🛍️' },
  soan_don: { ring: 'hover:border-amber-600', chip: 'bg-amber-100 text-amber-900', emoji: '📦' },
  bep: { ring: 'hover:border-red-600', chip: 'bg-red-100 text-red-900', emoji: '🍳' },
  quan_ly: { ring: 'hover:border-stone-700', chip: 'bg-stone-200 text-stone-900', emoji: '📊' },
};

function Card({ dept, onSelect }: { dept: Department; onSelect: (id: DepartmentId) => void }) {
  const c = COLORS[dept.id];
  return (
    <button
      type="button"
      onClick={() => onSelect(dept.id)}
      className={`group flex flex-col items-start gap-3 rounded-2xl border-2 border-bxf-line bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-bxf-clay sm:p-6 ${c.ring}`}
    >
      <span
        className={`flex h-12 w-12 items-center justify-center rounded-full text-2xl ${c.chip}`}
        aria-hidden
      >
        {c.emoji}
      </span>
      <h3 className="text-lg font-semibold text-bxf-ink sm:text-xl">{dept.name}</h3>
      <p className="text-sm leading-relaxed text-bxf-muted">{dept.description}</p>
      <span className="mt-auto text-sm font-medium text-bxf-clay group-hover:text-bxf-clay-dark">
        Bắt đầu khảo sát →
      </span>
    </button>
  );
}

export function DepartmentSelector({ onSelect }: Props) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <div className="mb-8 text-center sm:mb-12">
        <p className="text-sm font-semibold uppercase tracking-widest text-bxf-clay">
          Bà Xíu Food
        </p>
        <h1 className="mt-2 text-3xl font-bold text-bxf-ink sm:text-4xl">
          Khảo sát Onboarding Vận hành
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-bxf-muted sm:text-lg">
          Khảo sát nhằm ghi nhận hiện trạng vận hành để chuẩn hoá quy trình. Đây không phải bài
          kiểm tra cá nhân. Thời gian hoàn thành dự kiến <strong>25–35 phút</strong>.
        </p>
      </div>

      <h2 className="mb-4 text-center text-base font-semibold text-bxf-ink sm:text-lg">
        Vui lòng chọn nhóm của bạn
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        {departments.map((d) => (
          <Card key={d.id} dept={d} onSelect={onSelect} />
        ))}
      </div>

      <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-bxf-muted">
        Bạn có thể ẩn danh — phần tên ở đầu form là tuỳ chọn. Sau khi chọn nhóm, bạn chỉ thấy bộ
        câu hỏi của nhóm đó.
      </p>
    </div>
  );
}
