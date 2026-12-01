/**
 * ui/Roadmap.js — renders the full Roadmap screen.
 *
 * Three tabs:
 *   DSA Progress  — interactive phase/topic tracker
 *   Timeline      — 2-year combined roadmap table
 *   Weekly        — daily study schedule
 */

import * as State from '../state.js';
import {
  PHASES, TIMELINE, MILESTONES, WEEKLY_SCHEDULE,
  TOTAL_PROBLEMS, totalMastered, phaseMastered,
} from '../logic/roadmap.js';

// Which tab is active
let _tab = 'dsa';
// Which phase cards are expanded
const _expanded = new Set(['phase0', 'phase1']);

// ─── Mount ───────────────────────────────────────────────────────────────────

export function mountRoadmap(container) {
  container.innerHTML = '';
  container.appendChild(_buildView());
  _attachHandlers(container);
}

// ─── Build ───────────────────────────────────────────────────────────────────

function _buildView() {
  const { roadmapProgress: prog } = State.getState();
  const mastered = totalMastered(prog);
  const pct = Math.round((mastered / TOTAL_PROBLEMS) * 100);

  const wrap = document.createElement('div');
  wrap.className = 'roadmap-wrap';
  wrap.innerHTML = `
    <!-- Header -->
    <div class="rm-header">
      <div class="rm-title-row">
        <h2 class="rm-title">Two-Year Roadmap</h2>
        <span class="rm-total">${mastered} / ${TOTAL_PROBLEMS} mastered</span>
      </div>
      <div class="rm-progress-bar-bg">
        <div class="rm-progress-bar-fill" style="width:${pct}%"></div>
      </div>
      <p class="rm-progress-label">${pct}% of 147 DSA problems at Level 3</p>
    </div>

    <!-- Tabs -->
    <div class="rm-tabs" role="tablist">
      <button class="rm-tab ${_tab === 'dsa'      ? 'active' : ''}" data-tab="dsa"      role="tab">DSA Progress</button>
      <button class="rm-tab ${_tab === 'timeline' ? 'active' : ''}" data-tab="timeline" role="tab">Timeline</button>
      <button class="rm-tab ${_tab === 'weekly'   ? 'active' : ''}" data-tab="weekly"   role="tab">Weekly</button>
    </div>

    <!-- Tab panels -->
    <div class="rm-panel" id="rm-panel">
      ${_tab === 'dsa'      ? _buildDSAPanel(prog) : ''}
      ${_tab === 'timeline' ? _buildTimelinePanel() : ''}
      ${_tab === 'weekly'   ? _buildWeeklyPanel() : ''}
    </div>`;
  return wrap;
}

// ─── DSA Panel ────────────────────────────────────────────────────────────────

function _buildDSAPanel(prog) {
  return `
    <div class="rm-dsa-panel">
      ${_buildMasteryKey()}
      ${PHASES.map(phase => _buildPhaseCard(phase, prog)).join('')}
      ${_buildMilestonesCard()}
    </div>`;
}

function _buildMasteryKey() {
  return `
    <div class="rm-mastery-key">
      <span class="mk-item"><span class="mk-dot ml-none"></span>Not started</span>
      <span class="mk-item"><span class="mk-dot ml-1"></span>L1 Understood</span>
      <span class="mk-item"><span class="mk-dot ml-2"></span>L2 Independent</span>
      <span class="mk-item"><span class="mk-dot ml-3"></span>L3 Mastered</span>
    </div>`;
}

