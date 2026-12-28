import {curate} from './curate';

export const focus = curate(
  {
    id: 'focus',
    title: 'Dopamine & Rewiring Focus',
    subtitle: 'Why the scroll holds you, and how to loosen its grip',
    authorOrDomain: 'The neuroscience of attention',
    category: 'Science & Systems',
  },
  [
    {
      subtopic: 'Dopamine baseline',
      title: 'Every high has a dip behind it',
      summary:
        'Dopamine is less about pleasure than about wanting. After a sharp spike, motivation can drop below where it began, and ordinary things feel flat for a while. Stack enough spikes and flat starts to feel normal.',
      keyInsight: 'Boredom after scrolling is often the bill for the scrolling.',
      realWorldExample:
        'After an hour of short videos, a good book feels unbearably slow. The book is the same as it was yesterday.',
      counterOrApplication:
        'Do not fix the dip with another spike. Give it twenty dull minutes: walk, wash up, stare out of the window. Interest comes back.',
      sourceAttribution: 'Anna Lembke, Dopamine Nation',
      recallQuiz: {
        question: 'What is the best response to the flat feeling after a binge?',
        options: ['A different app', 'Waiting it out', 'A stronger reward'],
        correctIndex: 1,
        explanation: 'More stimulation prolongs the cycle. A quiet stretch gives your sense of reward time to settle.',
      },
    },
    {
      subtopic: 'Variable rewards',
      title: 'The maybe is the hook',
      summary:
        'Rewards that arrive unpredictably are the hardest to walk away from. Slot machines run on this, and so do feeds. Most swipes are dull. That is the design: the next one might be great, so you keep pulling the lever.',
      keyInsight: 'You are not chasing the video. You are chasing the maybe.',
      realWorldExample:
        'You pull down to refresh, see nothing new, and do it again six seconds later. Your thumb knows the odds better than you do.',
      counterOrApplication:
        'Make rewards predictable. Check messages at set times, turn off all but human notifications, and decide on an end point before you open an app.',
      sourceAttribution: 'B. F. Skinner, reinforcement schedules; Nir Eyal, Hooked',
      recallQuiz: {
        question: 'Which reward pattern is hardest to quit?',
        options: ['Unpredictable', 'Every time', 'Once a day'],
        correctIndex: 0,
        explanation: 'When any attempt might pay off, there is never a clear signal to stop.',
      },
    },
    {
      subtopic: 'Attention residue',
      title: 'Part of you is still in the last tab',
      summary:
        'When you switch tasks, some of your attention stays behind, chewing on the old one. The effect is stronger when the first task was left unfinished. A "quick check" costs far more than the seconds it takes.',
      keyInsight: 'You can switch tasks in a second. Your mind takes longer.',
      realWorldExample:
        'You glance at one worrying email before a meeting. Your body sits in the meeting while your mind drafts the reply.',
      counterOrApplication:
        'Before switching, write one line: where I stopped and what comes next. It gives the mind permission to let go. Then batch the small checks.',
      sourceAttribution: 'Sophie Leroy, research on attention residue',
      recallQuiz: {
        question: 'What reduces residue when you have to switch?',
        options: ['Switching faster', 'Doing both at once', 'Noting your next step first'],
        correctIndex: 2,
        explanation: 'A short note closes the loop, so the unfinished task stops asking for attention.',
      },
    },
    {
      subtopic: 'Flow triggers',
      title: 'Slightly too hard is just right',
      summary:
        'Flow is the state where effort feels smooth and time slips by. It tends to appear when a goal is clear, feedback is quick and the challenge sits just above your skill. Too easy brings boredom. Too hard brings worry.',
      keyInsight: 'If you are bored, raise the challenge. If you are anxious, shrink the task.',
      realWorldExample:
        '"Work on the report" goes nowhere. "Write the opening paragraph in fifteen minutes" pulls you in before you notice.',
      counterOrApplication:
        'Set one target you can see, remove your phone from the room, and allow a slow start. The first stretch usually feels clumsy.',
      sourceAttribution: 'Mihaly Csikszentmihalyi, Flow',
      recallQuiz: {
        question: 'You feel anxious and stuck on a task. What helps flow?',
        options: ['Break it into a smaller step', 'Add a tighter deadline', 'Take on a harder task'],
        correctIndex: 0,
        explanation: 'Anxiety suggests the challenge is above your skill. A smaller step restores the balance.',
      },
    },
    {
      subtopic: 'Deep focus',
      title: 'Design beats discipline',
      summary:
        'Willpower is a poor guard because it has to win every time. The room only has to be set up once. People who seem disciplined often just meet fewer temptations. Make the good habit easy to reach and the bad one annoying.',
      keyInsight: 'Twenty seconds of friction beats an hour of resolve.',
      realWorldExample:
        'With the phone charging in the kitchen, you read in bed. With it on the pillow, you do not. You are the same person both nights.',
      counterOrApplication:
        'Tonight, move one app off your home screen and put this one in its place. Your thumb will go where it always goes.',
      sourceAttribution: 'Cal Newport, Deep Work; James Clear, Atomic Habits',
      recallQuiz: {
        question: 'What usually explains strong self-control?',
        options: ['More willpower', 'Fewer temptations nearby', 'Stricter goals'],
        correctIndex: 1,
        explanation: 'Arranging your surroundings means you need willpower less often.',
      },
    },
  ],
);
