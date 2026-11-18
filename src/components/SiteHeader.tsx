import { Link } from "@tanstack/react-router";
import { FolderOpen, Lock } from "lucide-react";
import { Logo } from "./Logo";
import { MAIN_DRIVE_URL } from "@/lib/catalog";
import { useAuth } from "@/hooks/use-auth";

const navLink =
  "rounded-full px-3 py-1.5 text-sm font-semibold text-foreground/80 transition-colors hover:bg-accent hover:text-primary";

export function SiteHeader() {
  const { session } = useAuth();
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
          <Link to="/" className={navLink} activeProps={{ className: "bg-accent text-primary" }} activeOptions={{ exact: true }}>
            Inicio
          </Link>
          <Link to="/recursos" className={navLink} activeProps={{ className: "bg-accent text-primary" }}>
            Recursos
          </Link>
          <Link to="/verbos" className={navLink} activeProps={{ className: "bg-accent text-primary" }}>
            Verbos irregulares
          </Link>
          <a
            href={MAIN_DRIVE_URL}
            target="_blank"
            rel="noreferrer"
            className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-primary bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <FolderOpen className="h-4 w-4" /> Google Drive
          </a>
          <Link
            to={session ? "/admin" : "/auth"}
            className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-primary"
            aria-label={session ? "Panel de administración" : "Acceso administradora"}
            title={session ? "Panel de administración" : "Acceso administradora"}
          >
            <Lock className="h-4 w-4" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
