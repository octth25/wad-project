export function LoadingState({ message = "Đang tải dữ liệu…" }) {
  return <p role="status">{message}</p>;
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="feedback">
      <p role="alert">{message}</p>
      {onRetry && (
        <button className="button button--quiet" onClick={onRetry} type="button">
          Thử lại
        </button>
      )}
    </div>
  );
}

export function EmptyState({ message }) {
  return <p className="feedback">{message}</p>;
}
