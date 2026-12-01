import type { ReactNode } from "react";

export type SegmentOption<T extends string | number> = { ariaLabel?: string; label: ReactNode; title?: string; value: T };

type SegmentedControlProps<T extends string | number> = {
  children?: ReactNode;
  className?: string;
  label: string;
  onChange: (value: T) => void;
  options: SegmentOption<T>[];
  role?: "group" | "toolbar";
  value: T;
};

// Grupo de botões alternáveis (aria-pressed). `children` entra antes dos botões, para rótulos como "Começar em".
export function SegmentedControl<T extends string | number>({ children, className, label, onChange, options, role = "group", value }: SegmentedControlProps<T>) {
  return <div aria-label={label} className={className} role={role}>
    {children}
    {options.map((option) => <button
      aria-label={option.ariaLabel}
      aria-pressed={option.value === value}
      className={option.value === value ? "mode-button is-selected" : "mode-button"}
      key={option.value}
      onClick={() => onChange(option.value)}
      title={option.title}
      type="button"
    >{option.label}</button>)}
  </div>;
}
