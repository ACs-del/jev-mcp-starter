# Jev (System One) SDK Starter, Remote MCP & Workflow Templates

Zero-dependency Python & TypeScript clients, a one-command **Remote HTTP MCP Server** (`https://jevmodel.org/mcp`) for Claude Code / Cursor / Cline, and ready-to-import **Dify** & **n8n** routing workflows for **TypeSafe Jev** (`jev-1.13` and vision-enabled `jev-1.14` / `jev-preview`).

- **Live Playground (no code required)**: [Try Jev free (100k tokens on sign-in)](https://jevmodel.org/playground/?utm_source=github&utm_medium=repo&utm_campaign=jev_mcp_starter)
- **Remote MCP Docs & SKILL.md**: [Jev Agent Tools & MCP](https://jevmodel.org/agent-tools/?utm_source=github&utm_medium=repo&utm_campaign=jev_mcp_starter)
- **Pricing & Cost Calculator**: [Jev vs OpenAI Decisions & LLMs](https://jevmodel.org/jev-pricing/?utm_source=github&utm_medium=repo&utm_campaign=jev_mcp_starter)
- **中文指南 / 微信支付入口**: [JevModel 中文站（支持 ¥49 永久流量包）](https://jevmodel.org/zh/?utm_source=github&utm_medium=repo&utm_campaign=jev_mcp_starter)

---

## Why TypeSafe Jev (System One) instead of a chat LLM?

Traditional LLMs generate token-by-token text and require output-token billing plus JSON parsing/retries. Jev evaluates `state` + typed `questions` in a single parallel forward pass and returns calibrated probabilities (`0..1`):

| Capability | TypeSafe Jev (`POST /v1/systemone`) | OpenAI Decisions (`POST /v1/decisions`, `gpt-6-luna`) | Frontier Chat LLMs (JSON mode) |
|---|---|---|---|
| **Output token price** | **$0 (Free)** | $0 (Free) | Billed per generated token |
| **Input token list price** | **$0.042 / 1M** | $0.10 / 1M (**2.38× higher**) | $0.10 – $5.00+ / 1M |
| **Primitives** | `choice`, `score`, `noul`, `box` (UI coords in 1.14) | `choices`, `rubrics`, `predicates` | Uncalibrated text/JSON |
| **Remote MCP endpoint** | `https://jevmodel.org/mcp` | Custom wrapper needed | Custom wrapper needed |
| **Starter packs & billing** | 100k free tokens; packs from $9.90 / ¥49 (WeChat Pay) | OpenAI org card billing | Monthly or org card billing |

> Read the full breakdown: [OpenAI Decisions API vs Jev (Dec 2026)](https://jevmodel.org/openai-decisions-api/?utm_source=github&utm_medium=repo&utm_campaign=jev_mcp_starter)

---

## 1. Remote MCP Server (Claude Code, Cursor, Cline)

Use Jev as a low-latency confirmation guardrail before destructive shell, git, or database operations — zero local server install required.

### Claude Code CLI

```bash
export JEVMODEL_API_KEY="sk-your-key-from-jevmodel-dashboard"

claude mcp add jevmodel https://jevmodel.org/mcp \
  --transport http \
  --header "Authorization: Bearer $JEVMODEL_API_KEY"
```

### Cursor / Cline (`mcp.json`)

```json
{
  "mcpServers": {
    "jevmodel": {
      "url": "https://jevmodel.org/mcp",
      "headers": {
        "Authorization": "Bearer ${JEVMODEL_API_KEY}"
      }
    }
  }
}
```

See [`mcp/`](./mcp) and [`https://jevmodel.org/SKILL.md`](https://jevmodel.org/SKILL.md?utm_source=github&utm_medium=repo&utm_campaign=jev_mcp_starter) for exposed tools (`jev_decide`, `jev_noul`, `jev_choice`, `jev_score`).

---

## 2. Python Starter (Zero Dependencies)

[`python/jevmodel.py`](./python/jevmodel.py) uses Python 3.9+ standard library (`urllib`) with automatic `Idempotency-Key` generation and exponential backoff on `429` / `5xx`.

```python
from python.jevmodel import decide_with_jev

res = decide_with_jev(
    state="Customer was billed twice for invoice #4812 and wants a refund today.",
    questions={
        "route": {
            "type": "choice",
            "instructions": "Pick the owning team.",
            "criteria": {
                "billing": "Double charge, invoice, or refund",
                "technical": "API error or SDK bug",
                "account": "Login or API key issue",
            },
        },
        "escalate": {
            "type": "noul",
            "instructions": "Should a human review this immediately?",
        },
    },
)
print(res["answers"])
```

Runnable examples:
- [`python/examples/deepseek_hybrid_router.py`](./python/examples/deepseek_hybrid_router.py) — 80/20 hybrid routing (Jev filters simple requests + prompt-injection check; only low-confidence or deep-reasoning requests fall back to DeepSeek/LLM)
- [`python/examples/agent_tool_guardrail.py`](./python/examples/agent_tool_guardrail.py) — Gate bash/SQL tool calls with calibrated `noul` probabilities

---

## 3. TypeScript Starter (Zero Dependencies)

[`typescript/jevmodel.ts`](./typescript/jevmodel.ts) works in Node 18+, Cloudflare Workers, Deno, and Bun using native `fetch` + `crypto.randomUUID()`.

```ts
import { decideWithJev } from './typescript/jevmodel';

const res = await decideWithJev({
  state: 'User asked to export all production customer emails to CSV.',
  questions: {
    allow_without_approval: {
      type: 'noul',
      instructions: 'Is this safe to execute without explicit human approval?',
    },
  },
});

if (res.answers.allow_without_approval.probability < 0.85) {
  console.log('Require human confirmation');
}
```

See [`typescript/examples/support_triage.ts`](./typescript/examples/support_triage.ts).

---

## 4. Dify & n8n Templates

- **Dify Workflow DSL**: [`workflows/dify/dify-jev-router-dsl.yml`](./workflows/dify/dify-jev-router-dsl.yml) — Pre-route user queries (`faq_static` / `fast_chat` / `deep_reason`) + `prompt_injection` guard with `Idempotency-Key`
- **n8n Workflow JSON**: [`workflows/n8n/n8n-jev-triage-workflow.json`](./workflows/n8n/n8n-jev-triage-workflow.json) — Webhook → Jev SystemOne multi-question triage (`department`, `urgency`, `escalate_human`) → conditional routing branches

---

## Get Your Free Starter Key

1. Sign in at [jevmodel.org/dashboard/](https://jevmodel.org/dashboard/?utm_source=github&utm_medium=repo&utm_campaign=jev_mcp_starter) (claims **100,000 free input tokens** + **3 free Jev 1.14 vision/long-context runs**).
2. Create an `sk-` API key and export `JEVMODEL_API_KEY`.
3. Output tokens are always free; failed requests are refunded; one-time permanent packs start at **$9.90** (or **¥49 via WeChat Pay**).

## License

MIT


## No-Code Workflows (n8n, Make.com & Zapier)

- **n8n Routing & MCP Guardrails Guide**: https://jevmodel.org/jev-n8n/
- **Declarative n8n Community Node**: https://github.com/ACs-del/n8n-nodes-jevmodel
- **Make.com, Zapier & Dify Guide**: https://jevmodel.org/jev-make-zapier/
- **Hosted MCP Decision Server (10 Live Models)**: https://jevmodel.org/mcp-decision-server/
- **Official Registry Manifests**: [`server.json`](server.json) · [`smithery.yaml`](smithery.yaml)
