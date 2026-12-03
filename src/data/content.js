
// Categories and optional prompts used in Guided Prep.
export const categories = [
    {
        id: 'general',
        label: 'Something else',
        description: 'Prepare a general appointment note',
        prompts: [
            {
                id: 'change',
                label: 'How has this concern changed over time?',
                hint: 'Only include what you have noticed.'
            },
            {
                id: 'context',
                label: 'Is there anything you want your provider to understand?',
                hint: 'For example, a situation or recurring pattern.'
            }
        ]
    },
    {
        id: 'headache',
        label: 'Headaches',
        description: 'Track patterns you have noticed',
        prompts: [
            {
                id: 'pattern',
                label: 'When do you tend to notice your headaches?',
                hint: 'For example, afternoons or after studying.'
            },
            {
                id: 'change',
                label: 'Have your headaches changed over time?',
                hint: 'Use your own words.'
            }
        ]
    },
    {
        id: 'fatigue',
        label: 'Low energy or fatigue',
        description: 'Describe how it affects your day',
        prompts: [
            {
                id: 'pattern',
                label: 'When do you notice feeling tired?',
                hint: 'For example, on waking or later in the day.'
            },
            {
                id: 'change',
                label: 'Has your energy changed recently?',
                hint: 'If you are not sure, you can skip this.'
            }
        ]
    },
    {
        id: 'skin',
        label: 'Skin concern',
        description: 'Describe where and when you notice changes',
        prompts: [
            {
                id: 'pattern',
                label: 'Where have you noticed the skin concern?',
                hint: 'Only describe what you have observed.'
            },
            {
                id: 'change',
                label: 'Has its appearance or sensation changed?',
                hint: 'Your own description is enough.'
            }
        ]
    },
    {
        id: 'stomach',
        label: 'Digestive discomfort',
        description: 'Recall when discomfort happens',
        prompts: [
            {
                id: 'pattern',
                label: 'When do you tend to notice the discomfort?',
                hint: 'For example, a time of day or after a routine activity.'
            },
            {
                id: 'change',
                label: 'Have you noticed changes in the discomfort?',
                hint: 'No need to interpret the cause.'
            }
        ]
    }
];

// Finds the selected category, or returns the general category by default.
export const categoryById = (id) => {
    return categories.find(item => item.id === id) || categories[0];
};

// Optional questions students can add to their appointment notes.
export const commonQuestions = [
    'What information would help you understand my concern?',
    'Are there changes I should keep track of before a follow-up?',
    'Could you explain the next steps in plain language?',
    'What questions should I ask if I have concerns after my visit?'
];

// Fictional examples used to demonstrate and test the application.
export const fictionalCases = [
    {
        id: 'A',
        name: 'Case A: Recurring headaches',
        category: 'headache',
        note: 'For about two weeks I have had headaches almost every afternoon. I find it hard to focus in lectures. I want to ask whether I should track when it happens.',
        concern: 'Recurring headaches',
        onset: 'About two weeks ago',
        frequency: 'Almost every afternoon',
        impact: 'Hard to concentrate during lectures',
        questions: [
            'Would tracking my symptoms be useful?'
        ]
    },
    {
        id: 'B',
        name: 'Case B: Persistent fatigue',
        category: 'fatigue',
        note: 'Since the start of the month I have felt tired most mornings. It makes getting to my 9 AM class difficult. I want to know what details I should bring to my visit.',
        concern: 'Feeling unusually tired',
        onset: 'Since the start of the month',
        frequency: 'Most mornings',
        impact: 'Difficulty getting to my early class',
        questions: [
            'What information would be helpful to discuss?'
        ]
    }
];
