/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';

/* Preview only, not part of the package.
 * A phone around a screen built on PhoneShell. The screen is laid out at a real phone viewport (default 390×844) and scaled
 * down to fit the container, never up, so type and touch targets are judged at their true size.
 * bare = no phone, the screen fills the container: what a real phone shows. */

export interface PhoneFrameProps { bare?: boolean; padding?: number; viewportWidth?: number; viewportHeight?: number; children?: ReactNode; style?: CSSProperties }

const BEZEL = 12;

export function PhoneFrame({ bare = false, padding = 20, viewportWidth = 390, viewportHeight = 844, children, style }: PhoneFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    if (bare) return;
    const el = ref.current; if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el); return () => ro.disconnect();
  }, [bare]);
  if (bare) return <div style={{ height: '100%', minHeight: 0, display: 'flex', flexDirection: 'column', ...style }}>{children}</div>;
  const width = viewportWidth + 2 * BEZEL; const height = viewportHeight + 2 * BEZEL;
  const s = box ? Math.min(1, box.w / width, box.h / height) : 0;
  return (
    <div style={{ height: '100%', minHeight: 0, boxSizing: 'border-box', padding, background: 'light-dark(#D9DCE4,#05070D)', display: 'flex', ...style }}>
      <div ref={ref} style={{ flex: 1, minWidth: 0, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {s > 0 ? (
          <div style={{ width: width * s, height: height * s, position: 'relative', flexShrink: 0 }}>
            <div role="group" aria-label="Phone preview" style={{ position: 'absolute', top: 0, left: 0, width, height, boxSizing: 'border-box', padding: BEZEL, transform: `scale(${s})`, transformOrigin: 'top left', borderRadius: 48, background: '#10131C', boxShadow: '0 24px 48px -12px rgba(16,20,40,.28), 0 4px 12px rgba(16,20,40,.08)' }}>
              <div style={{ width: viewportWidth, height: viewportHeight, display: 'flex', flexDirection: 'column', borderRadius: 36, overflow: 'hidden', background: 'var(--color-background-surface)', position: 'relative' }}>
                {/* The system's own strip: the app starts under it. */}
                <div aria-hidden="true" style={{ height: 32, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', fontSize: 13, fontWeight: 600, direction: 'ltr', color: 'var(--color-text-primary)', background: 'var(--color-background-surface)' }}>
                  <span style={{ fontVariantNumeric: 'tabular-nums' }}>18:42</span>
                  <span style={{ width: 22, height: 11, boxSizing: 'border-box', padding: 1.5, borderRadius: 3, boxShadow: 'inset 0 0 0 1px currentColor', display: 'flex' }}><span style={{ width: '70%', borderRadius: 1.5, background: 'currentColor' }}></span></span>
                </div>
                <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', position: 'relative' }}>{children}</div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
