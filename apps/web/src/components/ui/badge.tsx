import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "verified" | "pending" | "flagged" | "transit";
  className?: string;
}

const variants = {
  default:  "bg-gray-800 text-gray-200 border-gray-700",
  verified: "bg-green-900/40 text-green-300 border-green-700/50",
  pending:  "bg-yellow-900/40 text-yellow-300 border-yellow-700/50",
  flagged:  "bg-red-900/40 text-red-300 border-red-700/50",
  transit:  "bg-indigo-900/40 text-indigo-300 border-indigo-700/50",
};

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-full border",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
