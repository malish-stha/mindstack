import {Check, X} from 'lucide-react';
import {useState} from 'react';
import type {IdeaCard} from '../../shared/types';
import {markQuizPassed} from '../lib/store';
import {Sheet} from './Sheet';

export function QuizSheet({card, onClose}: {card: IdeaCard; onClose: () => void}) {
  const {question, options, correctIndex, explanation} = card.recallQuiz;
  const [picked, setPicked] = useState<number | null>(null);
  const right = picked === correctIndex;
  const answered = picked !== null;

  return (
    <Sheet title="Recall check" onClose={onClose}>
      <p className="mt-2 text-lg leading-snug">{question}</p>
      <ul className="mt-4 space-y-2">
        {options.map((option, i) => (
          <li key={option}>
            <button
              type="button"
              disabled={answered}
              onClick={() => {
                setPicked(i);
                if (i === correctIndex) markQuizPassed(card.id);
              }}
              className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-md border px-4 py-2.5 text-left ${
                i === picked ? (right ? 'border-primary font-semibold' : 'border-accent') : 'border-line'
              }`}
            >
              {option}
              {i === picked ? (
                right ? (
                  <Check size={20} role="img" aria-label="Correct" className="shrink-0 text-primary" />
                ) : (
                  <X size={20} role="img" aria-label="Not this one" className="shrink-0 text-accent" />
                )
              ) : null}
            </button>
          </li>
        ))}
      </ul>
      <div aria-live="polite">
        {answered ? (
          <p className="mt-4 leading-[1.6]">
            <strong className="font-semibold">{right ? 'That’s it. ' : 'Not quite. '}</strong>
            {right ? explanation : 'Read the card once more, or try again.'}
          </p>
        ) : null}
      </div>
      {answered ? (
        <button type="button" onClick={right ? onClose : () => setPicked(null)} className="btn mt-4 w-full">
          {right ? 'Back to the card' : 'Try again'}
        </button>
      ) : null}
    </Sheet>
  );
}
