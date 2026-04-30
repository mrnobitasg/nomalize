interface Props {
  responseId: string;
  onRestart: () => void;
}

export function ThankYou({ responseId, onRestart }: Props) {
  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:py-20">
      <div className="rounded-2xl border border-bxf-line bg-white p-6 text-center shadow-sm sm:p-10">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-bxf-cream-dark text-3xl">
          🙏
        </div>
        <h1 className="text-2xl font-bold text-bxf-ink sm:text-3xl">
          Cảm ơn bạn đã hoàn tất khảo sát
        </h1>
        <p className="mt-2 text-base text-bxf-muted">
          Phản hồi của bạn đã được ghi nhận và sẽ giúp Bà Xíu Food chuẩn hoá quy trình vận hành.
        </p>
        <div className="mt-6 rounded-lg border border-bxf-line bg-bxf-cream p-4 text-left">
          <p className="text-xs uppercase tracking-wider text-bxf-muted">Mã phản hồi</p>
          <p className="mt-1 break-all font-mono text-base font-semibold text-bxf-ink">
            {responseId}
          </p>
          <p className="mt-2 text-xs text-bxf-muted">
            Vui lòng lưu mã này nếu bạn cần đối chiếu khi có thay đổi.
          </p>
        </div>
        <button
          type="button"
          onClick={onRestart}
          className="mt-6 w-full rounded-lg bg-bxf-clay px-4 py-3 text-sm font-semibold text-white shadow hover:bg-bxf-clay-dark sm:w-auto sm:px-6"
        >
          Quay lại trang đầu
        </button>
      </div>
    </div>
  );
}
