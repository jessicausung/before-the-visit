
import { categories, categoryById, commonQuestions } from '../data/content.js';
import { e } from '../lib/dom.js';
import { createDraft } from '../lib/summary.js';
import { progress, buttons, field } from './layout.js';

// Displays the welcome page and lets users select their preparation mode.
export function welcome(state) {
    return `
        <section class="welcome">
            <div class="eyebrow">PREPARE WITH CONFIDENCE</div>

            <h1>Feel ready for<br><span>your appointment.</span></h1>

            <p class="lead">
                Keep track of your concerns and questions in your own words.
                No account, no diagnosis, no automatic sharing.
            </p>

            <div class="mode-grid">
                <button
                    type="button"
                    class="mode-card ${state.mode === 'quick' ? 'chosen' : ''}"
                    data-mode="quick"
                >
                    <span class="mode-symbol">⚡</span>
                    <strong>Quick Prep</strong>
                    <small>About 2–3 minutes</small>
                    <span>Write your concern and choose questions to remember.</span>
                    <span class="choice-indicator">
                        ${state.mode === 'quick' ? '●' : '○'} Select
                    </span>
                </button>

                <button
                    type="button"
                    class="mode-card ${state.mode === 'guided' ? 'chosen' : ''}"
                    data-mode="guided"
                >
                    <span class="mode-symbol">☷</span>
                    <strong>Guided Prep</strong>
                    <small>About 5–7 minutes</small>
                    <span>Optional prompts for timing, frequency, impact, and patterns.</span>
                    <span class="choice-indicator">
                        ${state.mode === 'guided' ? '●' : '○'} Select
                    </span>
                </button>
            </div>

            <div class="welcome-actions">
                <button type="button" class="button primary" data-action="begin">
                    Get started →
                </button>

                <button type="button" class="button subtle" data-action="demo">
                    Load a fictional example
                </button>
            </div>

            <p class="safety-note">
                🔒 Your entries stay in this browser tab while it is open.
                They are not automatically uploaded, saved, or sent.
                Use a fictional example for class testing.
            </p>
        </section>
    `;
}

// Allows students to describe their main health concern.
export function concern(state) {
    return `
        <section class="content-card">
            ${progress(state)}

            <div class="eyebrow">START HERE</div>
            <h1>What would you like to discuss?</h1>

            <p class="muted">
                Start with whatever is on your mind.
                You do not need medical terminology.
            </p>

            <div class="section-line"></div>

            <div class="field">
                <label for="category">Which description feels closest?</label>

                <select id="category" name="category">
                    ${categories.map(c => `
                        <option
                            value="${c.id}"
                            ${state.category === c.id ? 'selected' : ''}
                        >
                            ${e(c.label)}
                        </option>
                    `).join('')}
                </select>

                <p class="field-hint">
                    This only changes the optional prompts you see.
                    It does not assess symptoms.
                </p>
            </div>

            ${field('concern', 'Main concern', state.concern, {
                placeholder: 'e.g., Recurring headaches'
            })}

            ${field('freeNotes', 'Write freely (optional)', state.freeNotes, {
                placeholder: 'e.g., For about two weeks I have had headaches most afternoons. They make it hard to focus in class.',
                hint: 'Write as you would in a notes app. Later, you can review phrases taken directly from your text.',
                multiline: true,
                rows: 5
            })}

            <div class="insight-box">
                Your notes are preserved in your own words.
                Any proposed summary details are shown for you to verify.
            </div>

            ${buttons()}
        </section>
    `;
}

