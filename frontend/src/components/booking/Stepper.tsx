"use client";

import type { ReactNode } from "react";
import { Minus, Plus } from "lucide-react";

type StepperProps = {
  id: string;
  label: string;
  hint: string;
  icon: ReactNode;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  onBlur?: () => void;
  invalid?: boolean;
  describedBy?: string;
};

/** − value + counter used for rooms, adults and children. */
export function Stepper({ id, label, hint, icon, value, min, max, onChange, onBlur, invalid, describedBy }: StepperProps) {
  const set = (next: number) => onChange(Math.min(max, Math.max(min, next)));
  return (
    <div className="stepper-row" data-invalid={invalid || undefined}>
      <span className="stepper-icon" aria-hidden="true">{icon}</span>
      <div className="stepper-text">
        <span id={`${id}-label`}>{label}</span>
        <small id={`${id}-hint`}>{hint}</small>
      </div>
      <div
        className="stepper-control"
        role="group"
        aria-labelledby={`${id}-label`}
        aria-describedby={[`${id}-hint`, describedBy].filter(Boolean).join(" ")}
        onBlur={onBlur}
      >
        <button type="button" onClick={() => set(value - 1)} disabled={value <= min} aria-label={`Fewer ${label.toLowerCase()}`}><Minus /></button>
        <output id={id} aria-live="polite">{value}</output>
        <button type="button" onClick={() => set(value + 1)} disabled={value >= max} aria-label={`More ${label.toLowerCase()}`}><Plus /></button>
      </div>
    </div>
  );
}
