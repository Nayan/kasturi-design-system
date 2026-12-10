/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Screens: the 11 templates, each a full page built from the parts on the other pages. */
import { Heading } from '@astryxdesign/core/Heading';
import { Link } from '@astryxdesign/core/Link';
import { useContext } from 'react';
import { Frame, Page, SettingsContext } from '../kit.tsx';

export function Screens() {
  const { theme, density, locale } = useContext(SettingsContext);
  const query = `theme=${theme}&density=${density}&locale=${locale}`;
  return (
    <Page title="Screens" summary="Eleven complete banking screens, built only from the parts in this system. Each is one file to copy and change. They follow the theme, density and tenant picked in the top bar.">
      {__TEMPLATES__.map((t) => {
        const [area, rest] = t.description.includes(' › ') ? t.description.split(' › ') : ['', t.description];
        const src = t.path.replace(/index\.html$/, `index.html?${query}`);
        return (
          <section className="site-block" key={t.path}>
            <Heading level={2} id={t.path.split('/')[1]}>{t.name}</Heading>
            <p className="site-note">{area ? <strong>{area}. </strong> : null}{rest.charAt(0).toUpperCase() + rest.slice(1)}. <Link href={src} target="_blank" rel="noopener">Open full size</Link></p>
            <Frame src={`${src}&frame=none`} title={t.name} width={1440} height={900} />
          </section>
        );
      })}
    </Page>
  );
}
