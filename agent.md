# AGENTS.md — Especificação de Construção e Configuração (`green-squares`)

## 1. Objetivo
Construir e configurar um repositório dedicado para geração de histórico de commits com variação natural de intensidade diária (preenchimento retroativo) e automação contínua opcional via GitHub Actions, garantindo compatibilidade total com o gráfico de contribuições do GitHub.

---

## 2. Pré-requisitos e Regras do GitHub (Obrigatório)
Para que o GitHub contabilize os commits no gráfico de contribuições, o agente **deve** validar antes de executar qualquer push:
1. **Repositório não-fork:** O repositório remoto deve ser criado como repositório original (não pode ser fork).
2. **Branch padrão:** Todos os commits devem ser enviados para a branch padrão (`main`).
3. **E-mail verificado:** O `git config user.email` local e o e-mail usado no GitHub Actions devem corresponder exatamente a um e-mail verificado na conta do GitHub do usuário (ou o endereço `@users.noreply.github.com` da conta).

---

## 3. Estrutura de Arquivos a Criar

```text
green-squares/
├── .github/
│   └── workflows/
│       └── daily-pulse.yml     # Automação diária contínua via GitHub Actions
├── scripts/
│   └── backfill.py             # Script Python (stdlib pura) para gerar commits retroativos
├── data/
│   └── activity.log            # Arquivo incrementado a cada commit gerado
├── .gitignore
└── README.md