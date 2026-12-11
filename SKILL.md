---
name: kasturi-design
description: Use this skill to build banking, lending, deposits, teller or accounting screens with Kasturi, for production or for a prototype. Points to the canon (readme.md), the guideline cards, the component usage notes and the twenty-two templates (eleven for staff at a desk, seven for a client on a phone, four for a field officer on a phone).
user-invocable: true
---

Read readme.md first; it is the canon. Then read the guideline cards and the component `.prompt.md` files you need.
For mocks and throwaway prototypes, run `npm install` and `npm run build:preview`, then copy a card (`components/*/*.card.html`) or a template (`templates/*/`) and build on it; both load `preview.css` and `dist/preview/kasturi.js`. For production code, install the package as the readme's Install section says, compose the Kasturi components on Astryx and keep the token names.
Invoked without a brief: ask what screen or flow is needed, which tenant locale it must prove, and which density, then build it on `AppShell`. For a phone (a client's self-service, a field officer), build it on `PhoneShell`, whose density is always touch. A staff screen on `AppShell` needs no second build for a phone: the shell and `LedgerTable` adapt below 640px, so check it at 390px wide and wrap any row of buttons.

Non-negotiables for Kasturi: every figure renders through Money (currency, scale, U+2212 sign, minor units, as-of); status, money direction and ageing are separate colour families that read in grayscale; one indigo accent used only for primary action, selection, links and focus; Astryx token names unchanged, additions prefixed `--kasturi-`.
