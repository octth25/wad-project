import { useEffect, useState } from "react";

export function useReviewRequest(load, revision = 0) {
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!load) return;
    const controller = new AbortController();
    load(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted)
          setResult({ load, attempt, revision, status: "ready", data });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setResult({ load, attempt, revision, status: "error", error });
      });
    return () => controller.abort();
  }, [load, attempt, revision]);

  const current =
    result?.load === load && result.attempt === attempt && result.revision === revision;
  return {
    ...(current ? result : { status: "loading" }),
    retry: () => setAttempt((value) => value + 1),
  };
}
