import { useEffect, useState } from "react";

export function useApplicantData(load, id) {
  const [state, setState] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal, id)
      .then((data) => {
        if (!controller.signal.aborted) setState({ status: "ready", data });
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setState({ status: "error", error });
          controller.abort();
        }
      });
    return () => controller.abort();
  }, [load, id, attempt]);

  function retry() {
    setState({ status: "loading" });
    setAttempt((previous) => previous + 1);
  }

  return { ...state, retry };
}
