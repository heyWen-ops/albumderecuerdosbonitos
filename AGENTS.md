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

## Album architecture
- Prebundle the album's Radix Dialog, Radix Slot, and icon dependencies with React at startup to avoid late dependency discovery mixing React module versions in an open preview.
- Keep album metadata and uploaded media data URLs in localStorage, committing storage before updating UI; the requested device-only album must survive reloads and surface quota failures without losing existing memories.
- Keep search and creation validation in the pure memories module with focused rule tests; route UI shares the same logic.
- Keep month grouping, special filtering and recap calculations in the pure memories module; use date-string month keys to avoid timezone shifts and treat legacy missing special flags as false.
- Use object URLs only for temporary upload previews and revoke them on replacement or unmount; durable memories must not reference expiring object URLs.
- Keep Vision Board dreams in their own localStorage key with rules in src/lib/dreams.ts; the page owns dream state so Mi Recuento can count fulfilled dreams.
