import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "verified" | "pending" | "flagged" | "transit";
  className?: string;
}

const variants = {
  default: "bg-white/5 text-gray-300 border-white/10",
  verified: "bg-brand-500/10 text-brand-300 border-brand-500/25",
  pending: "bg-amber-500/10 text-amber-300 border-amber-500/25",
  flagged: "bg-red-500/10 text-red-300 border-red-500/25",
  transit: "bg-indigo-500/10 text-indigo-300 border-indigo-500/25",
};

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-full border backdrop-blur-sm",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