function _buildPhaseCard(phase, prog) {
  const open    = _expanded.has(phase.id);
  const mastered = phaseMastered(prog, phase.id);
  const total    = phase.problems ?? null;
  const pct      = total ? Math.round((mastered / total) * 100) : null;

  return `
    <div class="rm-phase-card ${open ? 'open' : ''}" data-phase="${phase.id}">
      <button class="rm-phase-header" data-action="toggle-phase" data-phase="${phase.id}"
              aria-expanded="${open}">
        <span class="rm-phase-dot" style="background:${phase.color}"></span>
        <div class="rm-phase-info">
          <span class="rm-phase-label">${phase.label}</span>
          <span class="rm-phase-weeks">${phase.weeks}</span>
        </div>
        ${total !== null ? `
        <div class="rm-phase-count">
          <span class="rm-phase-num">${mastered}/${total}</span>
          ${pct !== null ? `
          <div class="rm-mini-bar-bg">
            <div class="rm-mini-bar-fill" style="width:${pct}%; background:${phase.color}"></div>
          </div>` : ''}
        </div>` : '<span class="rm-phase-num rm-phase-num--check">✓</span>'}
        <span class="rm-chevron">${open ? '▲' : '▼'}</span>
      </button>

      ${open ? `
      <div class="rm-phase-body">
        <p class="rm-milestone-text">🎯 ${phase.milestone}</p>
        <div class="rm-topics">
          ${phase.topics.map(t => _buildTopicRow(phase, t, prog)).join('')}
        </div>
      </div>` : ''}
    </div>`;
}

function _buildTopicRow(phase, topic, prog) {
  const entry   = prog?.[phase.id]?.[topic.id] ?? { mastered: 0, level: 0 };
  const total   = topic.total;
  const mastered = entry.mastered;
  const level   = entry.level ?? 0;
  const pct     = total ? Math.round((mastered / total) * 100) : null;

  if (total === null) {
    // Phase 0 topics — just a level toggle, no problem count
    return `
      <div class="rm-topic-row rm-topic-row--check">
        <span class="rm-topic-label">${topic.label}</span>
        <div class="rm-level-btns" data-phase="${phase.id}" data-topic="${topic.id}">
          ${[1,2,3].map(l => `
            <button class="rm-level-btn ${level >= l ? `active ml-${l}` : ''}"
                    data-action="set-level"
                    data-phase="${phase.id}"
                    data-topic="${topic.id}"
                    data-level="${l}"
                    aria-label="Set Level ${l}">L${l}</button>`).join('')}
        </div>
      </div>`;
  }

  return `
    <div class="rm-topic-row">
      <div class="rm-topic-left">
        <span class="rm-topic-label">${topic.label}</span>
        ${pct !== null ? `
        <div class="rm-topic-bar-bg">
          <div class="rm-topic-bar-fill" style="width:${pct}%; background:${phase.color}"></div>
        </div>` : ''}
      </div>
      <div class="rm-topic-right">
        <button class="rm-adj-btn" data-action="adj-mastered"
                data-phase="${phase.id}" data-topic="${topic.id}" data-delta="-1"
                aria-label="Decrease mastered" ${mastered <= 0 ? 'disabled' : ''}>−</button>
        <span class="rm-topic-count">${mastered}<span class="rm-topic-total">/${total}</span></span>
        <button class="rm-adj-btn" data-action="adj-mastered"
                data-phase="${phase.id}" data-topic="${topic.id}" data-delta="1"
                aria-label="Increase mastered" ${mastered >= total ? 'disabled' : ''}>+</button>
      </div>
    </div>`;
}

function _buildMilestonesCard() {
  const now = new Date();
  // Rough current month in the roadmap (assume start = now for display)
  return `
    <div class="rm-milestones-card">
      <h3 class="rm-section-title">Milestones</h3>
      <ul class="rm-milestones-list">
        ${MILESTONES.map(m => `
          <li class="rm-milestone-item">
            <span class="rm-milestone-month">Month ${m.month}</span>
            <span class="rm-milestone-desc">${m.text}</span>
          </li>`).join('')}
      </ul>
    </div>`;
}

// ─── Timeline Panel ──────────────────────────────────────────────────────────

