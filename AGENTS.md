# Discórdia — guia para agentes

Este repositório usa **OpenSpec**. Toda alteração de produto passa por spec antes de código.

## Fluxo

1. **Explorar** (opcional) — `/openspec-explore` se a ideia ainda não está clara.
2. **Propor** — `/openspec-propose` gera `openspec/changes/<nome>/` (proposal, specs, design, tasks). **Não implemente ainda.**
3. **Aplicar** — só quando o usuário pedir: `/openspec-apply-change`.
4. **Arquivar** — `/openspec-archive-change` depois que a change estiver feita; isso atualiza `openspec/specs/`.

## Onde olhar

- Comportamento atual: `openspec/specs/`
- Changes abertas: `openspec/changes/` (arquivo em `changes/archive/`)
- Contexto do projeto: `openspec/config.yaml`

Comandos: `openspec list`, `openspec list --specs`, `openspec status --change "<nome>"`, `openspec validate --all`.
