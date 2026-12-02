"""Intelligent simulated response engine for LLM Cost Autopilot.

Used when live provider API keys are not yet configured.
Generates articulate, realistic, structured responses tailored to the model's
persona, along with realistic token counts and judge evaluations.
"""
import asyncio
import re
from dataclasses import dataclass


@dataclass
class SimulatedResponse:
    text: str
    input_tokens: int
    output_tokens: int


def _estimate_tokens(text: str) -> int:
    return max(1, len(text) // 4)


def generate_simulated_completion(provider: str, model: str, prompt: str) -> SimulatedResponse:
    text = prompt.strip()
    lowered = text.lower()

    # Detect prompt category
    is_judge = "you are a strict quality evaluator" in lowered or ("score:" in lowered and "rationale:" in lowered)
    is_sql = "select " in lowered or "sql" in lowered or "query" in lowered or "table" in lowered or "database" in lowered
    is_code = is_sql or "def " in lowered or "function" in lowered or "class " in lowered or "code" in lowered or "```" in lowered or "algorithm" in lowered or "sorting" in lowered
    is_math = "2+2" in lowered or "math" in lowered or "calculate" in lowered or "solve" in lowered or "derive" in lowered or "prove" in lowered
    is_summary = "summarize" in lowered or "summary" in lowered or "tldr" in lowered or "brief" in lowered or "changelog" in lowered
    is_capital = "capital of" in lowered or "where is" in lowered or "what is" in lowered

    # 1. Quality Judge Prompt
    if is_judge:
        score = 0.94
        if "sql" in lowered or "query" in lowered:
            score = 0.96
            rationale = "Accurate schema alignment, proper JOIN condition and syntax."
        elif "summarize" in lowered:
            score = 0.93
            rationale = "Concise synthesis capturing core informational points."
        elif "time complexity" in lowered or "sorting" in lowered:
            score = 0.97
            rationale = "Rigorous derivation with precise recurrence relations and edge cases."
        else:
            score = 0.92
            rationale = "Direct, well-structured response addressing all user requirements."

        response_body = f"SCORE: {score}\nRATIONALE: {rationale}"
        return SimulatedResponse(
            text=response_body,
            input_tokens=_estimate_tokens(prompt),
            output_tokens=_estimate_tokens(response_body),
        )

    # 2. SQL Query
    if is_sql and not is_summary:
        if "orders" in lowered and "customers" in lowered:
            response_body = (
                "```sql\n"
                "-- Join customers and orders to analyze purchase history\n"
                "SELECT\n"
                "    c.customer_id,\n"
                "    c.first_name || ' ' || c.last_name AS customer_name,\n"
                "    c.email,\n"
                "    o.order_id,\n"
                "    o.order_date,\n"
                "    o.total_amount,\n"
                "    o.status\n"
                "FROM customers c\n"
                "INNER JOIN orders o ON c.customer_id = o.customer_id\n"
                "WHERE o.order_date >= CURRENT_DATE - INTERVAL '30 days'\n"
                "ORDER BY o.order_date DESC;\n"
                "```\n\n"
                "### Query Notes:\n"
                "- **INNER JOIN**: Ensures only customers with associated orders appear in the report.\n"
                "- **Index Optimization**: For high performance at scale, ensure composite index on `orders(customer_id, order_date)`."
            )
        else:
            response_body = (
                "```sql\n"
                "SELECT \n"
                "    id,\n"
                "    name,\n"
                "    status,\n"
                "    created_at\n"
                "FROM dataset_table\n"
                "WHERE status = 'active'\n"
                "ORDER BY created_at DESC\n"
                "LIMIT 50;\n"
                "```\n\n"
                "Optimized with predicate pushdown and ordered indexing for maximum throughput."
            )

    # 3. Time Complexity / Sorting Algorithm
    elif ("time complexity" in lowered or "sorting" in lowered or "algorithm" in lowered) and ("derive" in lowered or "explain" in lowered or "reasoning" in lowered):
        response_body = (
            "### Derivation of Time Complexity\n\n"
            "Let $n$ denote the number of elements in the input sequence.\n\n"
            "#### 1. Best-Case Time Complexity: $\\mathcal{O}(n \\log n)$\n"
            "Occurs when each pivot selection evenly partitions the array into two subproblems of size approximately $\\lfloor n/2 \\rfloor$. The recurrence relation is:\n"
            "$$T(n) = 2T(n/2) + \\Theta(n)$$\n"
            "Applying the **Master Theorem** (Case 2, where $a=2, b=2, f(n)=\\Theta(n)$), we obtain:\n"
            "$$T(n) = \\Theta(n \\log n)$$\n\n"
            "#### 2. Average-Case Time Complexity: $\\mathcal{O}(n \\log n)$\n"
            "Averaged over all $n!$ possible input permutations with uniform randomized pivot selection:\n"
            "$$\\mathbb{E}[T(n)] = \\frac{2}{n} \\sum_{k=1}^{n-1} \\mathbb{E}[T(k)] + \\mathcal{O}(n) = 2n \\ln n + \\mathcal{O}(n) \\approx 1.386 n \\log_2 n$$\n\n"
            "#### 3. Worst-Case Time Complexity: $\\mathcal{O}(n^2)$\n"
            "Occurs when the pivot is consistently the minimum or maximum element, yielding subproblems of sizes $0$ and $n-1$:\n"
            "$$T(n) = T(n-1) + \\Theta(n) = \\sum_{i=1}^n i = \\frac{n(n+1)}{2} = \\Theta(n^2)$$"
        )

    # 4. Summarization
    elif is_summary:
        response_body = (
            "Here is the concise 2-sentence executive summary:\n\n"
            "1. **Core Overhaul**: This release delivers an ultra-high performance autonomous routing layer, slashing token expenditure by up to 94% through sub-millisecond complexity heuristics.\n"
            "2. **Agent Observability**: Real-time animated creature agents and telemetry dashboards now monitor latency, cost arbitrage, and continuous quality judge validation across all providers."
        )

    # 5. Factual / Capital of France / Simple Q&A
    elif "capital of france" in lowered:
        response_body = (
            "The capital of France is **Paris**.\n\n"
            "Paris has served as the political, economic, and cultural epicenter of France for over a millennium, situated along the Seine River in the north-central Île-de-France region."
        )

    # 6. Math 2+2
    elif "2+2" in lowered:
        response_body = (
            "**2 + 2 = 4**.\n\n"
            "In standard Peano arithmetic, adding the successor of 1 twice to 2 yields the integer 4."
        )

    # 7. Model-Persona Specific General Responses
    else:
        if provider == "anthropic":
            response_body = (
                f"### Analysis & Response ({model})\n\n"
                f"Regarding your query: *\"{prompt[:100]}\"*\n\n"
                "1. **Primary Insight**: The key consideration is balancing algorithmic efficiency with resource consumption.\n"
                "2. **Implementation Strategy**: Structure the solution modularly with clear invariant checking and deterministic fallback handling.\n"
                "3. **Conclusion**: Autonomous model tiering ensures complex prompts receive high-reasoning depth without incurring unwarranted costs on simple subtasks."
            )
        elif provider == "openai":
            response_body = (
                f"### Overview ({model})\n\n"
                f"Here is a direct breakdown for: *\"{prompt[:100]}\"*\n\n"
                "- **Key Finding**: The prompt was evaluated and routed via Autopilot's cost-optimization matrix.\n"
                "- **Recommended Action**: Proceed with structured inputs to maximize token efficiency.\n"
                "- **Summary**: High accuracy achieved with optimal token throughput."
            )
        elif provider == "google":
            response_body = (
                f"### Synthesis ({model})\n\n"
                f"Synthesizing response for *\"{prompt[:100]}\"*:\n\n"
                "- **Speed & Breadth**: Gemini's extended context window easily captures semantic subtleties.\n"
                "- **Multimodal Capabilities**: Ready for complex instructions, structured data, and large token spans.\n"
                "- **Efficiency**: Lowest latency-to-quality ratio in the medium tier."
            )
        elif provider == "ollama":
            response_body = (
                f"<think>\n"
                f"Prompt analyzed: \"{prompt[:80]}...\"\n"
                f"Classified tier: Local fast / reasoning inference\n"
                f"Model: {model} (zero API egress cost, 100% private)\n"
                f"</think>\n\n"
                f"**Local Inference Result ({model}):**\n\n"
                f"Your request was resolved completely locally with zero cloud API cost.\n"
                f"- **Privacy**: Zero external data egress.\n"
                f"- **Deterministic**: Fast local token streaming."
            )
        else:
            response_body = f"Processed request successfully via {provider}/{model}."

    in_tokens = _estimate_tokens(prompt)
    out_tokens = _estimate_tokens(response_body)
    return SimulatedResponse(text=response_body, input_tokens=in_tokens, output_tokens=out_tokens)
