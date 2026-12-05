Wrap a screen in BrowserFrame for previews and templates so it is laid out at a real viewport and scaled to fit.

```jsx
<BrowserFrame url="tamarind.mifos.cloud/lending/loans/LN-0042-131002"><AppShell …/></BrowserFrame>
<BrowserFrame bare><AppShell …/></BrowserFrame>   // no chrome, no scaling. An app renders <AppShell> directly
```

- Preview only: it lives in `src/preview/BrowserFrame.tsx` and is not part of the package.
- Default viewport 1440×900; pass `viewportWidth`/`viewportHeight` to prove another size.
- The window is the only rounded thing in a preview; the app inside stays square.
