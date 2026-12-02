# LLM Cost Autopilot — Development Specification & Guardrails

## 🎯 System Goal
Build "LLM Cost Autopilot", a production-grade, full-stack intelligent routing proxy layer. The system receives LLM requests, evaluates prompt complexity, dynamically routes requests to the most cost-effective model across 4 providers (OpenAI, Anthropic, Google Gemini, and Local Ollama), tracks token costs and latency, and executes an asynchronous quality evaluation feedback loop.

---

## 🛑 STRICT GUARDRAILS & DEPENDENCY RULES
1. **Zero Bloat Policy**: DO NOT install unneeded libraries or unnecessary third-party packages. Keep dependencies strictly minimal.
2. **Key Generation Deferred**: DO NOT require active live API keys during initial development and boilerplate creation. Use empty strings or environment variable fallbacks until final integration.
3. **Environment Isolation**: All backend execution MUST run inside a dedicated virtual environment (`backend/venv` directory).
4. **Angular Architecture Rules**: Frontend MUST use modern Angular 19+ with Standalone Components, Signals, and Control Flow (`@if`, `@for`). NO legacy NgModules.

---

## 📂 PROJECT STRUCTURE & ARCHITECTURE

The application directory structure is partitioned into 4 distinct functional blocks:

```text
llm-cost-autopilot/
├── CLAUDE.md                   # Project context and Claude Code instructions
├── .env.example                # Schema template for environment variables
├── docker-compose.yml          # Local orchestration container
├── backend/                    # Python 3.12 Async FastAPI Server
│   ├── app/
│   │   ├── main.py             # FastAPI entry point
│   │   ├── api/                # API router endpoints (/completions, /models, /stats, /config)
│   │   ├── core/               # Database setup & configuration parsers
│   │   ├── models/             # Pydantic schemas & SQLModel database entities
│   │   ├── services/           # Model Registry, Classifier Engine, Router & Async Verifier
│   │   └── tasks/              # Background worker for LLM-as-a-judge quality loop
│   ├── config/
│   │   └── routing_config.yaml # Dynamic tier-to-model mapping configuration
│   └── requirements.txt        # Strictly pruned backend dependencies
├── frontend/                   # Angular 19+ Ultra-Modern UI
│   ├── src/
│   │   ├── app/
│   │   │   ├── app.component.ts        # Shell layout & global dark navbar
│   │   │   ├── app.routes.ts           # Router navigation configuration
│   │   │   ├── core/                   # API HTTP Services & Signal State Stores
│   │   │   ├── features/
│   │   │   │   ├── playground/         # Interactive Prompt Tester with Motion Canvas
│   │   │   │   ├── dashboard/          # "Money Shot" Metrics & Recharts/Chart.js Analytics
│   │   │   │   └── config/             # Dynamic Tier Mapping UI
│   │   │   └── shared/
│   │   │       ├── components/         # Spartan UI buttons, badges, card primitives
│   │   │       └── animations/         # Custom GSAP / ngx-motion transition variants
│   ├── package.json            # Strictly pruned frontend dependencies
│   └── tailwind.config.js      # Dark glassmorphism color palette
└── database/                  # SQLite storage directory (autopilot.db)