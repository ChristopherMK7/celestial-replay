"use client";
import { CheckCircle2, XCircle } from "lucide-react";
import { useEffect, useState } from "react";

type ToastProps = { action?: { label: string; onClick: () => void }; duration?: number; message: string | null; tone?: "success" | "error" };

export function Toast({ action, duration, message, tone = "success" }: ToastProps) {
  const [visible, setVisible] = useState(message);

  useEffect(() => {
    setVisible(message);
    if (!message) return;
    const timeout = window.setTimeout(() => setVisible(null), duration ?? (tone === "error" ? 6500 : 4200));
    return () => window.clearTimeout(timeout);
  }, [duration, message, tone]);

  if (!visible) return null;
  return <div className={`toast toast-${tone}`} role={tone === "error" ? "alert" : "status"} aria-live={tone === "error" ? "assertive" : "polite"}><span>{tone === "success" ? <CheckCircle2 aria-hidden="true" size={16} /> : <XCircle aria-hidden="true" size={16} />}</span>{visible}{action && <button className="toast-action" onClick={action.onClick} type="button">{action.label}</button>}</div>;
}
