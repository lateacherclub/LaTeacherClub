import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, ChevronUp, Ellipsis, Megaphone, MessageSquare } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { announcementsQuery, type Announcement } from "@/lib/club";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

function AnnouncementPreview({ post }: { post: Announcement }) {
  const [expanded, setExpanded] = useState(false);
  const [truncated, setTruncated] = useState(false);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const bodyId = useId();

  useEffect(() => {
    const body = bodyRef.current;
    if (!body || expanded) return;
    const measure = () => setTruncated(body.scrollHeight > body.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(body);
    return () => observer.disconnect();
  }, [post.body, expanded]);

  const label = expanded ? "Show less" : "Read full announcement";
  return (
    <article className="border-b border-border/50 py-4">
      <p className="text-xs text-muted-foreground">
        {new Date(post.created_at).toLocaleDateString("en-GB")}
      </p>
      <h3 className="mt-1 break-words text-lg font-bold">{post.title}</h3>
      <p
        ref={bodyRef}
        id={bodyId}
        className={`mt-1 whitespace-pre-wrap break-words text-sm text-muted-foreground ${expanded ? "" : "line-clamp-2"}`}
      >
        {post.body}
      </p>
      {(truncated || expanded) && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="mt-1 text-primary"
                aria-label={label}
                aria-expanded={expanded}
                aria-controls={bodyId}
                onClick={() => setExpanded((value) => !value)}
              >
                {expanded ? <ChevronUp /> : <Ellipsis />}
              </Button>
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
    </article>
  );
}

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
          <AnnouncementPreview key={post.id} post={post} />
        ))
      ) : (
        <p className="py-4 text-sm text-muted-foreground">No announcements yet.</p>
      )}
    </section>
  );
}
