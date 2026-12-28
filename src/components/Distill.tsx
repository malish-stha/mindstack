import {useRef, useState, type FormEvent} from 'react';
import {CATEGORIES, type Category} from '../../shared/types';
import {ApiError, distillScan, distillText} from '../lib/api';
import {clearJob, runJob, useJobs} from '../lib/jobs';
import {MAX_SCAN_PAGES, MAX_TEXT, fitText, isScanned, openPdf, range, readPages, renderPages, type Pdf} from '../lib/pdf';
import {AiError} from './AiError';

type Chosen = {category?: Category};

const SCREEN = '#/distill';

export function Distill() {
  const [mode, setMode] = useState<'pdf' | 'text'>('pdf');
  const job = useJobs()[SCREEN];
  return (
    <div className="mx-auto max-w-xl px-5 pt-4 pb-10 lg:pt-8">
      <h1 className="text-4xl font-semibold tracking-tight lg:text-5xl">Distill</h1>
      <p className="mt-2 leading-[1.6] text-muted">Turn something you are reading into a deck of idea cards.</p>
      <div role="group" aria-label="What to distill" className="tabs mt-3">
        <button type="button" aria-pressed={mode === 'pdf'} onClick={() => setMode('pdf')} className="tab">
          A PDF book
        </button>
        <button type="button" aria-pressed={mode === 'text'} onClick={() => setMode('text')} className="tab">
          Pasted text
        </button>
      </div>
      {mode === 'pdf' ? <PdfForm /> : <TextForm />}
      {/* Here rather than in the forms, so progress still shows when you come back to this screen. */}
      <p aria-live="polite" className="mt-2 text-[15px] text-muted">
        {job?.step}
      </p>
      <p className="mt-6 text-[13px] leading-normal text-muted">
        The text goes to Google’s Gemini. On its free tier, Google may use it to improve its products, so leave out anything
        private.
      </p>
    </div>
  );
}

function PdfForm() {
  const picker = useRef<HTMLInputElement>(null);
  const [pdf, setPdf] = useState<Pdf | null>(null);
  const [opening, setOpening] = useState(false);
  const [problem, setProblem] = useState('');
  const [whole, setWhole] = useState(true);
  const [from, setFrom] = useState('1');
  const [to, setTo] = useState('');
  const [chosen, setChosen] = useState<Chosen>({});
  const job = useJobs()[SCREEN];

  const choose = async (file: File) => {
    setOpening(true);
    setProblem('');
    clearJob(SCREEN);
    void pdf?.doc.loadingTask.destroy();
    setPdf(null);
    try {
      const next = await openPdf(file);
      setPdf(next);
      setWhole(!next.scanned);
      setFrom('1');
      setTo(String(Math.min(next.pages, next.scanned ? MAX_SCAN_PAGES : 25)));
    } catch (failure) {
      console.error('Opening the PDF failed', failure);
      setProblem(
        (failure as Error).name === 'PasswordException'
          ? 'This PDF is locked with a password. Remove the password first.'
          : 'This file can’t be opened as a PDF. If you’re offline, connect and try again.',
      );
    }
    setOpening(false);
  };

  const distill = () => {
    if (!pdf) return;
    const first = whole ? 1 : Number(from);
    const last = whole ? pdf.pages : Number(to);
    if (!(Number.isInteger(first) && Number.isInteger(last) && first >= 1 && first <= last && last <= pdf.pages)) {
      return setProblem(`Choose pages between 1 and ${pdf.pages}, lowest first.`);
    }
    const pages = range(first, last);
    const tooManyScans = `These pages are scanned pictures. Choose ${MAX_SCAN_PAGES} pages or fewer at a time.`;
    if (pdf.scanned && pages.length > MAX_SCAN_PAGES) return setProblem(tooManyScans);
    setProblem('');
    void runJob(SCREEN, async (setStep) => {
      const texts = await readPages(pdf.doc, pages, (done) => setStep(`Reading page ${done} of ${pages.length}`));
      const extra = {...chosen, origin: 'pdf_book' as const, ...(whole ? {} : {pdfPageRange: `${first}-${last}`})};
      if (!isScanned(texts)) {
        setStep('Writing the cards. This can take a minute.');
        return distillText({title: pdf.title, text: fitText(texts), wholeBook: whole}, extra);
      }
      // A text book can still have a scanned section, so check again for the pages chosen.
      if (pages.length > MAX_SCAN_PAGES) {
        setWhole(false);
        throw new ApiError(tooManyScans);
      }
      const images = await renderPages(pdf.doc, pages, (done) => setStep(`Preparing page ${done} of ${pages.length}`));
      if (!images.length) throw new ApiError('These pages came out blank, so nothing was sent. Try other pages, or another copy of the PDF.');
      setStep('Reading the scans. This can take a minute.');
      return distillScan({title: pdf.title, images}, extra);
    });
  };

  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          distill();
        }}
        noValidate
        className="mt-5"
      >
        <button
          type="button"
          onClick={() => picker.current!.click()}
          disabled={opening || Boolean(job?.step)}
          className="btn-quiet w-full"
        >
          {opening ? 'Opening…' : pdf ? 'Choose another PDF' : 'Choose a PDF'}
        </button>
        <input
          ref={picker}
          type="file"
          accept=".pdf,application/pdf"
          aria-label="PDF file"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void choose(file);
          }}
        />
        {pdf ? (
          <>
            <p className="mt-4 font-serif text-xl leading-snug font-semibold break-words">{pdf.title}</p>
            <p className="mt-1 text-[15px] text-muted">
              {pdf.pages === 1 ? '1 page' : `${pdf.pages} pages`}, {pdf.scanned ? 'scanned pictures' : 'readable text'}
            </p>
            {pdf.scanned ? (
              <p className="mt-3 text-[15px] leading-normal">Scanned books work {MAX_SCAN_PAGES} pages at a time.</p>
            ) : (
              <div role="group" aria-label="How much of the book" className="mt-3 flex gap-3">
                {[true, false].map((value) => (
                  <button
                    key={String(value)}
                    type="button"
                    aria-pressed={whole === value}
                    onClick={() => setWhole(value)}
                    className="btn-quiet flex-1 aria-pressed:border-primary aria-pressed:text-primary"
                  >
                    {value ? 'Whole book' : 'Some pages'}
                  </button>
                ))}
              </div>
            )}
            {whole ? null : (
              <div className="mt-4 flex gap-3">
                <PageInput label="From page" value={from} onChange={setFrom} />
                <PageInput label="To page" value={to} onChange={setTo} />
              </div>
            )}
            <CategoryPicker chosen={chosen} onChange={setChosen} />
            <SubmitButton busy={Boolean(job?.step)} />
          </>
        ) : null}
        {problem ? (
          <p role="alert" className="mt-4 rounded-md border border-accent p-4 leading-normal">
            {problem}
          </p>
        ) : null}
      </form>
      {job?.error ? <AiError error={job.error} onRetry={pdf ? distill : job.retry} /> : null}
    </>
  );
}

