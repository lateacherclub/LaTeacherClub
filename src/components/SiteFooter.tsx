import { Apple, BookOpen, Bike, Clock, Compass, Globe, Landmark, MessageCircle, PenTool } from "lucide-react";
import { Logo } from "./Logo";

const ICONS = [Landmark, BookOpen, Clock, Compass, MessageCircle, Bike, PenTool, Globe, Apple];

export function IconRow({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center justify-center gap-6 text-primary/45 sm:gap-10 ${className}`} aria-hidden="true">
      {ICONS.map((Icon, i) => (
        <Icon key={i} className="h-7 w-7" strokeWidth={1.5} />
      ))}
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border/70">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-5 py-10 text-center">
        <IconRow />
        <div className="mt-4 flex items-center gap-3 text-sm text-muted-foreground">
          <Logo className="h-9 w-9" />
          <span>
            Created by <strong className="text-foreground">La Teacher Club</strong> · English Teachers Collective
          </span>
        </div>
      </div>
    </footer>
  );
}
