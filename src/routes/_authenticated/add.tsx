import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { AddLinkForm } from "@/components/AddLinkForm";
import { AdminOnly } from "@/components/AdminOnly";

export const Route = createFileRoute("/_authenticated/add")({
  head: () => ({
    meta: [
      { title: "Add a link · La Teacher Club" },
      { name: "description", content: "Paste a Canva or Drive link, add a title and optional QR code." },
      { property: "og:title", content: "Add a link · La Teacher Club" },
      { property: "og:description", content: "Add Canva and Drive links to the La Teacher Club catalogue." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AddPage,
});

function AddPage() {
  return (
    <AdminOnly>
      <div className="mx-auto max-w-2xl px-5 py-12">
        <Link to="/admin" className="inline-flex items-center gap-1 text-sm font-bold text-muted-foreground hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> Admin panel
        </Link>
        <h1 className="mt-3 text-4xl font-bold">Add a link</h1>
        <p className="mt-1 text-muted-foreground">Copy your link, paste it here, give it a title and you&apos;re done.</p>
        <div className="mt-6">
          <AddLinkForm />
        </div>
      </div>
    </AdminOnly>
  );
}