function TextForm() {
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [chosen, setChosen] = useState<Chosen>({});
  const [problem, setProblem] = useState('');
  const job = useJobs()[SCREEN];

  const distill = () => {
    if (text.trim().length < 200) return setProblem('Paste a little more: at least a paragraph or two.');
    setProblem('');
    void runJob(SCREEN, (setStep) => {
      setStep('Writing the cards. This can take a minute.');
      return distillText({title: title.trim() || 'My notes', text: fitText([text])}, {...chosen, origin: 'distilled'});
    });
  };

  return (
    <>
      <form
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          distill();
        }}
        className="mt-5"
      >
        <label className="block">
          <span className="font-semibold">Title</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={120}
            placeholder="Optional"
            className="field mt-1.5"
          />
        </label>
        <label className="mt-4 block">
          <span className="font-semibold">Text</span>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={9}
            placeholder="Paste an article, a passage or your notes"
            className="field mt-1.5 block resize-y"
          />
        </label>
        {text.length > MAX_TEXT ? (
          <p role="status" className="mt-2 text-[15px] leading-normal">
            This is too long to send in one go. Only the first {MAX_TEXT.toLocaleString('en-US')} characters will be used.
          </p>
        ) : null}
        <CategoryPicker chosen={chosen} onChange={setChosen} />
        <SubmitButton busy={Boolean(job?.step)} />
        {problem ? (
          <p role="alert" className="mt-4 rounded-md border border-accent p-4 leading-normal">
            {problem}
          </p>
        ) : null}
      </form>
      {job?.error ? <AiError error={job.error} onRetry={text.trim() ? distill : job.retry} /> : null}
    </>
  );
}

function PageInput({label, value, onChange}: {label: string; value: string; onChange: (value: string) => void}) {
  return (
    <label className="flex-1">
      <span className="font-semibold">{label}</span>
      <input value={value} onChange={(event) => onChange(event.target.value)} inputMode="numeric" className="field mt-1.5" />
    </label>
  );
}

function CategoryPicker({chosen, onChange}: {chosen: Chosen; onChange: (chosen: Chosen) => void}) {
  return (
    <label className="mt-4 block">
      <span className="font-semibold">Subject</span>
      <select
        value={chosen.category ?? ''}
        onChange={(event) => onChange(event.target.value ? {category: event.target.value as Category} : {})}
        className="field mt-1.5"
      >
        <option value="">Choose for me</option>
        {CATEGORIES.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
    </label>
  );
}

function SubmitButton({busy}: {busy: boolean}) {
  return (
    <button type="submit" disabled={busy} className="btn mt-5 w-full">
      {busy ? 'Working…' : 'Make a deck'}
    </button>
  );
}
