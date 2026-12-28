import type {ReactNode} from 'react';
import type {Deck} from '../../shared/types';

const ART: Record<string, {cloth: string; ink: string; art: ReactNode}> = {
  // Strings running down to a head
  influence: {
    cloth: '#5B1A1F',
    ink: '#F0D9B5',
    art: (
      <>
        <path d="M14 12H86M18 12 41 58M34 12 46 54M50 12V53M66 12 54 54M82 12 59 58" />
        <circle cx="50" cy="68" r="15" fill="currentColor" />
      </>
    ),
  },
  // A small weight on a long arm lifts a large one
  power: {
    cloth: '#1F2F28',
    ink: '#D3DDB8',
    art: (
      <>
        <path d="M8 48 92 74M32 56 23 78H41ZM10 78H90" />
        <circle cx="21" cy="37" r="14.5" />
        <circle cx="87" cy="67" r="5" fill="currentColor" />
      </>
    ),
  },
  // Quick zigzag above, slow arcs below
  thinking: {
    cloth: '#1E3A8A',
    ink: '#F3EAD3',
    art: (
      <path d="M6 30 19 12 31 32 44 12 56 32 69 12 81 32 94 14M8 88a42 42 0 0 1 84 0M19 88a31 31 0 0 1 62 0M30 88a20 20 0 0 1 40 0M41 88a9 9 0 0 1 18 0" />
    ),
  },
  // Two sets of ripples meeting
  negotiation: {
    cloth: '#D08A3E',
    ink: '#2A1708',
    art: [32, 68].map((cx) => [6, 14, 22, 30].map((r) => <circle key={`${cx}-${r}`} cx={cx} cy="50" r={r} />)),
  },
  // Wider and wider rings around one small point
  stoicism: {
    cloth: '#D9D2C3',
    ink: '#2B2A27',
    art: (
      <>
        {[41, 31, 21, 12].map((r) => (
          <circle key={r} cx="50" cy={92 - r} r={r} />
        ))}
        <circle cx="50" cy="87" r="5" fill="currentColor" />
      </>
    ),
  },
  // One thing among many
  focus: {
    cloth: '#0F4452',
    ink: '#F5C87A',
    art: (
      <>
        {Array.from({length: 49}, (_, i) => [14 + (i % 7) * 12, 14 + Math.floor(i / 7) * 12])
          .filter(([x, y]) => Math.hypot(x - 62, y - 38) > 17)
          .map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" fill="currentColor" stroke="none" />
          ))}
        <circle cx="62" cy="38" r="12" fill="currentColor" />
      </>
    ),
  },
  // Compounding
  wealth: {
    cloth: '#2C5638',
    ink: '#EFE6C8',
    art: Array.from({length: 10}, (_, i) => {
      const height = 3 * 1.42 ** i;
      return <rect key={i} x={7 + i * 9} y={88 - height} width="5" height={height} fill="currentColor" stroke="none" />;
    }),
  },
  // Rise and fall, one after another
  history: {
    cloth: '#8A3B12',
    ink: '#F6DFC0',
    art: (
      <path d="M4 84H96M6 84C20 84 20 48 30 48S40 84 54 84M24 84C42 84 40 18 52 18S62 84 80 84M52 84C66 84 66 40 74 40S82 84 94 84" />
    ),
  },
};

/** Book cloth for decks without their own art. */
const CLOTHS = [
  {cloth: '#3B2A4A', ink: '#EADCF0'},
  {cloth: '#6B2F3A', ink: '#F6E1D3'},
  {cloth: '#23404F', ink: '#DCE8E4'},
  {cloth: '#4A4A2A', ink: '#F0EBCB'},
  {cloth: '#C7B299', ink: '#2E2015'},
];

/** The same deck always gets the same cloth. */
function clothFor(deckId: string) {
  const sum = [...deckId].reduce((total, char) => total + char.charCodeAt(0), 0);
  return CLOTHS[sum % CLOTHS.length];
}

function Art({children}: {children: ReactNode}) {
  return (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

/** The deck's title is always written next to the cover, so screen readers can skip it. */
export function DeckCover({deck, className = ''}: {deck: Deck; className?: string}) {
  const own = ART[deck.id];
  const {cloth, ink} = own ?? clothFor(deck.id);
  return (
    <div
      aria-hidden="true"
      className={`@container flex aspect-[5/7] flex-col justify-between overflow-hidden rounded-r-md rounded-l-xs ${className}`}
      style={{background: cloth, color: ink, boxShadow: 'inset 5px 0 6px -4px rgb(0 0 0 / 0.45)'}}
    >
      {own ? (
        <>
          <div className="px-[10cqw] pt-[9cqw]">
            <Art>{own.art}</Art>
          </div>
          <p className="px-[10cqw] pb-[10cqw] font-serif text-[10cqw] leading-[1.12] font-medium text-balance">{deck.title}</p>
        </>
      ) : (
        <>
          <p className="mx-[10cqw] mt-[12cqw] line-clamp-6 font-serif text-[13cqw] leading-[1.1] font-medium break-words">{deck.title}</p>
          <p className="mx-[10cqw] mb-[10cqw] line-clamp-2 border-t border-current pt-[5cqw] text-[7.5cqw] leading-tight">
            {deck.authorOrDomain}
          </p>
        </>
      )}
    </div>
  );
}

/** Small version for the feed: the art without the title. */
export function CoverThumb({deckId}: {deckId: string}) {
  const own = ART[deckId];
  const {cloth, ink} = own ?? clothFor(deckId);
  return (
    <span className="grid h-11 w-9 shrink-0 place-items-center rounded-r-sm rounded-l-xs p-1" style={{background: cloth, color: ink}}>
      <Art>{own?.art ?? <path strokeWidth="5" d="M16 26H84M16 50H84M16 74H56" />}</Art>
    </span>
  );
}
