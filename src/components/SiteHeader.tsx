import { Link } from "@tanstack/react-router";
import { FolderOpen, Lock, Plus } from "lucide-react";
import { Logo } from "./Logo";
import { MAIN_DRIVE_URL } from "@/lib/catalog";
import { useAuth } from "@/hooks/use-auth";
import { ClassroomTimerButton } from "./ClassroomTimer";
import { VERBS_APP_URL } from "./InstallVerbsApp";

const navLink =
  "rounded-full px-3 py-1.5 text-sm font-semibold text-foreground/80 transition-colors hover:bg-accent hover:text-primary";

export function SiteHeader() {
  const { session, isEditor } = useAuth();
  return (
    <header className="border-b border-border/70 bg-background/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-5 py-3">
        <Link to="/" className="flex items-center gap-3">
          <Logo className="h-12 w-12" />
          <span className="hidden leading-tight sm:block">
            <span className="block font-serif text-lg font-bold text-primary">La Teacher Club</span>
            <span className="block text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              English Teachers Collective
            </span>
          </span>
        </Link>
        <nav className="ml-auto flex flex-wrap items-center gap-1">
          {isEditor && <ClassroomTimerButton />}
          <Link to="/" className={navLink} activeProps={{ className: "bg-accent text-primary" }} activeOptions={{ exact: true }}>
            Home
          </Link>
          <Link to="/resources" className={navLink} activeProps={{ className: "bg-accent text-primary" }}>
            Resources
          </Link>
          {isEditor && <Link to="/club" className={navLink} activeProps={{ className: "bg-accent text-primary" }}>The Club</Link>}
          <a href={VERBS_APP_URL} target="_blank" rel="noopener noreferrer" className={navLink}>
            Irregular verbs
          </a>
          <a
            href={MAIN_DRIVE_URL}
            target="_blank"
            rel="noreferrer"
            className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-primary bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <FolderOpen className="h-4 w-4" /> Google Drive
          </a>
          {isEditor && (
            <Link
              to="/add"
              className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-primary bg-secondary px-4 py-1.5 text-sm font-bold text-secondary-foreground hover:bg-accent"
            >
              <Plus className="h-4 w-4" /> Add link
            </Link>
          )}
          <Link
            to={session ? "/admin" : "/auth"}
            className="ml-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-foreground/80 hover:bg-accent hover:text-primary"
          >
            <Lock className="h-4 w-4" /> {session ? "My account" : "Log in"}
          </Link>
        </nav>
      </div>
    </header>
  );
}
