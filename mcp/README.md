# JevModel Remote MCP Server

- **Streamable HTTP Endpoint**: `https://jevmodel.org/mcp`
- **Auth**: `Authorization: Bearer <JEVMODEL_API_KEY>`
- **Agent Skill**: https://jevmodel.org/SKILL.md
- **Docs**: https://jevmodel.org/agent-tools/

## Exposed Tools
- `jev_decide` — Run multiple `choice`, `score`, `noul`, and `box` (Jev 1.14) questions against one shared `state`.
- `jev_noul` — Fast calibrated yes/no probability gate.
- `jev_choice` — Pick one label from fixed criteria with probability.
- `jev_score` — Ordinal rubric rating.
