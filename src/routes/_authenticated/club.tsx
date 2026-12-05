import { createFileRoute } from "@tanstack/react-router";
import { announcementsQuery, requestsQuery } from "@/lib/club";
import { ClubBoard } from "@/components/ClubBoard";
export const Route = createFileRoute("/_authenticated/club")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(announcementsQuery),
      context.queryClient.ensureQueryData(requestsQuery),
    ]);
  },
  head: () => ({
    meta: [
      { title: "The Club · La Teacher Club" },
      {
        name: "description",
        content: "Club announcements and shared resource requests for La Teacher Club members.",
      },
      { property: "og:title", content: "The Club · La Teacher Club" },
      {
        property: "og:description",
        content: "News and resource requests from the English Teachers Collective.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ClubBoard,
});
