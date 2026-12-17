
# Altumind Launch / Analytics Consent Proof · Jan 2020–Jan 2021

![Tests](https://img.shields.io/badge/tests-10-brightgreen) ![Synthetic](https://img.shields.io/badge/data-synthetic%20only-orange)

**Live demo (after publish):** https://prathistgowda.github.io/altumind-launch-analytics-consent-proof/

## What this is

A deterministic, synthetic proof engine for the foundation years: Launch
data layer, data elements, rules and extensions; Analytics tagging under
GDPR/consent controls on healthcare properties (described generically — no
client name); Analysis Workspace funnel diagnosis; and Campaign Classic
email execution with targeting, personalization, seed/proof testing and
deliverability checks.

It is deliberately **year-appropriate** to Jan 2020–Jan 2021: no AEP, AJO or
CJA claims are made for this period. The expert failures of that era are
still the ones that poison everything later — a tag firing before consent,
personal data sitting in the data layer, blank data elements silently
undercounting Workspace, duplicate rules nobody can debug, funnel steps
that inflate, and a Campaign delivery deployed without seed proof or
suppression.

## What it checks

- Data layer contract: every required data element present and non-empty
- No plain personal data readable by every tag and extension
- Consent is real: no beacon before grant, nothing consent-requiring on denial
- Rule hygiene: unique names, every rule bound to its extension/action
- Workspace funnel proof: largest drop-off diagnosed by step; count
  inflation (a later step larger than an earlier one) named, not averaged away
- Campaign Classic: seed/proof tested, suppression applied in targeting,
  personalization fallbacks explicit

Verdict: `READY` / `CONDITIONAL` / `HOLD`, with severity findings and fixes.

## Run

```bash
npm start   # demo at http://localhost:4173
npm test    # 10 deterministic engine tests
```

## Expert decision brief

- **Decision:** Publish the tagging/campaign, conditional, or hold — consent and contract first, reports second.
- **Failure seam:** Data layer, Launch rules, consent state, Workspace identity and Campaign targeting each look fine alone; together they leak personal data, fire without permission, or report a funnel that never happened.
- **Proof to demand:** Data-element contract verified at source; denied consent = no beacon, shown in the network panel; funnel reconciled step by step; seed/proof + suppression counts reconciled before deployment.
- **Hold / rollback trigger:** Tag before consent, personal data in the data layer, or suppression not applied. Nothing publishes on decorative consent.

## Resume skill mapping

Adobe Analytics Developer work (Jan 2020–Jan 2021): Launch data layer, data
elements, rules and extensions and Analytics tagging across healthcare
properties under GDPR/consent controls; Analysis Workspace funnels for
engagement, content, form, click-through, conversion and drop-off;
Campaign Classic email campaigns with targeting queries, personalization,
workflows, seed/proof testing, deliverability checks and performance
tracking. Modelled synthetically — Altumind is named as employer context
only; no client name, no client data, no measured production metrics.

Synthetic, deterministic proof only — verify product behaviour against
current Adobe Experience League documentation and sandbox evidence.
