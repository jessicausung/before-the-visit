
import { commonQuestions, fictionalCases } from './data/content.js';
import {
    defaultState,
    adjustCategory,
    createDraft,
    buildExport,
    nextScreen,
    previousScreen
} from './lib/summary.js';

import { safeDownload } from './lib/dom.js';
import { shell } from './components/layout.js';

import {
    welcome,
    concern,
    details,
    questions,
    summary,
    post,
    privacy
} from './components/screens.js';

// Set up the initial application state and available screens.
let state = defaultState();
let returnTo = 'welcome';

const root = document.querySelector('#app');

const views = {
    welcome,
    concern,
    details,
    questions,
    summary,
    post,
    privacy
};

// Displays a notification to the user.
function showNotice(message) {
    state.notice = message;
    render();
}

// Changes the current screen and updates the page.
function go(screen) {
    if (screen === 'summary' && !state.summary) {
        state.summary = createDraft(state);
    }

    state.screen = screen;
    state.notice = '';

    render();
    window.scrollTo(0, 0);
}

// Updates the HTML based on the current screen and state.
function render() {
    root.innerHTML = shell(state, views[state.screen](state));
}

// Saves changes made to form fields.
function update(name, value) {
    if (name.startsWith('followup_')) {
        state.followups[name.slice(9)] = value;
    } else if (name === 'category') {
        state = adjustCategory(state, value);
        render();
        return;
    } else if (Object.hasOwn(state, name)) {
        state[name] = value;
    }

    if (name !== 'postNotes') {
        state.summary = null;
    }
}

// Creates a consistent filename for downloaded notes.
function fileName(name) {
    return `before-the-visit-${name}.txt`;
}

// Clears the current session and returns to the welcome screen.
function reset() {
    state = defaultState();
    returnTo = 'welcome';
    go('welcome');
}

// Handles actions triggered by buttons.
function action(name) {
    switch (name) {
        case 'begin':
            go('concern');
            break;

        case 'next':
            go(nextScreen(state.screen, state.mode));
            break;

        case 'back':
            go(previousScreen(state.screen, state.mode));
            break;

        case 'add-question':
            state.questions.push('');
            render();
            break;

        case 'demo': {
            const c = fictionalCases[0];

            state = defaultState();

            Object.assign(state, {
                mode: 'guided',
                category: c.category,
                concern: c.concern,
                freeNotes: c.note,
                onset: c.onset,
                frequency: c.frequency,
                impact: c.impact,
                questions: [...c.questions],
                demo: true
            });

            go('concern');
            break;
        }

        case 'copy-summary': {
            if (!navigator.clipboard?.writeText) {
                showNotice('Copy unavailable here. Try Download instead.');
                break;
            }

            navigator.clipboard.writeText(buildExport(state)).then(
                () => showNotice('Selected summary copied.'),
                () => showNotice('Copy unavailable here. Try Download instead.')
            );

            break;
        }

        case 'download-summary':
            safeDownload(fileName('summary'), buildExport(state));
            showNotice('Your selected summary was downloaded to your device.');
            break;

        case 'print-summary': {
            const text = buildExport(state);
            const frame = document.createElement('iframe');

            frame.style.display = 'none';
            document.body.append(frame);

            const doc = frame.contentDocument;
            const pre = doc.createElement('pre');

            pre.textContent = text;
            pre.style.cssText = 'white-space:pre-wrap;font:15px/1.55 system-ui;padding:24px';

            doc.body.append(pre);

            frame.contentWindow.focus();
            frame.contentWindow.print();

            setTimeout(() => {
                frame.remove();
            }, 1000);

            break;
        }

        case 'save-post':
            safeDownload(
                fileName('post-visit-notes'),
                state.postNotes || 'No follow-up notes entered.'
            );

            showNotice('Post-visit notes downloaded.');
            break;

        case 'finish':
            if (window.confirm(
                'Clear all entered information from this tab? Any downloaded files will remain on your device.'
            )) {
                reset();
            }

            break;

        case 'privacy':
            returnTo = state.screen;
            go('privacy');
            break;

        case 'return':
            go(
                returnTo === 'privacy' || returnTo === 'evaluation'
                    ? 'welcome'
                    : returnTo
            );
            break;

        default:
            break;
    }
}

// Handles button clicks throughout the application.
root.addEventListener('click', event => {
    const target = event.target.closest('button');

    if (!target) {
        return;
    }

    // Select Quick Prep or Guided Prep.
    if (target.dataset.mode) {
        state.mode = target.dataset.mode;
        render();
        return;
    }

    // Navigate between screens.
    if (target.dataset.nav) {
        if (target.dataset.nav === 'welcome') {
            const confirmed = window.confirm(
                'Start over? This will delete all your entered information.'
            );

            if (confirmed) {
                reset();
            }

            return;
        }

        go(target.dataset.nav);
        return;
    }

    // Run the action associated with a button.
    if (target.dataset.action) {
        action(target.dataset.action);
        return;
    }

    // Remove a question from the list.
    if (target.dataset.remove !== undefined) {
        state.questions.splice(Number(target.dataset.remove), 1);

        if (!state.questions.length) {
            state.questions = [''];
        }

        state.summary = null;
        render();
        return;
    }

    // Add one of the suggested questions.
    if (target.dataset.suggestion !== undefined) {
        const q = commonQuestions[Number(target.dataset.suggestion)];

        if (!state.questions.includes(q)) {
            const empty = state.questions.findIndex(x => !x.trim());

            if (empty >= 0) {
                state.questions[empty] = q;
            } else {
                state.questions.push(q);
            }

            state.summary = null;
        }

        render();
    }
});

// Saves changes as the user types into form fields.
root.addEventListener('input', event => {
    const t = event.target;

    if (t.dataset.question !== undefined) {
        state.questions[Number(t.dataset.question)] = t.value;
        state.summary = null;
        return;
    }

    if (t.dataset.summary !== undefined) {
        state.summary[t.dataset.summary] = t.value;
        return;
    }

    if (t.dataset.summaryQuestion !== undefined) {
        state.summary.questions[Number(t.dataset.summaryQuestion)] = t.value;
        return;
    }

    // Category selection is handled by the change listener below.
    if (t.name && t.name !== 'category') {
        update(t.name, t.value);
    }
});

// Handles checkboxes and category selection changes.
root.addEventListener('change', event => {
    const t = event.target;

    if (t.dataset.include !== undefined) {
        state.included[t.dataset.include] = t.checked;
        return;
    }

    if (t.name === 'category') {
        update('category', t.value);
    }
});

// Displays the welcome page when the application first loads.
render();
