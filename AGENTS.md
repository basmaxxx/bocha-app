<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Bocha

- Código, textos y tablas en español rioplatense.
- Los permisos viven en Postgres (GRANT + RLS). Una tabla nueva necesita ambos y pruebas en `supabase/tests/`.
- Todo acceso a Supabase pasa por el servidor; la sesión va en cookies httpOnly. No crear un cliente en el navegador.
- La CSP usa nonce: no usar el atributo `style` en JSX; para colores variables, atributos `data-*`.
- Commits y pull requests: sin `Co-Authored-By` de Claude ni de otro asistente, y sin "Generated with". Vale para todo el proyecto.
