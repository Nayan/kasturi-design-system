# Contributing to Kasturi

Thank you for helping. Kasturi formats real money for real institutions, so the bar is: nothing ambiguous, nothing unchecked.

## Before you open a pull request

```bash
npm install
```

```bash
npm run check
```

`npm run check` must pass. It type-checks everything, formats money and dates for ten tenants against 158 rules, and renders every component, template and site page. To look at your change, run `npm run build:site` and serve `_site/`.

## What a change needs

- **A formatter change** (`src/format/`): a case in `src/format/selfcheck.ts` that fails without it.
- **A component change** (`src/components/`): a case in `src/components/smoke.tsx` when behaviour changes, and the component's card (`components/<name>/<name>.card.html`) and usage note (`<Name>.prompt.md`) kept true.
- **A new component**: the `.tsx`, an export in `src/components/index.ts`, a card, a usage note, and an entry on the matching page in `site/pages/`. Build it from Astryx parts first; add markup of your own only where Astryx has none.
- **An Astryx upgrade**: the steps are in the readme under Maintaining.

## Rules that are easy to miss

- Every amount goes through `Money` or `formatMoney`. No screen formats a number by hand.
- Status, money direction and ageing are separate colour families. A debit is never red. Meaning is never carried by colour alone.
- Logical CSS properties only (`padding-inline`, `inset-inline-start`), so right-to-left needs no second stylesheet.
- Token names are Astryx's. Kasturi's additions start with `--kasturi-`.
- Words: plain language a banker uses. Client, not Borrower. Instalment, not EMI. Write "Mifos X" for the product and "the Mifos Initiative" for the community.
- Specimen data is fictional and stays that way: Tamarind Community Bank, branch Kisumu Central.

## Licence

By contributing you agree that your work is licensed under MPL-2.0, like the rest of the repository. A new source file starts with the licence header: copy it from any `.tsx`, `.css` or `.html` file here.

Security problems: please report them privately through GitHub's "Report a vulnerability" on the repository, not in a public issue.
