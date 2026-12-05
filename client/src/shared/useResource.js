import { useEffect, useState } from "react";

export function useResource(load) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ status: "ready", data });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ status: "error", error });
      });
    return () => controller.abort();
  }, [load, attempt]);

  function retry() {
    setResult({ status: "loading" });
    setAttempt((value) => value + 1);
  }

  return { ...result, retry };
}
