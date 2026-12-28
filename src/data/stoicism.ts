import {curate} from './curate';

export const stoicism = curate(
  {
    id: 'stoicism',
    title: 'Meditations & Stoic Control',
    subtitle: 'Old advice for staying steady in a loud world',
    authorOrDomain: 'Marcus Aurelius, Seneca and Epictetus',
    category: 'Philosophy',
  },
  [
    {
      subtopic: 'Dichotomy of control',
      title: 'Sort the world into two piles',
      summary:
        'Some things are up to you: your judgments, choices and effort. The rest is not: other people, the past, the result. Much of our distress comes from working hard on the second pile while neglecting the first.',
      keyInsight: 'Aim at what you can do, and hold the outcome loosely.',
      realWorldExample:
        'You cannot make them hire you. You can prepare well, arrive early and answer honestly. That is the whole of your job that day.',
      counterOrApplication:
        'When you are anxious, draw two columns: mine and not mine. Act on one item from the first. Leave the second on the paper.',
      sourceAttribution: 'Epictetus, Enchiridion',
      recallQuiz: {
        question: 'Which of these is fully "up to you" for a Stoic?',
        options: ['Your reputation', 'Your effort', 'Your health'],
        correctIndex: 1,
        explanation: 'You can influence reputation and health, but other forces share the vote. Effort and judgment are yours.',
      },
    },
    {
      subtopic: 'Premeditatio malorum',
      title: 'Rehearse the bad day',
      summary:
        'The Stoics calmly pictured loss, delay and failure in advance. This was preparation and not gloom. A blow you have already imagined lands more softly, and what you still have looks brighter by contrast.',
      keyInsight: 'What you have pictured can hurt you, but it cannot ambush you.',
      realWorldExample:
        'Before a talk, you imagine the projector dying. So you bring printed notes. When it does die, you simply carry on.',
      counterOrApplication:
        'Take five minutes: what could go wrong, how would I cope, what can I do today? Then stop. Without a plan, it is only worry.',
      sourceAttribution: 'Seneca, Letters to Lucilius',
      recallQuiz: {
        question: 'What separates this exercise from worrying?',
        options: ['It ends with a plan', 'It lasts longer', 'It covers only small problems'],
        correctIndex: 0,
        explanation: 'Worry circles the fear. Premeditation looks at it once, prepares and moves on.',
      },
    },
    {
      subtopic: 'View from above',
      title: 'Zoom out until it fits',
      summary:
        'Marcus Aurelius would picture the earth from high above: cities as specks, armies as ants, whole lives as brief flickers. From there, an insult or a missed promotion takes its true size. Distance does not erase the problem. It scales it.',
      keyInsight: 'Most troubles are large only because we stand so close.',
      realWorldExample:
        'A rude comment online ruins your evening. A year from now, you will not remember who wrote it.',
      counterOrApplication:
        'Climb step by step: this room, this city, this century. Then return and do the next useful thing. The view is for perspective, not escape.',
      sourceAttribution: 'Marcus Aurelius, Meditations',
      recallQuiz: {
        question: 'What is the view from above meant to give you?',
        options: ['An excuse to disengage', 'A sense of superiority', 'The right scale for a problem'],
        correctIndex: 2,
        explanation: 'Marcus used it to return to his duties with a clearer head, not to avoid them.',
      },
    },
    {
      subtopic: 'Emotional detachment',
      title: 'The event and the story are separate',
      summary:
        'Something happens, then the mind adds a verdict: "this is terrible". The Stoics held that the verdict does most of the harm. Between the event and your reaction is a small gap, and practice makes it wider.',
      keyInsight: 'You feel the story you tell, not only the thing that happened.',
      realWorldExample:
        'They have not replied for a day. That is the event. "They are ignoring me" is the story, and you wrote it.',
      counterOrApplication:
        'Describe it the way a camera would, with no adjectives. Then ask what else could be true. Feel the emotion, but let it speak second.',
      sourceAttribution: 'Epictetus, Enchiridion; Marcus Aurelius, Meditations',
      recallQuiz: {
        question: 'Which statement is an event and not a story?',
        options: ['She disrespected me', 'She arrived 20 minutes late', 'She does not care'],
        correctIndex: 1,
        explanation: 'A camera could record the lateness. The disrespect is an interpretation, and it may be wrong.',
      },
    },
    {
      subtopic: 'Amor fati',
      title: 'Use whatever arrives',
      summary:
        'Amor fati means love of fate: not just putting up with what happens but working with it as raw material. Marcus compared it to a strong fire that turns whatever is thrown on it into flame. The phrase itself comes from Nietzsche.',
      keyInsight: 'The obstacle is now part of the path, so walk on it.',
      realWorldExample:
        'An injury ends your running season. The free hours become the months you finally learn to swim.',
      counterOrApplication:
        'Ask "what does this make possible?" and answer with one concrete act. Accept what is done. You can still work to change what comes next.',
      sourceAttribution: 'Marcus Aurelius, Meditations; Friedrich Nietzsche',
      recallQuiz: {
        question: 'What does amor fati ask of you?',
        options: ['To use what has happened', 'To enjoy suffering', 'To stop making plans'],
        correctIndex: 0,
        explanation: 'It is about the past and present, which are fixed. It leaves you free to shape the future.',
      },
    },
  ],
);
