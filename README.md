# Monthly SEO and AI visibility reporting with n8n

A brand mention, a citation and a referral visit each tell a different story. This report keeps them separate. Four workflows bring reviewed AI answers together with Google Search Console and Google Analytics 4 data in a monthly Gmail draft. A person reviews the report before sending it.

[Follow a sample account](docs/case-study.md) · [Inspect the account settings](examples/client-config.json) · [Set up the workflows](#setup)

**Developed by [Raúl de Alba](https://github.com/jraulda) for ISEB’s operations.**

The SEO reporting pair compares periods and adds context from completed work. The generative engine optimization (GEO) pair collects answers for review and publishes reviewed observations to the reporting sheets. The public demo uses 24 fictional prompts and a mock browser service. It includes no client data or credentials.

## What each workflow does

| File | Role |
| --- | --- |
| [`monthly-seo-manager.json`](workflows/monthly-seo-manager.json) | Reads enabled client configurations and calls the Client Worker. It has manual and monthly schedule triggers. |
| [`monthly-seo-client-worker.json`](workflows/monthly-seo-client-worker.json) | Compares current and previous GSC and GA4 periods, adds PageSpeed and action-log context, integrates reviewed GEO observations and AI-referral measurements, creates a Gmail draft, and upserts a GEO summary. |
| [`geo-browser-capture.json`](workflows/geo-browser-capture.json) | Reads 24 configured prompts, starts a browser-capture job for each, and records responses in a review queue. It does not mark them reviewed. |
| [`geo-publish-reviewed-batch.json`](workflows/geo-publish-reviewed-batch.json) | Requires a complete batch of manually reviewed captures, normalizes cited URLs, and upserts observations and a summary. It does not send a client report. |

The reporting worker can run with `geo_enabled=false`. To add reviewed GEO data, run capture, review its rows, publish the batch, then generate the monthly report. AI referral traffic in GA4 is a separate measurement from citations observed in browser answers.

## Setup

1. Import the four JSON files into n8n. These exports target n8n 2.17.3. They are disabled by default.
2. Create a Google spreadsheet with tabs named `seo_clients_config`, `seo_action_log`, `geo_prompts`, `geo_capture_queue`, `geo_observations`, `geo_tracker_summary`, and `geo_report_summary`. Map the columns used by the nodes. `examples/client-config.json` and `examples/geo-prompts.json` show generic input rows.
3. Replace `YOUR_GOOGLE_SPREADSHEET_ID` in the Google Sheets nodes with your spreadsheet ID, and select your own Google Sheets, GSC OAuth, GA4, OpenAI, and Gmail credentials. No credential is included in the JSON.
4. In **Call SEO - Monthly Client Worker**, select the imported Client Worker. `SELECT_IMPORTED_CLIENT_WORKER` is intentionally a placeholder, not a valid n8n workflow ID.
5. Change the demo account to a domain and GSC/GA4 properties you control. `example.com` is only a fixture, so live API calls will not work with it. Leave PageSpeed disabled until you configure a valid URL. The public PageSpeed node has no API key embedded; add your own credential or key locally if needed.
6. Run the Manager manually before enabling its monthly schedule. The Gmail node creates a draft; review it before sending. Keep only one scheduled Manager active.

## GEO capture and review

The public capture workflow expects a service at `http://127.0.0.1:3210` with `POST /jobs` returning `{ "job_id": "..." }` and `GET /jobs/{job_id}` returning `{ "state": "done", "result": { ... } }`. The real browser-capture service is private and is not included. `examples/mock-browser-service.mjs` implements the interface with **synthetic responses** for an import and wiring demonstration. It does not visit ChatGPT or collect real answers. In containerized n8n, `127.0.0.1` is the container itself; configure a reachable host address for the mock or your own service.

The demo capture and publisher both use `DEMO-GEO-BASELINE-001` and expect 24 prompts. The number 24 belongs to the fictional example; other prompt sets can use different counts. After capture, inspect every answer and citation in `geo_capture_queue`; set `brand_mentioned` explicitly and change `status` to `completed` for every row. The publisher rejects an incomplete or unreviewed batch. Change the batch ID, site, prompt set, domain, and expected count together for a new project. Set `expected` in **Prepare Baseline** and `expected_observations` in **Select Reviewed Batch** to the active prompt count. It upserts by observation ID, so rerunning a reviewed batch updates those observations rather than adding duplicates.

## Data boundaries

- Workflows and public examples are in English. The report worker can generate English or Spanish client reports based on the input `language` field.
- The sample domain, names, prompt IDs, and output rows are fictional. Do not commit spreadsheets, execution logs, captured answers, email addresses, credentials, or live client configuration.
- The browser sample is a mock. Its responses must not be interpreted as measured AI visibility.
- The original private workflows and data are not part of this repository. This package has passed structural and secret-pattern checks, but live integrations require your own credentials and properties.

## Example input

`examples/client-config.json` is a sample row for `seo_clients_config`. `examples/geo-prompts.json` contains the 24 prompt rows expected by the demo capture workflow. Import them into your own Sheets tabs or adapt the nodes to your data store.

## More n8n projects by Raúl de Alba

[Editorial operations](https://github.com/jraulda/seo-content-operations-n8n) · [SEO outreach](https://github.com/jraulda/seo-outreach-automation-n8n) · [Candidate screening](https://github.com/jraulda/agentic-candidate-screening-n8n)
