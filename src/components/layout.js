
import { e } from '../lib/dom.js';
import { steps } from '../lib/summary.js';

const names = {
    concern: 'Main concern',
    details: 'Symptom details',
    questions: 'Your questions',
    summary: 'Appointment summary',
    post: 'Post-visit notes'
};

// Creates the header, sidebar, main content area, and footer.
export function shell(state, content) {
    const route = steps(state.mode);

    const menu = state.screen === 'welcome' ? '' : `
        <aside class="sidebar">
            <div class="side-heading">YOUR PREPARATION</div>

            <nav aria-label="Preparation steps">
                ${route.map((item, index) => `
                    <button
                        type="button"
                        class="nav-step ${state.screen === item ? 'active' : ''}"
                        data-nav="${item}"
                        ${state.screen === item ? 'aria-current="step"' : ''}
                    >
                        <span class="step-index">${index + 1}</span>
                        <span>${names[item]}</span>
                    </button>
                `).join('')}

                <button
                    type="button"
                    class="nav-step ${state.screen === 'post' ? 'active' : ''}"
                    data-nav="post"
                >
                    <span class="step-index">✎</span>
                    <span>Post-visit notes</span>
                </button>
            </nav>

            <div class="side-tip">
                Your words. Your choice. Nothing is shared automatically.
            </div>
        </aside>
    `;

    return `
        <header class="topbar">
            <div class="brand" aria-label="Before the Visit home">
                <span class="brand-icon">✚</span>
                <span>Before the <strong>Visit</strong></span>
            </div>

            <div class="head-actions">
                <button class="text-button" data-action="privacy" type="button">
                    Privacy details
                </button>
                <button class="text-button" data-nav="welcome" type="button">
                    Start over
                </button>
            </div>
        </header>

        <div class="app-layout">
            ${menu}

            <main class="main-content" id="main-content">
                ${content}
            </main>
        </div>

        <footer class="site-footer">
            A preparation aid, not a diagnostic or emergency service.
            If you need urgent help, contact local emergency services
            or an appropriate professional.
        </footer>

        ${state.notice ? `
            <div class="toast" role="status">
                ${e(state.notice)}
            </div>
        ` : ''}
    `;
}

// Displays the user's progress through Quick Prep or Guided Prep.
export function progress(state) {
    const route = steps(state.mode);
    const index = route.indexOf(state.screen);

    if (index < 0) {
        return '';
    }

    const percentage = ((index + 1) / route.length) * 100;
    const modeName = state.mode === 'quick' ? 'Quick' : 'Guided';

    return `
        <div class="progress-meta">
            <span>${modeName} Prep</span>
            <span>Step ${index + 1} of ${route.length}</span>
        </div>

        <div class="progress-track">
            <div class="progress-fill" style="width:${percentage}%"></div>
        </div>
    `;
}

// Creates the Back and Continue navigation buttons.
export function buttons(back = 'Back', next = 'Continue', nextAction = 'next') {
    return `
        <div class="controls">
            <button type="button" data-action="back" class="button secondary">
                ${back}
            </button>

            <button type="button" data-action="${nextAction}" class="button primary">
                ${next}
                <span aria-hidden="true">→</span>
            </button>
        </div>
    `;
}

// Creates a text input or textarea with an optional hint.
export function field(name, label, value, { 
    placeholder = '', 
    hint = '', 
    multiline = false, 
    rows = 3 
} = {}) {
    return `
        <div class="field">
            <label for="${name}">${label}</label>

            ${hint ? `<p class="field-hint">${hint}</p>` : ''}

            ${multiline ? `
                <textarea
                    rows="${rows}"
                    id="${name}"
                    name="${name}"
                    placeholder="${e(placeholder)}">${e(value)}</textarea>
            ` : `
                <input
                    id="${name}"
                    name="${name}"
                    value="${e(value)}"
                    placeholder="${e(placeholder)}"
                    type="text"
                >
            `}
        </div>
    `;
}
