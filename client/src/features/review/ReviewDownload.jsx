import { useEffect, useRef, useState } from "react";
import { ErrorState, LoadingState } from "../../shared/Feedback.jsx";

export default function ReviewDownload({ prepare, filename, label, saveLabel, onRetry }) {
  const request = useRef(null);
  const objectUrl = useRef(null);
  const saveLink = useRef(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);

  useEffect(
    () => () => {
      request.current?.abort();
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    },
    [],
  );
  useEffect(() => {
    if (status === "ready") saveLink.current?.focus();
  }, [status]);

  async function getFile() {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setStatus("loading");
    try {
      const blob = await prepare(controller.signal);
      if (controller.signal.aborted) return;
      objectUrl.current = URL.createObjectURL(blob);
      setStatus("ready");
    } catch (failure) {
      if (!controller.signal.aborted) {
        setError(failure);
        setStatus("error");
      }
    } finally {
      request.current = null;
    }
  }

  if (status === "ready") {
    return (
      <a
        ref={saveLink}
        className="button button--quiet"
        href={objectUrl.current}
        download={filename}
      >
        {saveLabel}
      </a>
    );
  }
  if (status === "error") {
    return (
      <ErrorState
        message={error.message}
        onRetry={() => {
          onRetry();
          void getFile();
        }}
      />
    );
  }
  return (
    <div>
      <button
        className="button button--quiet"
        type="button"
        disabled={status === "loading"}
        onClick={getFile}
      >
        {label}
      </button>
      {status === "loading" && <LoadingState message="Đang chuẩn bị tệp tải xuống…" />}
    </div>
  );
}