// Displays optional questions about symptom timing, frequency, and impact.
export function details(state) {
    const c = categoryById(state.category);

    return `
        <section class="content-card">
            ${progress(state)}

            <div class="eyebrow">OPTIONAL DETAILS</div>
            <h1>Tell us a little more.</h1>

            <p class="muted">
                Answer only what you know.
                These prompts are for memory and communication—not medical advice.
            </p>

            <div class="section-line"></div>

            <div class="form-grid">
                ${field('onset', 'When did you first notice it?', state.onset, {
                    placeholder: 'e.g., About two weeks ago'
                })}

                ${field('frequency', 'How often have you noticed it?', state.frequency, {
                    placeholder: 'e.g., Most afternoons'
                })}
            </div>

            ${field('impact', 'How does it affect your day?', state.impact, {
                placeholder: 'e.g., Difficult to focus during lectures'
            })}

            <div class="adaptive">
                <div class="adaptive-label">
                    Prompts for: ${e(c.label)}
                    <span class="small-pill">Changes with selection</span>
                </div>

                ${c.prompts.map(p => field(
                    `followup_${p.id}`,
                    p.label,
                    state.followups[p.id] || '',
                    { placeholder: p.hint }
                )).join('')}
            </div>

            <p class="field-hint">
                The prompts change when you select a different concern
                on the previous screen. You can leave any response blank.
            </p>

            ${buttons()}
        </section>
    `;
}

