# green-squares

Repositório dedicado à geração de histórico de commits com variação natural de intensidade diária e automação contínua via GitHub Actions.

## Estrutura

- `scripts/backfill.py`: script Python (stdlib pura) para gerar commits retroativos em `data/activity.log`.
- `data/activity.log`: arquivo incrementado a cada commit gerado.
- `.github/workflows/daily-pulse.yml`: workflow diário no GitHub Actions para manter atividade contínua na branch `main`.

## Uso

```bash
python3 scripts/backfill.py
git push -u origin main
```

Ou diretamente com `--push`:

```bash
python3 scripts/backfill.py --push
```
