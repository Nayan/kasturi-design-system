/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */
import { useLayoutEffect, useState } from 'react';
import type { RefObject } from 'react';

/** Below this width a component lays itself out for a phone. The same number as Astryx's `sm` width point. */
export const PHONE_WIDTH = 640;

/** The element's own width, so a component adapts to the column it sits in and not to the window.
 * The first render never reads the document: the server has none, and a different first render in the browser is a hydration
 * mismatch. In the browser the real width is set before the first paint. */
export function useWidth(ref: RefObject<HTMLElement | null>, initial: number) {
  const [width, setWidth] = useState(initial);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    setWidth(el.getBoundingClientRect().width);
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width)); ro.observe(el); return () => ro.disconnect();
  }, [ref]);
  return width;
}
