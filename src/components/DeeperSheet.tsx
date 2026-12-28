import {Send} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import type {IdeaCard} from '../../shared/types';
import {askDeeper, type Turn} from '../lib/api';
import {AiError} from './AiError';
import {Sheet} from './Sheet';

const STARTERS = ['Give me another example', 'What do critics say?', 'How do I practise this today?'];

export function DeeperSheet({card, onClose}: {card: IdeaCard; onClose: () => void}) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [asking, setAsking] = useState(''); // the question waiting for an answer
  const [error, setError] = useState<unknown>(null);
  const [draft, setDraft] = useState('');

  const ask = async (question: string) => {
    setAsking(question);
    setError(null);
    try {
      const about = [card.title, card.summary, card.keyInsight, card.realWorldExample, card.counterOrApplication, card.sourceAttribution];
      const answer = await askDeeper(about.join('\n'), turns, question);
      setTurns([...turns, {question, answer}]);
      setAsking('');
    } catch (failure) {
      setError(failure);
    }
  };

  const busy = asking !== '' && !error;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const question = draft.trim();
    if (!question || busy) return;
    setDraft('');
    void ask(question);
  };

  return (
    <Sheet title={card.title} onClose={onClose}>
      <div aria-live="polite">
        {turns.map(({question, answer}, i) => (
          <div key={i} className="mt-4">
            <p className="font-semibold">{question}</p>
            <p className="mt-1 leading-[1.6] whitespace-pre-wrap">{answer}</p>
          </div>
        ))}
        {asking ? <p className="mt-4 font-semibold">{asking}</p> : null}
        {busy ? <p className="mt-1 text-muted">Thinking…</p> : null}
      </div>
      {error ? <AiError error={error} onRetry={() => ask(asking)} /> : null}
      {turns.length === 0 && !asking ? (
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {STARTERS.map((starter) => (
            <li key={starter}>
              <button type="button" onClick={() => ask(starter)} className="min-h-12 w-full text-left">
                {starter}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <form onSubmit={submit} className="mt-4 flex gap-2">
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={1000}
          aria-label="Your question"
          placeholder="Ask about this card"
          className="field"
        />
        <button type="submit" disabled={busy} aria-label="Ask" className="btn px-3.5">
          <Send size={20} aria-hidden="true" />
        </button>
      </form>
    </Sheet>
  );
}
