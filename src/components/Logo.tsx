import logo from "@/assets/la-teacher-club-logo.jpg.asset.json";
import { cn } from "@/lib/utils";

/** The original La Teacher Club logo, shown as-is (white paper blends into the cream background). */
export function Logo({ className }: { className?: string }) {
  return (
    <img
      src={logo.url}
      alt="La Teacher Club · English Teachers Collective"
      className={cn("aspect-square rounded-full object-contain mix-blend-multiply", className)}
    />
  );
}
