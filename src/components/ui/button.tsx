"use client";

import { LoaderCircle } from "lucide-react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/cn";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger"
  | "success"
  | "warning";
type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "border-[rgba(14,165,233,0.65)] bg-[linear-gradient(135deg,#38bdf8,#0ea5e9)] text-[#02131f] shadow-[0_16px_50px_rgba(14,165,233,0.22)] hover:shadow-[0_18px_70px_rgba(14,165,233,0.34)]",
  secondary:
    "border-white/10 bg-white/[0.045] text-white hover:border-white/18 hover:bg-white/[0.07]",
  ghost:
    "border-transparent bg-transparent text-[var(--muted-strong)] hover:border-white/10 hover:bg-white/[0.04] hover:text-white",
  danger:
    "border-red-500/35 bg-red-500/10 text-red-200 hover:border-red-400/60 hover:bg-red-500/16",
  success:
    "border-emerald-500/35 bg-emerald-500/10 text-emerald-200 hover:border-emerald-400/60 hover:bg-emerald-500/16",
  warning:
    "border-yellow-500/35 bg-yellow-500/10 text-yellow-100 hover:border-yellow-400/60 hover:bg-yellow-500/16",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-3 py-2 text-xs",
  md: "px-4 py-3 text-sm",
  lg: "px-5 py-3.5 text-sm",
};

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
};

export function Button({
  children,
  className,
  variant = "secondary",
  size = "md",
  isLoading,
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={cn(
        "group inline-flex items-center justify-center gap-2 border font-semibold tracking-[-0.01em] transition duration-200 ease-out",
        "hover:-translate-y-0.5 active:translate-y-0 disabled:pointer-events-none disabled:translate-y-0 disabled:opacity-45",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-black",
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {isLoading && <LoaderCircle className="h-4 w-4 animate-spin" />}
      <span className={cn(isLoading && "opacity-80")}>{children}</span>
    </button>
  );
}

type SubmitButtonProps = ButtonProps & {
  pendingLabel?: string;
};

export function SubmitButton({
  children,
  pendingLabel = "Working...",
  ...props
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      isLoading={pending}
      disabled={pending || props.disabled}
      {...props}
    >
      {pending ? pendingLabel : children}
    </Button>
  );
}
