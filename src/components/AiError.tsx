import {useState, type FormEvent} from 'react';
import {ApiError, setAccessCode} from '../lib/api';

/** Says what went wrong and offers the way forward: enter the access code, or try again. */
export function AiError({error, onRetry}: {error: unknown; onRetry: () => void}) {
  const [code, setCode] = useState('');
  const [problem, setProblem] = useState('');
  const needsCode = error instanceof ApiError && error.needsCode;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (needsCode) {
      if (!code.trim()) return;
      try {
        setAccessCode(code);
      } catch (blocked) {
        return setProblem((blocked as Error).message);
      }
    }
    onRetry();
  };

  return (
    <form onSubmit={submit} role="alert" className="mt-4 rounded-md border border-accent p-4">
      <p className="leading-normal">{problem || (error instanceof ApiError ? error.message : 'Something went wrong. Try again.')}</p>
      {needsCode ? (
        <input
          type="password"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          aria-label="Access code"
          autoComplete="current-password"
          className="field mt-3"
        />
      ) : null}
      <button type="submit" className="btn-quiet mt-3">
        {needsCode ? 'Save code and continue' : 'Try again'}
      </button>
    </form>
  );
}
