<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Optional topic/grammar tags live on resources and share existing RLS; resource-tags helpers normalise tags and search them alongside titles/descriptions to keep form and catalogue behavior consistent.
- Home practice, header irregular verbs and installation links share `VERBS_APP_URL` from `InstallVerbsApp`; open the official published app in a new tab to avoid maintaining a duplicate game for these entry points.
- Catalogue reads use the browser client in `src/lib/queries.ts` (RLS as the signed-in member).
- Roles live in `public.user_roles`; a trigger makes the first account ever created the admin. Never derive admin from user metadata.
- Canva links are normalised to `/view` via `publicUrl` both when saving and when displaying, unless `keep_original_link` is set (class links students work in).
- Uploaded QR images live in the private `qr-codes` bucket; `resources.qr_image_url` stores the object path and visitors get short-lived signed URLs.
- Level/skill/kind IDs are defined once in `src/lib/catalog.ts`; irregular verb data and answer checking live in `src/lib/verbs.ts` (covered by tests).
- The original logo is served as a CDN asset and displayed unmodified (`mix-blend-multiply` only blends its white paper into the background).

- Editing rights: `public.can_edit()` (admin or teacher role) gates resource/QR writes; only admin manages Drive folders and teachers via `src/lib/teachers.functions.ts` (admin creates teacher accounts server-side).
- The platform is members-only: catalogue/verbs live under `_authenticated` and RLS `can_view()` (admin or teacher role) gates reads; teachers join via admin email invite (`/accept-invite`) and `public.members` tracks invited → pending → active.
- Resource deletion uses the shared DeleteResourceButton in catalogue and account lists, with confirmation and the browser client under RLS; only the platform link and uploaded QR are removed, never external files.
- Teacher access changes are admin-verified server functions: revocation removes the teacher role and blocks sign-in, while reauthorisation restores access without deleting shared resources.
- Invitation cancellation is admin-verified and deletes only an unaccepted, unconfirmed invite account and its member row, invalidating old links without touching registered teachers or resources.

- Catalogue list and grid layouts share ResourceCard and the existing edit/delete dialogs; keep dialogs outside dropdown content so closing the menu does not unmount them.
- Catalogue sorting and saved-ID parsing use resource-browsing helpers; bookmarks persist locally under user-scoped keys and load after hydration to avoid sharing favourites between accounts on one browser.
- Classroom tools share a root timer provider with wall-clock deadlines so countdowns survive navigation and delayed browser ticks; projection stays in a focus-trapped portal and embeds only view-only Canva links, preserving original class links in external tabs.

- Club data uses browser queries under the authenticated layout; announcements are admin-managed, requests/replies are member-shared with owner/admin moderation enforced by RLS. Keep news on Home member-only and never expose member email addresses in posts.
