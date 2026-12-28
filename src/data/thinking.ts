import {curate} from './curate';

export const thinking = curate(
  {
    id: 'thinking',
    title: 'Thinking, Fast and Slow',
    subtitle: 'The shortcuts your mind takes without telling you',
    authorOrDomain: 'Daniel Kahneman and cognitive psychology',
    category: 'Psychology & Brain',
  },
  [
    {
      subtopic: 'System 1 and System 2',
      title: 'Two minds share one head',
      summary:
        'One mode of thought is fast, automatic and always on. The other is slow, careful and tires easily. The slow one believes it is in charge, but mostly it signs off on what the fast one has already decided.',
      keyInsight: 'The answer that comes instantly is a suggestion, not a conclusion.',
      realWorldExample:
        'A bat and ball cost 110. The bat costs 100 more than the ball. "Ten" jumps to mind at once, but the ball costs 5.',
      counterOrApplication:
        'Save slow thinking for choices that are costly or hard to reverse. Put them on paper. Writing forces the careful mode to turn up.',
      sourceAttribution: 'Daniel Kahneman, Thinking, Fast and Slow',
      recallQuiz: {
        question: 'What does the slow system usually do with quick intuitions?',
        options: ['Accepts them', 'Rejects them', 'Never sees them'],
        correctIndex: 0,
        explanation: 'Checking takes effort, so the slow system tends to endorse the first answer unless something looks wrong.',
      },
    },
    {
      subtopic: 'Loss aversion',
      title: 'Losing hurts more than winning helps',
      summary:
        'Losing an amount generally feels worse than gaining the same amount feels good. So we cling to bad investments, stale jobs and old arguments. We are not protecting value. We are avoiding a feeling.',
      keyInsight: 'We take bigger risks to avoid a loss than to win a gain.',
      realWorldExample:
        'You hold a falling share because selling would "make the loss real". The loss is already real. Only the admission is missing.',
      counterOrApplication:
        'Ask: if I did not own this today, would I buy it at this price? If the answer is no, the past is making your decision.',
      sourceAttribution: 'Daniel Kahneman and Amos Tversky, prospect theory',
      recallQuiz: {
        question: 'Which question best defeats loss aversion?',
        options: ['How much have I put in?', 'Would I choose this fresh today?', 'Could it still recover?'],
        correctIndex: 1,
        explanation: 'Starting from zero removes what you already spent, which no choice can bring back.',
      },
    },
    {
      subtopic: 'Availability',
      title: 'Easy to recall feels common',
      summary:
        'We judge how likely something is by how quickly examples come to mind. Vivid, recent and frightening events come fastest. So the news shapes our sense of danger more than the actual odds do.',
      keyInsight: 'Memorable and probable are two different things.',
      realWorldExample:
        'After a plane crash in the headlines, people feel safer driving, though per kilometre the road is far more dangerous.',
      counterOrApplication:
        'When a fear feels obvious, ask how often it happens and out of how many. Look up the base rate before you act on the picture.',
      sourceAttribution: 'Daniel Kahneman, Thinking, Fast and Slow',
      recallQuiz: {
        question: 'What does the availability shortcut confuse?',
        options: ['Cause and effect', 'Cost and value', 'Ease of recall and frequency'],
        correctIndex: 2,
        explanation: 'Examples that come to mind easily feel common, whatever the true numbers are.',
      },
    },
    {
      subtopic: 'Confirmation bias',
      title: 'You are your own best lawyer',
      summary:
        'Once we hold a belief, we search for support, read unclear evidence as agreement and forget what does not fit. It feels like research. It is closer to building a case for a client: ourselves.',
      keyInsight: 'If every fact you find agrees with you, check how you are looking.',
      realWorldExample:
        'You suspect a colleague dislikes you. Now a short email is proof, and their friendly lunch invitation is "just being polite".',
      counterOrApplication:
        'Write down what would change your mind, then go and look for exactly that. If nothing could, you hold a loyalty and not a belief.',
      sourceAttribution: 'Peter Wason, research on reasoning',
      recallQuiz: {
        question: 'What is the best test of a belief you like?',
        options: ['Search for evidence against it', 'Collect more support', 'Ask people who agree'],
        correctIndex: 0,
        explanation: 'Support is easy to find for almost anything. A belief earns trust by surviving a real attempt to break it.',
      },
    },
    {
      subtopic: 'Halo effect',
      title: 'One bright trait lights the rest',
      summary:
        'If we like one thing about a person, we assume the rest is good too. Attractive people seem more honest, and confident people seem more able. The first impression quietly edits everything that follows.',
      keyInsight: 'We grade the whole person on the first answer.',
      realWorldExample:
        'A candidate opens with a great story. For the next forty minutes, the interviewers hear weak answers as modest ones.',
      counterOrApplication:
        'Judge one quality at a time and note each score before moving on. In groups, collect opinions in writing before anybody speaks.',
      sourceAttribution: 'Edward Thorndike; Daniel Kahneman',
      recallQuiz: {
        question: 'How do you weaken the halo effect in an interview?',
        options: ['Trust your first feeling', 'Score each quality separately', 'Hold a longer interview'],
        correctIndex: 1,
        explanation: 'Separate scores stop one strong trait from leaking into the others. More time alone does not.',
      },
    },
  ],
);
