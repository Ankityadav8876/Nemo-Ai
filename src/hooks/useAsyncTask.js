import { useState } from "react";

export function useAsyncTask({ scrollToTop }) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState("");
  async function runTask(fn, text = "Saving…") {
    if (busy) return;
    setBusy(text);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(
        /fetch|Network/.test(e.message)
          ? "Cannot reach Nemo. Check your API address and connection."
          : e.message,
      );
      scrollToTop();
    } finally {
      setBusy("");
    }
  }
  return { error, setError, busy, runTask };
}
