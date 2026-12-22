"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

const ToastContext = createContext(() => {});

const TONE = {
  success: { icon: CircleCheck, cls: "border-l-ok-700", iconCls: "text-ok-700" },
  error: { icon: CircleAlert, cls: "border-l-danger-700", iconCls: "text-danger-700" },
  info: { icon: Info, cls: "border-l-navy-700", iconCls: "text-navy-700" },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const toast = useCallback(
    ({ title, description, tone = "success", duration = 4200 }) => {
      const id = Math.random().toString(36).slice(2);
      setToasts((t) => [...t.slice(-2), { id, title, description, tone }]);
      setTimeout(() => dismiss(id), duration);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 z-[60] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2 print:hidden" aria-live="polite">
        {toasts.map((t) => {
          const { icon: Icon, cls, iconCls } = TONE[t.tone];
          return (
            <div key={t.id} className={cn("np-fade-in pointer-events-auto flex items-start gap-3 rounded-md border border-line border-l-4 bg-white px-4 py-3 shadow-lg", cls)}>
              <Icon size={18} className={cn("mt-0.5 shrink-0", iconCls)} aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink">{t.title}</p>
                {t.description && <p className="mt-0.5 text-[13px] text-ink-muted">{t.description}</p>}
              </div>
              <button onClick={() => dismiss(t.id)} className="text-ink-subtle hover:text-ink" aria-label="Dismiss">
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
