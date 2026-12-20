import type * as React from "react";
import { cn } from "@/lib/utils";

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "outline";
};

const base =
  "brutal-press inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 border-2 px-5 py-2 text-xs font-bold uppercase tracking-wider";

const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "border-[#000000] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[var(--shadow-sm)] hover:bg-[var(--primary-hover)]",
  secondary:
    "border-[var(--border)] bg-[var(--secondary)] text-[var(--secondary-foreground)] shadow-[var(--shadow-sm)] hover:opacity-90",
  outline:
    "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] shadow-[var(--shadow-sm)] hover:bg-[var(--muted)]",
};

export function Button({ className, variant = "primary", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(base, variants[variant], className)} {...props} />;
}
