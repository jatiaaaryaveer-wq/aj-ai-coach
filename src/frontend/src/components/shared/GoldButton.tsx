import { motion } from "motion/react";

interface GoldButtonProps {
  variant?: "primary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  type?: "button" | "submit" | "reset";
  "data-ocid"?: string;
}

export function GoldButton({
  variant = "primary",
  size = "md",
  fullWidth = false,
  children,
  className = "",
  disabled,
  onClick,
  type = "button",
  ...rest
}: GoldButtonProps) {
  const sizeClasses = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-sm",
    lg: "px-8 py-4 text-base",
  }[size];

  const variantStyles = {
    primary: {
      background:
        "linear-gradient(135deg, oklch(68% 0.15 70), oklch(75% 0.18 75))",
      color: "oklch(12% 0 0)",
      border: "none",
      boxShadow: "0 4px 16px oklch(68% 0.15 70 / 0.35)",
    },
    outline: {
      background: "transparent",
      color: "oklch(68% 0.15 70)",
      border: "1px solid oklch(68% 0.15 70 / 0.6)",
      boxShadow: "none",
    },
    ghost: {
      background: "oklch(68% 0.15 70 / 0.1)",
      color: "oklch(68% 0.15 70)",
      border: "1px solid oklch(68% 0.15 70 / 0.2)",
      boxShadow: "none",
    },
  }[variant];

  return (
    <motion.div
      whileTap={{ scale: 0.96 }}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      className={fullWidth ? "w-full" : ""}
    >
      <button
        type={type}
        disabled={disabled}
        onClick={onClick}
        className={`
          relative rounded-xl font-display font-bold tracking-tight
          transition-smooth flex items-center justify-center gap-2
          w-full
          ${sizeClasses}
          ${disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}
          ${className}
        `}
        style={variantStyles}
        {...rest}
      >
        {children}
      </button>
    </motion.div>
  );
}
