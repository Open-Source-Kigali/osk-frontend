import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

interface Toast {
  id: number;
  tone: "ok" | "error";
  text: string;
}

const ToastContext = createContext<(tone: Toast["tone"], text: string) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((tone: Toast["tone"], text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, tone, text }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), tone === "error" ? 7000 : 3600);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <ol className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <li key={t.id} className={`toast ${t.tone}`}>
            <span className="toast-hash mono">{t.tone === "ok" ? "committed" : "rejected"}</span>
            {t.text}
          </li>
        ))}
      </ol>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext);
