
import { categoryById } from '../data/content.js';

// Removes extra spaces from text.
const clean = value => {
    return String(value ?? '').trim().replace(/\s+/g, ' ');
};

// Splits a note into individual sentences.
const sentenceParts = text => {
    return String(text || '')
        .match(/[^.!?\n]+[.!?]?/g)
        ?.map(clean)
        .filter(Boolean) || [];
};

// Finds possible timing, frequency, and impact details from the user's notes.
export function extractNoteDetails(note) {
    const sentences = sentenceParts(note);

    const rules = {
        onset: /\b(?:since|for (?:about |around |the past |the last )?|started|began|first noticed|past (?:few|two|three)|last (?:week|month))\b/i,
        frequency: /\b(?:every|daily|weekly|often|sometimes|occasionally|mornings?|afternoons?|evenings?|nights?|times? a (?:day|week)|most days)\b/i,
        impact: /\b(?:affect|difficult|hard to|can't|cannot|unable|miss|focus|concentrat|sleep|work|class|study|lecture|routine)\b/i
    };

    const result = {};

    for (const [field, expression] of Object.entries(rules)) {
        const matches = sentences.filter(sentence => expression.test(sentence));
        result[field] = matches[0] || '';
    }

    return result;
}

// Combines the user's responses into an editable appointment summary.
export function createDraft(state) {
    const extracted = extractNoteDetails(state.freeNotes);

    const fields = {
        concern: clean(state.concern),
        notes: String(state.freeNotes || '').trim(),
        onset: clean(state.onset) || extracted.onset,
        frequency: clean(state.frequency) || extracted.frequency,
        impact: clean(state.impact) || extracted.impact,
        pattern: clean(state.followups.pattern),
        change: clean(state.followups.change),
        context: clean(state.followups.context),
        questions: (state.questions || []).map(clean).filter(Boolean)
    };

    return fields;
}

// Builds the text that will be copied, downloaded, or printed.
export function buildExport(state) {
    const d = state.summary;
    const enabled = state.included;

    const lines = [
        'BEFORE THE VISIT',
        'Personal appointment notes',
        ''
    ];

    const entries = [
        ['concern', 'Main concern'],
        ['notes', 'My original words'],
        ['onset', 'Timing / onset'],
        ['frequency', 'Frequency'],
        ['impact', 'Daily impact'],
        ['pattern', 'Patterns noticed'],
        ['change', 'Changes noticed'],
        ['context', 'Other context'],
        ['questions', 'Questions to ask']
    ];

    for (const [key, label] of entries) {
        if (!enabled[key]) {
            continue;
        }

        const val = key === 'questions'
            ? d.questions.map(q => `- ${q}`).join('\n')
            : d[key];

        if (clean(val)) {
            lines.push(`${label}:\n${val}\n`);
        }
    }

    lines.push(
        'Prepared by the student for personal reference. Not a diagnosis or medical assessment.'
    );

    return lines.join('\n');
}

// Creates the default values when the application starts or resets.
export function defaultState() {
    return {
        screen: 'welcome',
        mode: 'guided',
        category: 'general',
        concern: '',
        freeNotes: '',
        onset: '',
        frequency: '',
        impact: '',
        followups: {
            pattern: '',
            change: '',
            context: ''
        },
        questions: [''],
        included: {
            concern: true,
            notes: true,
            onset: true,
            frequency: true,
            impact: true,
            pattern: true,
            change: true,
            context: true,
            questions: true
        },
        summary: null,
        postNotes: '',
        demo: false,
        completed: [],
        notice: '',
        evaluation: null
    };
}

// Updates the selected category and clears previous follow-up responses.
export function adjustCategory(state, category) {
    return {
        ...state,
        category: categoryById(category).id,
        followups: {
            pattern: '',
            change: '',
            context: ''
        },
        summary: null
    };
}

// Returns the preparation steps for the selected mode.
export function steps(mode) {
    return mode === 'quick'
        ? ['concern', 'questions', 'summary']
        : ['concern', 'details', 'questions', 'summary'];
}

// Returns the next screen in the preparation process.
export function nextScreen(screen, mode) {
    const route = ['welcome', ...steps(mode), 'post'];

    return route[
        Math.min(route.length - 1, Math.max(0, route.indexOf(screen) + 1))
    ];
}

// Returns the previous screen in the preparation process.
export function previousScreen(screen, mode) {
    const route = ['welcome', ...steps(mode), 'post'];

    return route[
        Math.max(0, route.indexOf(screen) - 1)
    ];
}
