import {curate} from './curate';

export const wealth = curate(
  {
    id: 'wealth',
    title: 'Wealth, Incentives & Game Theory',
    subtitle: 'How money, motives and strategy fit together',
    authorOrDomain: 'Morgan Housel, Charlie Munger and John Nash',
    category: 'Economics',
  },
  [
    {
      subtopic: 'Compounding and tails',
      title: 'A few days do most of the work',
      summary:
        'Growth on top of growth starts out dull and ends up enormous, so time matters more than brilliance. Results are lopsided too: a handful of days, bets or ideas often produce most of the gain. You have to be there for them.',
      keyInsight: 'Good returns kept for decades beat great returns kept briefly.',
      realWorldExample:
        'Money growing 8% a year doubles in about nine years. Leave it for thirty-six and it doubles four times: sixteen for every one.',
      counterOrApplication:
        'Protect your ability to stay in the game. Keep a cash cushion so you never have to stop at the worst moment. This holds for skills as well.',
      sourceAttribution: 'Morgan Housel, The Psychology of Money',
      recallQuiz: {
        question: 'What does compounding reward most?',
        options: ['Perfect timing', 'Frequent changes', 'Uninterrupted time'],
        correctIndex: 2,
        explanation: 'The largest gains come at the end, so stopping early costs far more than it seems.',
      },
    },
    {
      subtopic: 'Asymmetric risk',
      title: 'Small downside, open upside',
      summary:
        'Being right often is not the goal. What counts is how much you gain when right and lose when wrong. Look for bets where the loss is small and capped while the gain is open. Avoid the reverse, however safe it looks.',
      keyInsight: 'Never take a risk that can remove you from the game.',
      realWorldExample:
        'Emailing someone you admire costs ten minutes and a little pride. One reply in twenty can change a career.',
      counterOrApplication:
        'Ask first, "What is the worst case, and could I live with it?" If ruin is possible, good odds do not make it a good bet.',
      sourceAttribution: 'Nassim Nicholas Taleb, Antifragile',
      recallQuiz: {
        question: 'Which bet should you avoid even at good odds?',
        options: ['One that could ruin you', 'One that usually fails cheaply', 'One with a slow payoff'],
        correctIndex: 0,
        explanation: 'Repeat a bet with a chance of ruin often enough and ruin arrives. Cheap failures can be survived.',
      },
    },
    {
      subtopic: 'Incentives',
      title: 'Show me the reward',
      summary:
        'If behaviour puzzles you, look at what gets rewarded. People follow incentives, often without noticing, and then find reasons that sound better. Change the reward and the behaviour follows. Lectures rarely manage that.',
      keyInsight: 'You get what you reward, not what you ask for.',
      realWorldExample:
        'In a well-known tale from colonial Delhi, a bounty on dead cobras led people to breed them. It may be legend, but the pattern is real.',
      counterOrApplication:
        'Before taking advice, ask how the adviser gets paid. Before setting a target, ask how a clever, lazy person would hit it.',
      sourceAttribution: 'Charlie Munger, Poor Charlie\'s Almanack',
      recallQuiz: {
        question: 'A team keeps gaming its target. What should you look at first?',
        options: ['Their character', 'What the target rewards', 'How often you remind them'],
        correctIndex: 1,
        explanation: 'When many people behave the same way, the reward is usually the cause.',
      },
    },
    {
      subtopic: 'Nash equilibrium',
      title: 'Stuck, though nobody is stupid',
      summary:
        'A Nash equilibrium is a situation where no one can do better by changing their move alone. It can still be bad for everyone. That explains price wars, arms races and crowds who stand at a concert when all could sit.',
      keyInsight: 'Sensible choices by each can add up to a poor result for all.',
      realWorldExample:
        'Two shops cut prices to win customers. Neither can raise them alone without losing out, so both earn less than before.',
      counterOrApplication:
        'Stop asking people to be better on their own. Change the game: a shared rule, a binding promise, or repeated dealings that reward trust.',
      sourceAttribution: 'John Nash, game theory',
      recallQuiz: {
        question: 'What defines a Nash equilibrium?',
        options: ['Everyone gets the best result', 'No one gains by changing alone', 'One player always wins'],
        correctIndex: 1,
        explanation: 'It describes stability, not quality. Everybody may prefer a different outcome they cannot reach alone.',
      },
    },
    {
      subtopic: 'Second-order thinking',
      title: 'And then what?',
      summary:
        'First-order thinking stops at the immediate result. Second-order thinking asks what that result will cause, and what follows after that. Many bad decisions feel good at step one, and many good ones feel bad there.',
      keyInsight: 'The first effect is easy to see, so it is usually already priced in.',
      realWorldExample:
        'A city widens a jammed road. Driving gets easier, so more people drive. A few years later the road is jammed again.',
      counterOrApplication:
        'Ask "and then what?" three times. Check your choice at ten minutes, ten months and ten years. Prefer pain now to pain that grows.',
      sourceAttribution: 'Howard Marks, The Most Important Thing',
      recallQuiz: {
        question: 'Why can a wider road end up just as jammed?',
        options: ['It is badly built', 'Drivers slow down', 'Easier driving attracts more drivers'],
        correctIndex: 2,
        explanation: 'The first effect, less traffic, changes behaviour. The second effect cancels it out.',
      },
    },
  ],
);