// Lets students add, remove, and organize questions for their appointment.
export function questions(state) {
    return `
        <section class="content-card">
            ${progress(state)}

            <div class="eyebrow">WHAT TO REMEMBER</div>
            <h1>Your questions for the visit.</h1>

            <p class="muted">
                Keep important questions together so they are easy to reference.
            </p>

            <div class="question-list">
                ${state.questions.map((q, i) => `
                    <div class="question-item">
                        <label for="q${i}">Question ${i + 1}</label>

                        <div class="inline-input">
                            <input
                                id="q${i}"
                                data-question="${i}"
                                value="${e(q)}"
                                placeholder="What would you like to ask?"
                            >

                            <button
                                class="icon-button"
                                aria-label="Remove question ${i + 1}"
                                title="Remove question"
                                data-remove="${i}"
                                type="button"
                            >
                                ×
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>

            <button
                type="button"
                class="button secondary"
                data-action="add-question"
            >
                ＋ Add another question
            </button>

            <div class="suggestions">
                <strong>Optional question starters</strong>

                <p class="field-hint">
                    These are communication prompts, not recommendations.
                </p>

                <div class="suggestion-grid">
                    ${commonQuestions.map((q, i) => `
                        <button
                            type="button"
                            class="suggestion"
                            data-suggestion="${i}"
                        >
                            ＋ ${e(q)}
                        </button>
                    `).join('')}
                </div>
            </div>

            ${buttons('Back', 'Review summary')}
        </section>
    `;
}

// Labels used when displaying and exporting the appointment summary.
const summaryFields = [
    ['concern', 'Main concern'],
    ['notes', 'My original notes'],
    ['onset', 'When it began'],
    ['frequency', 'Frequency'],
    ['impact', 'Effect on daily life'],
    ['pattern', 'Patterns noticed'],
    ['change', 'Changes noticed'],
    ['context', 'Other context']
];

// Displays an editable summary and lets users choose what to include.
export function summary(state) {
    const d = state.summary || createDraft(state);

    return `
        <section class="content-card wide-card">
            ${progress(state)}

            <div class="eyebrow">YOUR WORDS, YOUR CONTROL</div>
            <h1>Your appointment summary.</h1>

            <p class="muted">
                Every item below is editable.
                Uncheck anything you do not want included when saving,
                copying, or printing.
            </p>

            <div class="privacy-banner">
                ✓ No automatic sharing &nbsp;
                ✓ No account &nbsp;
                ✓ No diagnosis &nbsp;
                ✓ Save only when you choose
            </div>

            <div class="summary-grid">
                ${summaryFields.map(([key, label]) => `
                    <div class="summary-field">
                        <div class="summary-heading">
                            <label for="summary_${key}">${label}</label>

                            <label class="toggle">
                                <input
                                    type="checkbox"
                                    data-include="${key}"
                                    ${state.included[key] ? 'checked' : ''}
                                >
                                <span>Include</span>
                            </label>
                        </div>

                        <textarea
                            rows="${key === 'notes' ? 4 : 2}"
                            id="summary_${key}"
                            data-summary="${key}"
                            placeholder="Not specified">${e(d[key])}</textarea>

                        ${['onset', 'frequency', 'impact'].includes(key) &&
                          !state[key] && d[key]
                            ? '<small class="source-note">Suggested from your original note; please verify.</small>'
                            : ''}
                    </div>
                `).join('')}

                <div class="summary-field full">
                    <div class="summary-heading">
                        <label>Questions to ask</label>

                        <label class="toggle">
                            <input
                                type="checkbox"
                                data-include="questions"
                                ${state.included.questions ? 'checked' : ''}
                            >
                            <span>Include</span>
                        </label>
                    </div>

                    ${d.questions.map((q, i) => `
                        <div class="question-summary">
                            <label class="sr-only" for="summaryQ${i}">
                                Question ${i + 1}
                            </label>

                            <input
                                id="summaryQ${i}"
                                data-summary-question="${i}"
                                value="${e(q)}"
                            >
                        </div>
                    `).join('')}

                    ${d.questions.length === 0
                        ? '<p class="muted">No questions added yet.</p>'
                        : ''}
                </div>
            </div>

            <div class="export-actions">
                <button
                    type="button"
                    class="button secondary"
                    data-action="copy-summary"
                >
                    Copy selected
                </button>

                <button
                    type="button"
                    class="button secondary"
                    data-action="download-summary"
                >
                    Download .txt
                </button>

                <button
                    type="button"
                    class="button secondary"
                    data-action="print-summary"
                >
                    Print
                </button>
            </div>

            ${buttons('Back', 'Post-visit notes')}
        </section>
    `;
}

// Provides an optional space to record notes after the appointment.
export function post(state) {
    return `
        <section class="content-card">
            <div class="eyebrow">OPTIONAL AFTER YOUR VISIT</div>
            <h1>Keep track of next steps.</h1>

            <p class="muted">
                You can record instructions or questions afterward,
                in your own words. This page is optional.
            </p>

            ${field('postNotes', 'Follow-up notes', state.postNotes, {
                placeholder: 'e.g., I want to remember the follow-up date and questions I still have.',
                multiline: true,
                rows: 8
            })}

            <div class="privacy-banner">
                These notes remain in the current tab unless you choose to download them.
            </div>

            <div class="export-actions">
                <button
                    type="button"
                    class="button secondary"
                    data-action="save-post"
                >
                    Download notes
                </button>

                <button
                    type="button"
                    class="button secondary"
                    data-action="back"
                >
                    Back to summary
                </button>

                <button
                    type="button"
                    class="button primary"
                    data-action="finish"
                >
                    Finish &amp; clear session
                </button>
            </div>
        </section>
    `;
}

// Explains how information is handled and the limits of the application.
export function privacy() {
    return `
        <section class="content-card">
            <div class="eyebrow">PRIVACY AND LIMITATIONS</div>
            <h1>You're in control of your notes.</h1>

            <div class="policy">
                <h2>What happens to your text?</h2>

                <p>
                    Form entries stay in the memory of the current browser tab.
                    This prototype does not use accounts, a backend database,
                    analytics, or third-party scripts.
                    We do not automatically transmit form answers to a server.
                </p>

                <h2>What happens when you save?</h2>

                <p>
                    The download and print buttons create files or printed copies
                    on your own device. You control what you include.
                    Downloaded files can remain on your device after you close the tab.
                </p>

                <h2>What isn't guaranteed?</h2>

                <p>
                    Information on a shared computer can still be exposed to other
                    people, browser extensions, or device software.
                    Hosting this page on GitHub Pages means the hosting provider
                    receives ordinary website request information, but not your
                    form entries from this application.
                    Do not use this educational prototype for real health records.
                </p>

                <h2>Medical boundaries</h2>

                <p>
                    This application does not diagnose, rank urgency, triage,
                    or provide treatment recommendations.
                    It is not connected to Boston College Health Services
                    or University Counseling Services.
                </p>
            </div>

            <button
                class="button primary"
                data-action="return"
                type="button"
            >
                Return to preparation
            </button>
        </section>
    `;
}
