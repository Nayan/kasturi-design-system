/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Icon } from '@astryxdesign/core/Icon';

/* Preview only, not part of the package.
 * Browser chrome for previewing a screen as it ships. The app is laid out at a real browser viewport
 * (default 1440×900) and scaled to fit the container, so proportions match production at any preview size.
 * The window is the only rounded thing; the app inside stays square. bare = no chrome, no scaling, fills the container. */

export interface BrowserFrameProps { url?: string; title?: string; bare?: boolean; padding?: number; viewportWidth?: number; viewportHeight?: number; children?: ReactNode; style?: CSSProperties }

export function BrowserFrame({ url = 'tamarind.mifos.cloud', title, bare = false, padding = 20, viewportWidth = 1440, viewportHeight = 900, children, style }: BrowserFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    if (bare) return;
    const el = ref.current; if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el); return () => ro.disconnect();
  }, [bare]);
  if (bare) return <div style={{ height: '100%', minHeight: 0, display: 'flex', flexDirection: 'column', ...style }}>{children}</div>;
  const m = String(url).match(/^(https?:\/\/)?([^/]+)(.*)$/) || [];
  const host = m[2] || url; const path = m[3] || '';
  const s = box ? Math.min(box.w / viewportWidth, box.h / viewportHeight) : 0;
  const dot = (c: string) => <span style={{ width: 12, height: 12, borderRadius: '50%', background: c, boxShadow: 'inset 0 0 0 0.5px rgba(0,0,0,.18)' }}></span>;
  const tool: CSSProperties = { width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-icon-secondary)', borderRadius: 'var(--radius-inner)' };
  return (
    <div style={{ height: '100%', minHeight: 0, boxSizing: 'border-box', padding, background: 'light-dark(#D9DCE4,#05070D)', display: 'flex', ...style }}>
      <div ref={ref} style={{ flex: 1, minWidth: 0, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {s > 0 ? (
          <div style={{ width: viewportWidth * s, height: viewportHeight * s, position: 'relative', flexShrink: 0 }}>
            <div role="group" aria-label={`Browser preview${title ? ': ' + title : ''}`} style={{ position: 'absolute', top: 0, left: 0, width: viewportWidth, height: viewportHeight, transform: `scale(${s})`, transformOrigin: 'top left', display: 'flex', flexDirection: 'column', borderRadius: 10, overflow: 'hidden', background: 'var(--color-background-surface)', boxShadow: '0 0 0 1px light-dark(rgba(16,20,40,.14),rgba(255,255,255,.10)), 0 24px 48px -12px rgba(16,20,40,.28), 0 4px 12px rgba(16,20,40,.08)' }}>
              <div aria-hidden="true" style={{ height: 44, flexShrink: 0, display: 'grid', gridTemplateColumns: '1fr minmax(0,560px) 1fr', alignItems: 'center', gap: 12, padding: '0 12px', background: 'light-dark(#ECEEF3,#161A26)', borderBottom: '1px solid var(--color-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, direction: 'ltr' }}>
                  <span style={{ display: 'flex', gap: 8 }}>{dot('#FF5F57')}{dot('#FEBC2E')}{dot('#28C840')}</span>
                  <span style={{ display: 'flex', gap: 2 }}><span style={tool}><Icon icon="chevronLeft" size="sm" color="inherit" /></span><span style={{ ...tool, opacity: 0.45 }}><Icon icon="chevronRight" size="sm" color="inherit" /></span><span style={tool}><Icon icon="kasturi:refresh-cw" size="sm" color="inherit" /></span></span>
                </div>
                <div style={{ height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '0 12px', borderRadius: 7, background: 'light-dark(#FFFFFF,#0D1019)', boxShadow: 'inset 0 0 0 1px var(--color-border)', fontSize: 12.5, color: 'var(--color-text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', direction: 'ltr' }}>
                  <Icon icon="kasturi:lock" size="xsm" color="inherit" />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}><span style={{ color: 'var(--color-text-primary)', fontWeight: 500 }}>{host}</span>{path}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}><span style={tool}><Icon icon="kasturi:download" size="sm" color="inherit" /></span><span style={tool}><Icon icon="moreHorizontal" size="sm" color="inherit" /></span></div>
              </div>
              <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', position: 'relative' }}>{children}</div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
