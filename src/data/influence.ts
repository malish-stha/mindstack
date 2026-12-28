import {curate} from './curate';

export const influence = curate(
  {
    id: 'influence',
    title: 'Influence & Dark Persuasion',
    subtitle: 'How people get you to say yes, and how to notice in time',
    authorOrDomain: 'Robert Cialdini and persuasion research',
    category: 'Dark Psychology',
  },
  [
    {
      subtopic: 'Reciprocity',
      title: 'The free gift is rarely free',
      summary:
        'When someone gives us something, we feel a pull to give back, even if we never asked for it. The pull is so strong that a small favour can buy a much larger one. Skilled persuaders give first and ask second.',
      keyInsight: 'A gift you did not ask for can still leave you feeling in debt.',
      realWorldExample:
        'A shop hands you a free sample, then stands and watches you taste it. Walking away now feels rude, so you buy a box you never wanted.',
      counterOrApplication:
        'Rename it. If the gift came with a request attached, it was a sales tactic, and tactics create no debt. Say thanks and decide on the offer alone.',
      sourceAttribution: 'Robert Cialdini, Influence',
      recallQuiz: {
        question: 'What frees you from the pull of an unrequested gift?',
        options: ['Giving back something smaller', 'Seeing it as a tactic, not a favour', 'Refusing all gifts'],
        correctIndex: 1,
        explanation: 'Reciprocity applies to real favours. Once you see a sales device, the sense of debt loses its grip.',
      },
    },
    {
      subtopic: 'Scarcity',
      title: 'Hurry is a hiding place',
      summary:
        'Things look more valuable when they are about to disappear. A deadline moves your attention from "do I want this?" to "will I lose this?". The second question is easier to answer badly.',
      keyInsight: 'Scarcity tells you about supply. It tells you nothing about whether you need it.',
      realWorldExample:
        'A booking site says "only 1 room left" and "12 people looking". You stop comparing hotels and start racing strangers you cannot see.',
      counterOrApplication:
        'Treat the rush of urgency as an alarm. Step away for ten minutes and ask whether you would want it if there were a thousand left.',
      sourceAttribution: 'Robert Cialdini, Influence',
      recallQuiz: {
        question: 'Which question cuts through false scarcity best?',
        options: ['How many are left?', 'Who else wants it?', 'Would I want it if there were plenty?'],
        correctIndex: 2,
        explanation: 'It removes the fear of losing out and leaves only the value of the thing itself.',
      },
    },
    {
      subtopic: 'Authority',
      title: 'We obey the uniform, not the person',
      summary:
        'We learn early that following experts usually pays off. So we respond to the signs of expertise, such as titles, uniforms and confident jargon, often without checking what is behind them. Those signs are cheap to copy.',
      keyInsight: 'Symbols of authority are easier to fake than authority itself.',
      realWorldExample:
        'A caller says he is from your bank\'s fraud team, knows your name and sounds calm. You read him the code that empties your account.',
      counterOrApplication:
        'Ask two things: is this person truly an expert here, and what do they gain if I comply? Then call back on a number you looked up yourself.',
      sourceAttribution: 'Robert Cialdini, Influence; Stanley Milgram, Obedience to Authority',
      recallQuiz: {
        question: 'A caller claims to be from your bank. What is the safest move?',
        options: ['Ask for their staff ID', 'Hang up and call the official number', 'Answer only simple questions'],
        correctIndex: 1,
        explanation: 'An ID can be invented. Calling a number you found yourself is the step a scammer cannot control.',
      },
    },
    {
      subtopic: 'Framing & anchoring',
      title: 'The first number bends the rest',
      summary:
        'The first figure you hear becomes a reference point, and later judgments drift towards it. Framing works in a similar way: the same fact feels different as a gain or a loss. Whoever sets the starting point shapes the outcome.',
      keyInsight: 'You rarely judge a price. You judge its distance from the last one you saw.',
      realWorldExample:
        'A jacket "was 12,000, now 5,000" feels like a win. Marked simply 5,000, the same jacket might have felt expensive.',
      counterOrApplication:
        'Write down your own number before you look at theirs. For framing, flip the sentence: "90% succeed" also means one in ten fail.',
      sourceAttribution: 'Amos Tversky and Daniel Kahneman, research on judgment',
      recallQuiz: {
        question: 'When should you decide what something is worth to you?',
        options: ['Before seeing their price', 'After comparing discounts', 'Once they make a final offer'],
        correctIndex: 0,
        explanation: 'A number you set beforehand acts as your own anchor, so theirs has less room to pull you.',
      },
    },
    {
      subtopic: 'Gaslighting',
      title: 'When your memory is put on trial',
      summary:
        'Gaslighting is a repeated effort to make you doubt what you saw, heard or felt. Each denial is small. Together they teach you to trust the other person\'s version over your own. Its strength comes from isolation and repetition.',
      keyInsight: 'An honest disagreement is about the event. Gaslighting is about your sanity.',
      realWorldExample:
        'You raise a hurtful remark. The reply is "that never happened, you are too sensitive", every time, until you apologise for bringing it up.',
      counterOrApplication:
        'Keep dated notes and check your version with someone you trust. You do not need them to agree. Say "I remember it differently" and stop debating.',
      sourceAttribution: 'Robin Stern, The Gaslight Effect',
      recallQuiz: {
        question: 'What separates gaslighting from an ordinary disagreement?',
        options: ['It is louder', 'It targets your trust in your own mind', 'It involves a lie'],
        correctIndex: 1,
        explanation: 'People misremember and even lie without gaslighting. The pattern of undermining your judgment is the mark.',
      },
    },
  ],
);
