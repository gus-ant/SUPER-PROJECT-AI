# Commit Canvas

Ecossistema *local-first* para desenhar, gerar padrões orgânicos e aplicar históricos reais de commits no GitHub com estética **Square-First**.

## Estrutura do Monorepo

- `packages/core` (`@commit-canvas/core`): PRNG determinístico (Mulberry32), mapeador de calendário `53x7`, fonte bitmap `5x7`, codec `lz-string` e validação criptográfica HMAC de licença Pro.
- `packages/cli` (`commit-canvas`): CLI interativa (`npx commit-canvas`) com preview TrueColor ANSI e execução real de commits retroativos.
- `apps/web`: Estúdio visual em Next.js 14 (App Router, Tailwind CSS, Zustand) com Stripe Checkout e ativação de licença Pro.

## Comandos

```bash
pnpm install
pnpm build
pnpm test
pnpm --filter web dev
```
