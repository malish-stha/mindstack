import {curate} from './curate';

export const negotiation = curate(
  {
    id: 'negotiation',
    title: 'Tactical Negotiation & Persuasion',
    subtitle: 'Getting to a better deal by listening harder',
    authorOrDomain: 'Chris Voss and high-stakes communication',
    category: 'Communication',
  },
  [
    {
      subtopic: 'Tactical empathy',
      title: 'Understanding is not agreeing',
      summary:
        'Tactical empathy means seeing the situation from the other side and saying so out loud. You do not have to approve. People who feel understood lower their guard, and people with a lowered guard share what they really need.',
      keyInsight: 'Nobody listens until they feel heard.',
      realWorldExample:
        'A client is furious about a delay. "You trusted us with a date and now you look bad to your boss" calms them faster than any excuse.',
      counterOrApplication:
        'Describe their view until they say "that\'s right". Only then share yours. If they say "you\'re right", they may just want you to stop.',
      sourceAttribution: 'Chris Voss, Never Split the Difference',
      recallQuiz: {
        question: 'Which reply shows that someone truly feels understood?',
        options: ['"You\'re right"', '"That\'s right"', '"Fine"'],
        correctIndex: 1,
        explanation: '"That\'s right" confirms your summary of their view. "You\'re right" is often a polite way to end the talk.',
      },
    },
    {
      subtopic: 'Verbal mirroring',
      title: 'Repeat three words and wait',
      summary:
        'Repeat the last few words the other person said, with a gently rising tone. Then stay quiet. It signals interest without judgment, and people nearly always explain further. You learn more without asking a pointed question.',
      keyInsight: 'A mirror invites the next sentence without steering it.',
      realWorldExample:
        '"We can\'t move on price." "Can\'t move on price?" "Well, not this quarter. The budget resets in January."',
      counterOrApplication:
        'Use it when you are surprised or stuck. It buys time to think. Keep it to a few words, because overuse starts to sound like mockery.',
      sourceAttribution: 'Chris Voss, Never Split the Difference',
      recallQuiz: {
        question: 'What must follow a verbal mirror for it to work?',
        options: ['A counter-offer', 'A follow-up question', 'Silence'],
        correctIndex: 2,
        explanation: 'The pause gives them room to elaborate. Fill it yourself and the mirror is wasted.',
      },
    },
    {
      subtopic: 'Labelling emotions',
      title: 'Name the feeling to shrink it',
      summary:
        'Saying what someone seems to feel takes some of the heat out of it. Start with "it seems", "it sounds" or "it looks like". If you are right, they relax. If you are wrong, they correct you, and you learn something.',
      keyInsight: 'A feeling that has been named stops needing to shout.',
      realWorldExample:
        '"It sounds like you are worried we will disappear after you pay." The buyer exhales: "Yes. The last company did exactly that."',
      counterOrApplication:
        'Avoid "I": "I think you\'re angry" makes it about you. Label the fear under the anger, then pause. It also works on yourself.',
      sourceAttribution: 'Chris Voss, Never Split the Difference',
      recallQuiz: {
        question: 'Which is the best label?',
        options: ['"It seems like this feels unfair"', '"I think you are angry"', '"Why are you upset?"'],
        correctIndex: 0,
        explanation: 'It is neutral and easy to correct. "I think" shifts attention to you, and "why" can sound like blame.',
      },
    },
    {
      subtopic: 'Calibrated questions',
      title: 'Let them solve your problem',
      summary:
        'Open questions that start with "how" or "what" hand the other side your constraint and ask for their help. They feel in control while working on your problem. "Why" does the opposite, because it sounds like an accusation.',
      keyInsight: '"How am I supposed to do that?" is a polite way to say no.',
      realWorldExample:
        'A landlord asks for six months upfront. "How can I do that and still pay for the move?" He offers to take three.',
      counterOrApplication:
        'Prepare three before any hard talk: "What matters most here?", "How would this work?", "What happens if we do nothing?"',
      sourceAttribution: 'Chris Voss, Never Split the Difference',
      recallQuiz: {
        question: 'Why avoid questions that begin with "why"?',
        options: ['They take too long', 'They can sound like blame', 'They are too open'],
        correctIndex: 1,
        explanation: '"Why did you do that?" makes people defend themselves. "What led to that?" asks the same thing safely.',
      },
    },
    {
      subtopic: 'Accusation audit',
      title: 'Say the worst thing first',
      summary:
        'Before a hard conversation, list every bad thing the other person might think of you. Then open with it. Spoken by you, a criticism loses its sting, and most people respond by softening it.',
      keyInsight: 'An objection you raise yourself is half answered.',
      realWorldExample:
        '"This will sound greedy, and you may feel I waited too long to say it." Most people reply, "No, no, go on."',
      counterOrApplication:
        'Do not follow it with "but". State the fear, pause, then make your request. Use it for real concerns, not as a trick to excuse bad conduct.',
      sourceAttribution: 'Chris Voss, Never Split the Difference',
      recallQuiz: {
        question: 'When should you raise their likely criticisms?',
        options: ['Only if they bring them up', 'At the end', 'At the start'],
        correctIndex: 2,
        explanation: 'Said first, they lose force. Said later, they sound like a defence.',
      },
    },
  ],
);
