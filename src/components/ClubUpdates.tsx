import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Megaphone, MessageSquare } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { announcementsQuery } from "@/lib/club";
import { Button } from "@/components/ui/button";

export function ClubUpdates() {
  const { isEditor, session } = useAuth();
  const { data, isError } = useQuery({
    ...announcementsQuery,
    queryKey: [...announcementsQuery.queryKey, session?.user.id ?? "signed-out"],
    enabled: isEditor,
  });
  if (!isEditor) return null;
  return (
    <section className="mx-auto max-w-6xl px-5 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <h2 className="flex items-center gap-2 text-2xl text-primary">
          <Megaphone className="h-5 w-5" /> Club news
        </h2>
        <Button asChild variant="ghost">
          <Link to="/club">
            <MessageSquare /> News & requests <ArrowRight />
          </Link>
        </Button>
      </div>
      {isError ? (
        <p className="py-4 text-sm text-muted-foreground">Club news could not be loaded.</p>
      ) : data?.length ? (
        data.slice(0, 2).map((post) => (
          <article key={post.id} className="border-b border-border/50 py-4">
            <p className="text-xs text-muted-foreground">
              {new Date(post.created_at).toLocaleDateString("en-GB")}
            </p>
            <h3 className="mt-1 break-words text-lg font-bold">{post.title}</h3>
            <p className="mt-1 line-clamp-2 whitespace-pre-wrap break-words text-sm text-muted-foreground">
              {post.body}
            </p>
          </article>
        ))
      ) : (
        <p className="py-4 text-sm text-muted-foreground">No announcements yet.</p>
      )}
    </section>
  );
}
