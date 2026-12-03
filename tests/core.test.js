
import test from 'node:test';
import assert from 'node:assert/strict';

import {
    extractNoteDetails,
    createDraft,
    defaultState,
    buildExport,
    steps,
    adjustCategory
} from '../src/lib/summary.js';

import { categories } from '../src/data/content.js';
import { escapeHtml } from '../src/lib/dom.js';

// Checks that Quick Prep skips the detailed symptom questions.
test('short flow skips symptom prompts', () => {
    assert.deepEqual(
        steps('quick'),
        ['concern', 'questions', 'summary']
    );
});

// Checks that Guided Prep includes the detailed symptom questions.
test('guided flow includes detail prompts', () => {
    assert.deepEqual(
        steps('guided'),
        ['concern', 'details', 'questions', 'summary']
    );
});

// Checks that different categories display different follow-up prompts.
test('categories provide different prompts', () => {
    assert.notEqual(
        categories[1].prompts[0].label,
        categories[2].prompts[0].label
    );
});

// Checks that the summary does not add information the user never entered.
test('draft never invents information missing from notes', () => {
    const s = defaultState();
    s.concern = 'Concern';

    const d = createDraft(s);

    assert.equal(d.onset, '');
    assert.equal(d.frequency, '');
    assert.equal(d.impact, '');
});

// Checks that manually entered answers take priority over extracted text.
test('explicit answers take priority over extraction', () => {
    const s = defaultState();

    s.freeNotes = 'Every afternoon I find it hard to focus.';
    s.frequency = 'Usually around 3pm';

    assert.equal(
        createDraft(s).frequency,
        'Usually around 3pm'
    );
});

// Checks that extracted details come directly from the original note.
test('phrase extraction uses only original note sentences', () => {
    const note = 'For about two weeks I have had headaches. Almost every afternoon they start. It is hard to concentrate during lectures.';
    const result = extractNoteDetails(note);

    for (const value of Object.values(result)) {
        assert.ok(!value || note.includes(value));
    }
});

// Checks that unchecked information is excluded from the exported summary.
test('unchecked details are not in export', () => {
    const s = defaultState();

    s.summary = createDraft({
        ...s,
        concern: 'Test concern',
        freeNotes: 'Private detail'
    });

    s.included.notes = false;

    const out = buildExport(s);

    assert.ok(out.includes('Test concern'));
    assert.ok(!out.includes('Private detail'));
});

// Checks that changing categories removes previous follow-up answers.
test('switching categories clears irrelevant follow-up text', () => {
    let s = defaultState();

    s.followups.pattern = 'previous';
    s = adjustCategory(s, 'headache');

    assert.equal(s.followups.pattern, '');
});

// Checks that special HTML characters are escaped correctly.
test('HTML text is escaped', () => {
    assert.equal(
        escapeHtml('<script>alert("x")</script>'),
        '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;'
    );
});
