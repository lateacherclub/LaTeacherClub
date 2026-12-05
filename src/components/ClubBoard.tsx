import { useState } from "react";
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Check, MessageSquare, Pencil, Plus, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import {
  announcementsQuery,
  requestsQuery,
  repliesQuery,
  canManageClubPost,
  type Announcement,
  type ResourceRequest,
} from "@/lib/club";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogAction,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";

type Board = "announcements" | "requests";
type Post = Announcement | ResourceRequest;
function date(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
function useClubAction() {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: async (action: () => PromiseLike<{ error: { message: string } | null }>) => {
      const { error } = await action();
      if (error) throw new Error(error.message);
    },
    onSuccess: () => cache.invalidateQueries({ queryKey: ["club"] }),
    onError: (error: Error) => toast.error(error.message),
  });
}
function DeletePost({
  action,
  label = "Delete post",
}: {
  action: () => PromiseLike<{ error: { message: string } | null }>;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const mutation = useClubAction();
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label={label}
        title={label}
        onClick={() => setOpen(true)}
      >
        <Trash2 className="text-destructive" />
      </Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogTitle>{label}?</AlertDialogTitle>
          <AlertDialogDescription>
            This cannot be undone. Deleting a request also removes its replies.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep</AlertDialogCancel>
            <AlertDialogAction
              disabled={mutation.isPending}
              onClick={(e) => {
                e.preventDefault();
                mutation.mutate(action, { onSuccess: () => setOpen(false) });
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
function PostEditor({
  board,
  post,
  close,
}: {
  board: Board;
  post: Post | null;
  close: () => void;
}) {
  const [title, setTitle] = useState(post?.title ?? "");
  const [body, setBody] = useState(post?.body ?? "");
  const mutation = useClubAction();
  const table = board === "announcements" ? "club_announcements" : "resource_requests";
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) close();
      }}
    >
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto">
        <DialogTitle>
          {board === "announcements"
            ? post ? "Edit announcement" : "New announcement"
            : post ? "Edit question or request" : "Ask or request"}
        </DialogTitle>
        <DialogDescription>
          {board === "announcements" ? "Club news" : "Requests & Questions"}
        </DialogDescription>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const values = { title: title.trim(), body: body.trim() };
            mutation.mutate(
              () =>
                post
                  ? supabase.from(table).update(values).eq("id", post.id)
                  : supabase.from(table).insert(values),
              { onSuccess: close },
            );
          }}
        >
          <div>
            <label htmlFor="club-title" className="mb-1 block text-sm font-bold">
              Title
            </label>
            <Input
              id="club-title"
              placeholder={board === "requests" ? "Speaking game for B1 conditionals" : undefined}
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="club-body" className="mb-1 block text-sm font-bold">
              Message
            </label>
            <Textarea
              id="club-body"
              placeholder={board === "requests" ? "I'm looking for a warmer to practise Past Continuous. Does anyone have an activity to share?" : undefined}
              required
              maxLength={5000}
              rows={6}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" disabled={mutation.isPending} onClick={close}>
              Cancel
            </Button>
            <Button disabled={mutation.isPending || !title.trim() || !body.trim()}>
              <Send />
              {mutation.isPending ? "Saving…" : post ? "Save changes" : "Publish"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
function RequestDiscussion({ request, close }: { request: ResourceRequest; close: () => void }) {
  const { session, isAdmin } = useAuth();
  const replies = useQuery(repliesQuery(request.id));
  const [body, setBody] = useState("");
  const mutation = useClubAction();
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto">
        <DialogTitle className="break-words pr-6 leading-normal">{request.title}</DialogTitle>
        <DialogDescription>
          {date(request.created_at)} ·{" "}
          {request.status === "fulfilled" ? "Answered / Fulfilled" : "Open"}
        </DialogDescription>
        <p className="whitespace-pre-wrap break-words text-sm">{request.body}</p>
        <h3 className="border-t border-border pt-4 font-bold">Replies</h3>
        {replies.isPending ? (
          <p className="text-sm text-muted-foreground">Loading replies…</p>
        ) : replies.isError ? (
          <div>
            <p className="text-sm text-destructive">Could not load replies.</p>
            <Button variant="ghost" onClick={() => replies.refetch()}>
              Retry
            </Button>
          </div>
        ) : replies.data.length === 0 ? (
          <p className="text-sm text-muted-foreground">No replies yet.</p>
        ) : (
          replies.data.map((reply) => (
            <article key={reply.id} className="border-b border-border/50 pb-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground">
                  {reply.user_id === session?.user.id ? "You" : "Club member"} ·{" "}
                  {date(reply.created_at)}
                </p>
                {canManageClubPost(session?.user.id, reply.user_id, isAdmin) && (
                  <DeletePost
                    label="Delete reply"
                    action={() => supabase.from("request_replies").delete().eq("id", reply.id)}
                  />
                )}
              </div>
              <p className="whitespace-pre-wrap break-words text-sm">{reply.body}</p>
            </article>
          ))
        )}
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate(
              () =>
                supabase
                  .from("request_replies")
                  .insert({ request_id: request.id, body: body.trim() }),
              { onSuccess: () => setBody("") },
            );
          }}
        >
          <label htmlFor="club-reply" className="text-sm font-bold">
            Your reply
          </label>
          <Textarea
            id="club-reply"
            required
            maxLength={5000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
          />
          <Button disabled={mutation.isPending || !body.trim()}>
            <Send />
            {mutation.isPending ? "Sending…" : "Reply"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
export function ClubBoard() {
  const announcements = useSuspenseQuery(announcementsQuery).data;
  const requests = useSuspenseQuery(requestsQuery).data;
  const { session, isAdmin } = useAuth();
  const [board, setBoard] = useState<Board>("announcements");
  const [editor, setEditor] = useState<{ post: Post | null; board: Board } | null>(null);
  const [discussion, setDiscussion] = useState<ResourceRequest | null>(null);
  const [openOnly, setOpenOnly] = useState(false);
  const mutation = useClubAction();
  const posts =
    board === "announcements"
      ? announcements
      : requests.filter((post) => !openOnly || post.status === "open");
  return (
    <main className="mx-auto max-w-4xl px-5 py-10 sm:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-primary">The Club</h1>
        {(board === "requests" || isAdmin) && (
          <Button onClick={() => setEditor({ post: null, board })}>
            <Plus />
            {board === "announcements" ? "New announcement" : "Ask or request"}
          </Button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-4">
        <Button
          variant={board === "announcements" ? "secondary" : "ghost"}
          aria-pressed={board === "announcements"}
          onClick={() => setBoard("announcements")}
        >
          Club news
        </Button>
        <Button
          variant={board === "requests" ? "secondary" : "ghost"}
          aria-pressed={board === "requests"}
          onClick={() => setBoard("requests")}
        >
          <MessageSquare />
          Requests & Questions
        </Button>
        {board === "requests" && (
          <label className="ml-auto flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={openOnly}
              onChange={(e) => setOpenOnly(e.target.checked)}
              className="accent-primary"
            />
            Open only
          </label>
        )}
      </div>
      {board === "requests" && (
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Looking for materials, activity ideas, or advice? Ask your fellow teachers here.
        </p>
      )}
      {posts.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          {board === "announcements" ? "No announcements yet." : "No questions or requests yet."}
        </p>
      ) : (
        posts.map((post) => {
          const request =
            board === "requests" ? (requests.find((item) => item.id === post.id) ?? null) : null;
          const manageable =
            board === "announcements"
              ? isAdmin
              : canManageClubPost(session?.user.id, post.user_id, isAdmin);
          const table = board === "announcements" ? "club_announcements" : "resource_requests";
          return (
            <article key={post.id} className="border-b border-border/60 py-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>
                  {board === "announcements"
                    ? "La Teacher Club"
                    : post.user_id === session?.user.id
                      ? "You"
                      : "Club member"}{" "}
                  · {date(post.created_at)}
                </span>
                {request && (
                  <span className={request.status === "fulfilled" ? "text-racing" : "text-primary"}>
                    · {request.status === "fulfilled" ? "Answered / Fulfilled" : "Open"}
                  </span>
                )}
              </div>
              <h2 className="mt-2 break-words text-xl font-bold">{post.title}</h2>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">
                {post.body}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-1">
                {request && (
                  <Button variant="ghost" size="sm" onClick={() => setDiscussion(request)}>
                    <MessageSquare />
                    Replies
                  </Button>
                )}
                {manageable && (
                  <>
                    {request && (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={mutation.isPending}
                        onClick={() =>
                          mutation.mutate(() =>
                            supabase
                              .from("resource_requests")
                              .update({ status: request.status === "open" ? "fulfilled" : "open" })
                              .eq("id", request.id),
                          )
                        }
                      >
                        <Check />
                        {request.status === "open" ? "Mark answered / fulfilled" : "Reopen"}
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Edit post"
                      title="Edit post"
                      onClick={() => setEditor({ post, board })}
                    >
                      <Pencil />
                    </Button>
                    <DeletePost action={() => supabase.from(table).delete().eq("id", post.id)} />
                  </>
                )}
              </div>
            </article>
          );
        })
      )}
      {editor && (
        <PostEditor board={editor.board} post={editor.post} close={() => setEditor(null)} />
      )}
      {discussion && <RequestDiscussion request={discussion} close={() => setDiscussion(null)} />}
    </main>
  );
}
