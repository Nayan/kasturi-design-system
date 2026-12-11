/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Screens: the 22 templates, each a full page built from the parts on the other pages. Eleven for a desk, eleven for a phone. */
import { Heading } from '@astryxdesign/core/Heading';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { useContext } from 'react';
import { Frame, Page, SettingsContext } from '../kit.tsx';

const STEP_WORDS: Record<string, string> = { enter: '1 · Enter', review: '2 · Check', done: '3 · Done' };

export function Screens() {
  const { theme, density, locale } = useContext(SettingsContext);
  const query = `theme=${theme}&density=${density}&locale=${locale}`;
  return (
    <Page title="Screens" summary="Twenty-two complete banking screens, built only from the parts in this system: eleven for staff at a desk, then eleven on a phone, seven for a client and four for a field officer. Each is one file to copy and change. They follow the theme and tenant picked in the top bar; the desk screens follow the density too.">
      {__TEMPLATES__.map((t) => {
        const [area, rest] = t.description.includes(' › ') ? t.description.split(' › ') : ['', t.description];
        const src = t.path.replace(/index\.html$/, `index.html?${query}`);
        const isPhone = t.width < 600;
        return (
          <section className="site-block" key={t.path}>
            <Heading level={2} id={t.path.split('/')[1]}>{t.name}</Heading>
            <p className="site-note">{area ? <strong>{area}. </strong> : null}{rest.charAt(0).toUpperCase() + rest.slice(1)}. <Link href={src} target="_blank" rel="noopener">Open full size</Link></p>
            {isPhone ? (
              // A phone screen at its own size. A flow shows its three steps side by side.
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-5)' }}>
                {(t.steps.length ? t.steps : ['']).map((step) => (
                  <div key={step} style={{ flex: '1 1 240px', maxWidth: t.width, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 'var(--spacing-2)' }}>
                    {step ? <Text type="supporting" color="secondary" weight="medium">{STEP_WORDS[step] ?? step}</Text> : null}
                    <Frame src={`${src}&frame=none${step ? `&step=${step}` : ''}`} title={step ? `${t.name}, ${STEP_WORDS[step] ?? step}` : t.name} width={t.width} height={t.height} />
                  </div>
                ))}
              </div>
            ) : <Frame src={`${src}&frame=none`} title={t.name} width={t.width} height={t.height} />}
          </section>
        );
      })}
    </Page>
  );
}
