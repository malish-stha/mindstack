import {curate} from './curate';

export const power = curate(
  {
    id: 'power',
    title: 'Power, Strategy & Human Nature',
    subtitle: 'What people do when something is at stake',
    authorOrDomain: 'Niccolò Machiavelli and power dynamics',
    category: 'Strategy & Power',
  },
  [
    {
      subtopic: 'Strategic silence',
      title: 'Say less than you know',
      summary:
        'Every extra sentence hands over information: what you want, what you fear, how sure you are. Silence gives nothing away and makes others uneasy enough to fill it. The person who talks least often learns most.',
      keyInsight: 'People reveal their position while trying to end a silence.',
      realWorldExample:
        'You state your salary figure and keep quiet. After five long seconds the manager says, "We could probably stretch to that."',
      counterOrApplication:
        'Make your point once, then stop. When someone goes quiet on you, notice the urge to bargain against yourself and let it pass.',
      sourceAttribution: 'Robert Greene, The 48 Laws of Power',
      recallQuiz: {
        question: 'Why does silence work after you state your number?',
        options: ['It looks aggressive', 'It ends the meeting faster', 'It moves the pressure to respond onto them'],
        correctIndex: 2,
        explanation: 'If you keep talking you tend to soften your own offer. Quiet leaves the next move to them.',
      },
    },
    {
      subtopic: 'Asymmetric leverage',
      title: 'Power is who can walk away',
      summary:
        'In any relationship, the side that needs it less sets the terms. Size and status matter less than options. That is why a small supplier of one vital part can dictate to a giant.',
      keyInsight: 'Your leverage is the quality of your next best option.',
      realWorldExample:
        'Two people ask for a raise. One has a rival offer in hand and the other has rent due on Friday. The same words land very differently.',
      counterOrApplication:
        'Build alternatives before you need them: savings, skills, a second client. Then find out what the other side would lose if you left.',
      sourceAttribution: 'Fisher and Ury, Getting to Yes; Richard Emerson, power-dependence theory',
      recallQuiz: {
        question: 'What raises your leverage the most?',
        options: ['A better alternative', 'A louder argument', 'A longer relationship'],
        correctIndex: 0,
        explanation: 'When you can afford to walk away, the other side has to make staying worthwhile.',
      },
    },
    {
      subtopic: 'Hidden motives',
      title: 'Watch the feet, not the mouth',
      summary:
        'People explain themselves with noble reasons, and often believe them. Their choices tell a plainer story, especially choices that cost them something. Machiavelli\'s advice was to study what people do, not what they ought to do.',
      keyInsight: 'A stated value that never costs anything is decoration.',
      realWorldExample:
        'A manager says "my door is always open", yet everyone who walked through it with bad news was moved off the project.',
      counterOrApplication:
        'Ask who benefits, and what this person did last time. Look for the pattern over months. One odd day proves nothing, so stay fair.',
      sourceAttribution: 'Niccolò Machiavelli, The Prince',
      recallQuiz: {
        question: 'Which is the strongest clue to what someone values?',
        options: ['What they say under pressure', 'What they repeatedly pay a cost for', 'What others say about them'],
        correctIndex: 1,
        explanation: 'Words are cheap in every mood. Repeated costly choices are hard to fake.',
      },
    },
    {
      subtopic: 'Reputation',
      title: 'Your name arrives before you do',
      summary:
        'Most people will judge you on what they heard, not on what they saw. A solid reputation wins arguments before they start and buys patience when you slip. It builds slowly and breaks quickly.',
      keyInsight: 'Reputation is work you did earlier, still working for you.',
      realWorldExample:
        'Two people miss the same deadline. The reliable one hears "is everything all right?". The careless one hears "again?".',
      counterOrApplication:
        'Choose one trait to be known for and protect it in small moments. If a false story spreads, answer early, briefly and with facts.',
      sourceAttribution: 'Robert Greene, The 48 Laws of Power',
      recallQuiz: {
        question: 'What is the best way to build a reputation?',
        options: ['Be known for one trait, consistently', 'Correct every critic', 'Announce your strengths'],
        correctIndex: 0,
        explanation: 'People remember simple, repeated evidence. Consistency in one trait is easier to notice and retell.',
      },
    },
    {
      subtopic: 'Mirroring ambition',
      title: 'Speak to what they want',
      summary:
        'Asking for mercy or gratitude puts the burden on someone\'s kindness, which runs out. Showing how your plan serves their aim puts their own ambition to work for you. Interest is steadier than goodwill.',
      keyInsight: 'The easiest person to persuade is the one already walking your way.',
      realWorldExample:
        '"I have worked so hard here" gets a nod. "This would free you to run the new branch" gets a meeting.',
      counterOrApplication:
        'Before you ask, finish this sentence: "This helps them because…". When someone flatters your ambition, check what they gain from it.',
      sourceAttribution: 'Robert Greene, The 48 Laws of Power; Dale Carnegie',
      recallQuiz: {
        question: 'Which request is most likely to succeed?',
        options: ['One that recalls past favours', 'One that explains your need', 'One that advances their goal'],
        correctIndex: 2,
        explanation: 'Self-interest does not need reminding. Gratitude and sympathy both fade.',
      },
    },
  ],
);
