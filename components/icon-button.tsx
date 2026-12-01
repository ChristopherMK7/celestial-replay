import type { LucideIcon } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label" | "children" | "title"> & {
  icon: LucideIcon;
  label: string;
  size?: number;
  title?: string;
};

// Botão só de ícone: o rótulo vira aria-label e title, então nenhum controle fica sem nome.
export function IconButton({ className, icon: Icon, label, size = 18, title = label, type = "button", ...props }: IconButtonProps) {
  return <button {...props} aria-label={label} className={`icon-save-button${className ? ` ${className}` : ""}`} title={title} type={type}><Icon aria-hidden="true" size={size} /></button>;
}
