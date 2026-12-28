import {curate} from './curate';

export const history = curate(
  {
    id: 'history',
    title: 'Patterns of Civilizations & History',
    subtitle: 'The shapes that keep coming back',
    authorOrDomain: 'Macro history and world systems',
    category: 'History',
  },
  [
    {
      subtopic: 'Imagined orders',
      title: 'Money works because we agree',
      summary:
        'Nations, companies, laws and money exist because large numbers of people act as if they do. Shared stories let millions of strangers cooperate, which no other animal manages. They are not lies. They are agreements, and agreements can change.',
      keyInsight: 'A banknote is a story that everybody has agreed to believe.',
      realWorldExample:
        'When trust in a currency collapses, the notes look the same as last week. Only the agreement has gone.',
      counterOrApplication:
        'When something is called "just how things are", ask who agreed to it and when. Is it a law of nature, or a rule somebody wrote?',
      sourceAttribution: 'Yuval Noah Harari, Sapiens',
      recallQuiz: {
        question: 'What makes an imagined order powerful?',
        options: ['Many people act on it', 'It is written down', 'It is objectively true'],
        correctIndex: 0,
        explanation: 'Its force comes from shared behaviour. Once people stop acting on it, it fades.',
      },
    },
    {
      subtopic: 'Thucydides Trap',
      title: 'When the rising meet the ruling',
      summary:
        'Thucydides traced the Peloponnesian War to the growth of Athens and the fear this caused in Sparta. Graham Allison named the pattern: a rising power unsettles a ruling one, and small sparks turn dangerous. It is a tendency, not a fate.',
      keyInsight: 'Fear of losing a place can be more dangerous than the wish to gain one.',
      realWorldExample:
        'Before 1914, Germany\'s growing industry and navy alarmed Britain. A killing in Sarajevo then pulled in the whole continent.',
      counterOrApplication:
        'You see it in offices too. If you are rising, reassure those above you early. If you are being overtaken, ask what you truly stand to lose.',
      sourceAttribution: 'Graham Allison, Destined for War',
      recallQuiz: {
        question: 'What drives the Thucydides Trap?',
        options: ['Cultural difference', 'Fear created by a shift in power', 'Lack of trade'],
        correctIndex: 1,
        explanation: 'Britain and Germany traded heavily before 1914. The changing balance and the fear around it raised the risk.',
      },
    },
    {
      subtopic: 'Innovation cycles',
      title: 'New tools need new habits',
      summary:
        'Great inventions seldom pay off at once. First come excitement and overinvestment, then a crash, then a long, quiet spread as people rebuild their work around the tool. The gains arrive with the rebuilding.',
      keyInsight: 'The invention is an event. The change is a renovation.',
      realWorldExample:
        'Early factories swapped the steam engine for one big electric motor and gained little. Output rose once each machine had its own.',
      counterOrApplication:
        'With any new tool, ask what you would do differently if you were starting from scratch. Doing the old task slightly faster is only the first step.',
      sourceAttribution: 'Carlota Perez; Paul David, on the electric dynamo',
      recallQuiz: {
        question: 'Why did electricity take decades to lift factory output?',
        options: ['Motors were unreliable', 'Power was too costly', 'Factories had to be redesigned'],
        correctIndex: 2,
        explanation: 'The big gains came from new layouts that small motors allowed, not from replacing the engine.',
      },
    },
    {
      subtopic: 'Information networks',
      title: 'Faster news, louder rumours',
      summary:
        'Each leap in communication spreads truth and nonsense together. Printing carried science across Europe, and witch-hunting manuals as well. More information does not lead to more wisdom by itself. That takes institutions that check and correct.',
      keyInsight: 'A network spreads what travels well, which is not always what is true.',
      realWorldExample:
        'The Hammer of Witches, printed in the 1480s, went through many editions and helped to spread deadly fear.',
      counterOrApplication:
        'Judge a source by how it handles its own mistakes. If it never publishes a correction, treat its confidence as a warning.',
      sourceAttribution: 'Yuval Noah Harari, Nexus',
      recallQuiz: {
        question: 'What is a good sign that a source can be trusted?',
        options: ['It corrects itself openly', 'It is widely shared', 'It is always certain'],
        correctIndex: 0,
        explanation: 'Everyone makes errors. A visible way of fixing them separates knowledge from rumour.',
      },
    },
    {
      subtopic: 'Rise and fall',
      title: 'Success plants its own trouble',
      summary:
        'Ibn Khaldun saw dynasties rise on tight group loyalty, then grow comfortable, divided and expensive to run until a hungrier group replaced them. Decline seldom has a single cause. It builds quietly while things still look grand.',
      keyInsight: 'The habits that win a position are rarely the habits that comfort allows.',
      realWorldExample:
        'Rome did not fall in a day. Civil wars, money troubles and pressure at the borders wore down the West over generations.',
      counterOrApplication:
        'In a good year, ask what made it possible and whether you are still doing it. Fix small cracks while you can afford to.',
      sourceAttribution: 'Ibn Khaldun, Muqaddimah',
      recallQuiz: {
        question: 'What did Ibn Khaldun see as the source of a dynasty\'s rise?',
        options: ['Great wealth', 'Strong group solidarity', 'Superior weapons'],
        correctIndex: 1,
        explanation: 'He called it asabiyyah. Luxury and division wear it away, and that opens the door to the next group.',
      },
    },
  ],
);