function _buildTimelinePanel() {
  return `
    <div class="rm-timeline-panel">
      <h3 class="rm-section-title">Two-Year Combined Plan</h3>
      <div class="rm-table-wrap">
        <table class="rm-table">
          <thead>
            <tr>
              <th>Months</th>
              <th>Python + DSA</th>
              <th>Cybersecurity</th>
              <th>AI & Research</th>
            </tr>
          </thead>
          <tbody>
            ${TIMELINE.map(row => `
              <tr>
                <td class="rm-td-months">${row.months}</td>
                <td>${row.dsa}</td>
                <td>${row.cyber}</td>
                <td>${row.ai}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
      <div class="rm-time-alloc">
        <h3 class="rm-section-title" style="margin-top:20px">Weekly time allocation</h3>
        <div class="rm-alloc-grid">
          ${[
            ['University coursework & CGPA', '7–8 h'],
            ['Python + DSA',                 '7.5–8 h'],
            ['Linux, networking, security',  '5–6 h'],
            ['AI / ML (from month 7)',       '2 h'],
            ['Research & paper reading',     '2 h'],
            ['Government exam prep',         '1 h'],
          ].map(([label, hrs]) => `
            <div class="rm-alloc-row">
              <span>${label}</span>
              <span class="rm-alloc-hrs">${hrs}</span>
            </div>`).join('')}
          <div class="rm-alloc-row rm-alloc-total">
            <span>Total</span>
            <span class="rm-alloc-hrs">24.5–27 h</span>
          </div>
        </div>
      </div>
    </div>`;
}

// ─── Weekly Panel ─────────────────────────────────────────────────────────────

function _buildWeeklyPanel() {
  return `
    <div class="rm-weekly-panel">
      <h3 class="rm-section-title">Daily Study Schedule (7.5 h/week)</h3>
      <div class="rm-weekly-grid">
        ${WEEKLY_SCHEDULE.map((row, i) => `
          <div class="rm-day-card" style="animation-delay:${i * 60}ms">
            <span class="rm-day-label">${row.day}</span>
            <span class="rm-day-activity">${row.activity}</span>
            <span class="rm-day-time">${row.time}</span>
          </div>`).join('')}
      </div>

      <div class="rm-method-card">
        <h3 class="rm-section-title">Five-Step Problem Method</h3>
        <ol class="rm-steps">
          <li><strong>Understand</strong> — read carefully, identify input/output/constraints, try examples by hand</li>
          <li><strong>Brute force</strong> — solve without optimizing; understand why it works</li>
          <li><strong>Find the pattern</strong> — hash map? two pointers? sliding window? recursion?</li>
          <li><strong>Implement in Python</strong> — blank editor, test edge cases, state complexity</li>
          <li><strong>Revisit</strong> — close your code, reproduce after a gap, attempt a variation</li>
        </ol>
        <div class="rm-time-limits">
          <div class="rm-tl-row"><span class="rm-diff easy">Easy</span><span>20–30 min first attempt</span></div>
          <div class="rm-tl-row"><span class="rm-diff medium">Medium</span><span>35–45 min first attempt</span></div>
          <div class="rm-tl-row"><span class="rm-diff hard">Hard</span><span>60–75 min first attempt</span></div>
        </div>
      </div>

      <div class="rm-mastery-card">
        <h3 class="rm-section-title">Mastery Levels</h3>
        <div class="rm-mastery-rows">
          <div class="rm-mastery-row"><span class="mk-dot ml-1"></span><div><strong>L1 Understood</strong><p>You understand the approach and can implement it after studying the explanation.</p></div></div>
          <div class="rm-mastery-row"><span class="mk-dot ml-2"></span><div><strong>L2 Independent</strong><p>You can solve it again from a blank editor without notes.</p></div></div>
          <div class="rm-mastery-row"><span class="mk-dot ml-3"></span><div><strong>L3 Mastered ✓</strong><p>You solve it independently, explain its complexity, and handle a variation. Only this counts.</p></div></div>
        </div>
      </div>
    </div>`;
}

// ─── Handlers ─────────────────────────────────────────────────────────────────

function _attachHandlers(container) {
  container.addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const { action, phase, topic, delta, level, tab } = btn.dataset;

    if (action === 'toggle-phase') {
      if (_expanded.has(phase)) _expanded.delete(phase);
      else _expanded.add(phase);
      mountRoadmap(container);

    } else if (action === 'adj-mastered') {
      State.adjustRoadmapMastered(phase, topic, Number(delta));
      mountRoadmap(container);

    } else if (action === 'set-level') {
      State.setRoadmapLevel(phase, topic, Number(level));
      mountRoadmap(container);
    }
  });

  container.addEventListener('click', e => {
    const btn = e.target.closest('[data-tab]');
    if (!btn) return;
    _tab = btn.dataset.tab;
    mountRoadmap(container);
  });
}
