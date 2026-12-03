import type { LucideIcon } from "lucide-react";

type SettingSwitchProps = {
  checked: boolean;
  description: string;
  icon: LucideIcon;
  onChange: (checked: boolean) => void;
  title: string;
};

/** Interruptor de configuração: ícone, título com descrição e um switch nativo (checkbox com role="switch"). */
export function SettingSwitch({ checked, description, icon: Icon, onChange, title }: SettingSwitchProps) {
  return <label className="setting-switch">
    <span className="setting-switch-icon"><Icon aria-hidden="true" size={18} /></span>
    <span className="setting-switch-copy"><strong>{title}</strong><small>{description}</small></span>
    <input checked={checked} onChange={(event) => onChange(event.target.checked)} role="switch" type="checkbox" />
  </label>;
}
