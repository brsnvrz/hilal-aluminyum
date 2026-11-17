<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Access Neon only through the server-side Lovable connector gateway; database credentials must never enter browser code.
- Qualify timestamp columns in ORDER BY when SELECT exposes a JSON alias with the same name; PostgreSQL otherwise sorts the JSON expression and rejects the query.
- Keep catalog and certificate definitions in the shared documents module with imported asset pointers; this gives public document pages one verified source.
