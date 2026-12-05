Astryx's `Icon`, reading the Kasturi theme's icon map (`src/icons.ts`); use beside a text label, never as the only carrier of status.

```jsx
import { Icon } from '@astryxdesign/core/Icon';
<Icon icon="copy" size="sm" />
<Icon icon="kasturi:flag" color="error" label="Flagged" />
```

- 59 Lucide glyphs, 2px stroke, round caps: Astryx's 30 built-in meanings (`close`, `success`, `warning`, `copy`, `clock` …) and 29 Kasturi additions under the `kasturi:` prefix (`kasturi:banknote`, `kasturi:flag` …).
- Sizes are named: xsm 12, sm 16, md 20, lg 24. Decorative by default; pass `label` when the icon stands alone.
- In right-to-left the five directional `kasturi:` icons mirror by themselves. An Astryx chevron or `externalLink` used directly in Kasturi markup needs `data-kasturi-flip`.
