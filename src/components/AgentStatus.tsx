/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import type { CSSProperties, ReactNode } from 'react';
import { Icon } from '@astryxdesign/core/Icon';
import { Link } from '@astryxdesign/core/Link';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { Spinner } from '@astryxdesign/core/Spinner';
import { formatNumber } from '../format/index.ts';
import { useTenant } from './TenantProvider.tsx';

/* What an agent is doing beside the operator: named, in the third person, on the one agent surface (a neutral tint).
 * The state is a word and a shape, never a colour. Astryx parts: Spinner, Icon, Link, ProgressBar. */

export interface AgentAction {
  label: string;
  onClick?: () => void;
  /** Why the action cannot be taken now. Shown on the disabled link. */
  disabledReason?: string;
}

export interface AgentStatusProps {
  /** The agent's name: "Collections agent". */
  agent: string;
  state?: 'idle' | 'working' | 'needs-input' | 'done' | 'paused';
  /** What it is doing, in the third person. */
  task?: ReactNode;
  progress?: { done: number; total: number; unit?: string };
  confidence?: { level: string; basis?: string };
  /** Record identifiers the agent read. */
  sources?: string[];
  /** What it changed or proposed. */
  changes?: ReactNode[];
  actions?: AgentAction[];
  pausedBy?: string;
  className?: string;
  style?: CSSProperties;
}

const LEAD = { idle: 'Idle', working: 'Working', 'needs-input': 'Needs input', done: 'Done', paused: 'Paused' };

function Mark({ state }: { state: NonNullable<AgentStatusProps['state']> }) {
  if (state === 'working') return <Spinner size="sm" shade="subtle" aria-label="" />;
  if (state === 'needs-input') return <Icon icon="warning" size="sm" color="inherit" />;
  if (state === 'done') return <Icon icon="success" size="sm" color="inherit" />;
  return <span aria-hidden="true" className="kasturi-agent-mark" data-state={state} />;
}

export function AgentStatus({ agent, state = 'idle', task, progress, confidence, sources = [], changes = [], actions = [], pausedBy, className, style }: AgentStatusProps) {
  const tenant = useTenant({});
  return (
    <div className={className ? `kasturi-agent ${className}` : 'kasturi-agent'} data-state={state} style={style}>
      <div className="kasturi-agent-head">
        <Mark state={state} />
        {/* Only who and which state is announced. The links, the task and the ticking count are not, or every tick would re-read the card. */}
        <span role="status" aria-live="polite" className="kasturi-agent-who">
          <span className="kasturi-agent-name">{agent}</span>
          <span className="kasturi-meta kasturi-agent-lead">{LEAD[state]}</span>
        </span>
        {actions.length ? (
          <span className="kasturi-agent-actions">
            {actions.map((a) => <Link key={a.label} type="inherit" weight="semibold" hasUnderline onClick={a.onClick} isDisabled={!a.onClick} tooltip={a.onClick ? undefined : a.disabledReason}>{a.label}</Link>)}
          </span>
        ) : null}
        {task ? <span className="kasturi-agent-task">{task}</span> : null}
        {progress ? <span className="kasturi-meta kasturi-num">{formatNumber(progress.done, { tenant })} of {formatNumber(progress.total, { tenant })}{progress.unit ? ' ' + progress.unit : ''}</span> : null}
      </div>
      {progress && progress.total && state === 'working' ? <ProgressBar label={`${agent} progress`} isLabelHidden value={progress.done} max={progress.total} variant="neutral" /> : null}
      {pausedBy ? <span className="kasturi-meta">Paused by {pausedBy}. Nothing posts until resumed.</span> : null}
      {changes.length ? <ul className="kasturi-agent-changes">{changes.map((c, i) => <li key={i}>{c}</li>)}</ul> : null}
      {confidence || sources.length ? (
        <span className="kasturi-meta kasturi-agent-basis">
          {confidence ? <span><span className="kasturi-agent-confidence">Confidence {confidence.level}</span>{confidence.basis ? `: ${confidence.basis}` : ''}</span> : null}
          {sources.length ? <span>Sources: {sources.map((s, i) => <span key={i}>{i ? ', ' : ''}<span className="kasturi-agent-source" data-kasturi-id="">{s}</span></span>)}</span> : null}
        </span>
      ) : null}
    </div>
  );
}
