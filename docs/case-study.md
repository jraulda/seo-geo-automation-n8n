# Case study: SEO reporting with reviewed AI-answer observations

**Developed by Raúl de Alba for ISEB’s operations.**

Four n8n workflows adapt a private reporting process into a configurable public example. They combine monthly search and analytics data with a separately reviewed sample of AI answers, then prepare a report draft for human review.

## The operational problem

Monthly reporting needs consistent periods, account routing and context from completed work. AI visibility adds a different evidence source: what a particular answer said and cited for a particular prompt, surface and capture time.

The design keeps those sources distinct. A brand mention is not a citation, and neither establishes that a visitor arrived from an AI service or that the system caused a traffic change.

## Two connected reporting paths

```mermaid
flowchart TD
    S["GSC, GA4 and action log"] --> W["Monthly Client Worker"]
    P["Configured prompts"] --> Q["Browser service and capture queue"]
    Q --> R["Human answer and citation review"]
    R --> U["Publish reviewed observations"]
    U --> W
    W --> D["Gmail report draft"]
    D --> H["Human review and sending"]
```

The diagram shows data dependencies, not automatic triggering between all four workflows.

| Public workflow | Responsibility | Boundary |
| --- | --- | --- |
| [Monthly Manager](../workflows/monthly-seo-manager.json) | Select accounts with active and monthly flags enabled and call the Client Worker. | The imported worker must be selected locally; its public ID is a placeholder. |
| [Monthly Client Worker](../workflows/monthly-seo-client-worker.json) | Compare GSC and GA4 periods, add action-log and optional PageSpeed context, integrate GEO data and prepare the report. | Creates a Gmail draft. It does not send the client report or edit the website. |
| [Browser Capture](../workflows/geo-browser-capture.json) | Validate a configured prompt set, submit jobs to a browser-service interface and save captures for review. | Captures arrive as `needs_review`; collecting an answer does not approve it. |
| [Reviewed Batch Publisher](../workflows/geo-publish-reviewed-batch.json) | Validate a complete reviewed batch, normalize source URLs and upsert observations and a tracker summary. | Requires explicit review and evidence. Publishing here means saving observation data, not publishing website content. |

The worker can also run with `geo_enabled=false`.

## One fictional account

The [client configuration](../examples/client-config.json) describes Example Store at `example.com`. The [prompt fixture](../examples/geo-prompts.json) contains 24 fictional prompts in `Example Store GEO`.

1. Configure properties and credentials for an account you control. The supplied domain and GA4 property placeholder are fixtures.
2. For the GEO path, keep batch ID, account, domain, prompt set and expected count consistent. The demo batch is `DEMO-GEO-BASELINE-001`.
3. Run capture, inspect each answer and citation, record `brand_mentioned` explicitly and mark reviewed rows `completed`. The publisher rejects an incomplete batch or missing review.
4. Publish the observations, then run the monthly report. For a run dated December 5, 2026, the worker selects November 1–30 and compares it with October 1–31. Observations must satisfy the worker's reporting filters; a December capture is not evidence of a November answer.
5. Review the resulting Gmail draft against its inputs before sending it.

This is an illustrative walkthrough, not an execution log or measured client result.

## What the observations mean

| Signal | What it describes | What it does not establish |
| --- | --- | --- |
| Brand mention | A reviewer marked the brand present in a captured answer. | Citation, recommendation quality or sales. |
| Domain or target-page citation | A reviewed source URL matches the configured domain or page after normalization. | A click, ranking or visitor. |
| GA4 AI referrals | Sessions attributed by the configured analytics report to AI referral sources. | Every AI-influenced visit or causation from this prompt sample. |

Comparisons need consistent prompts, surface, language and capture conditions. These examples do not establish market-wide visibility. Source-domain frequency is not a count of competitor mentions.

## Validation and limits

Local checks on December 5, 2026 parsed four workflow exports, validated graph references and compiled 31 Code nodes. Synthetic cases verified:
- enabled-account selection and the fixed-date monthly comparison;
- prompt counts and unique IDs;
- rejection of incomplete batches, unreviewed rows and missing mention decisions;
- citation URL deduplication, tracking-parameter removal and utility-link exclusion;
- a Gmail draft output rather than report sending.

No model, browser service, Google API or Gmail operation was called during those checks. Live integration of this public configuration remains unverified.

The real browser-capture service is private. The included mock service returns synthetic answers and never visits ChatGPT; it demonstrates the interface, not AI visibility. Browser access and capture can require manual work in the private operation.

These are generic reference exports, not an exact copy of every current private workflow. Data quality, event configuration, citation completeness and model-written conclusions still require review. No hours saved, revenue, traffic lift or visibility improvement is claimed.

See the [setup instructions](../README.md) for credentials, sheet contracts and the browser-service boundary.
