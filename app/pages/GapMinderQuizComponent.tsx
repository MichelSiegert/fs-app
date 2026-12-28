'use client';

import { useEffect, useState, useCallback, type CSSProperties, type ReactNode } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useDashboardPaused } from '../context/DashboardPauseContext';
import { QUIZ_REVEAL_SECONDS, QUIZ_WAIT_SECONDS } from '../constants/componentDuration';

interface QuizOption {
  label: string;
  text: string;
  isCorrect: boolean;
  isCommonWrong: boolean;
}

export interface GapminderQuestion {
  id: string;
  shortTitle?: string;
  question: string;
  options: QuizOption[];
  humanWrongPercentage?: number;
  explanation?: string;
  moneyAmount?: number;
  shuffleOptions?: boolean;
}

interface JsonQuizEntry {
  moneyAmount?: number;
  question: string;
  answer: string;
  wrongAlternatives: string[];
}

type QuizFormat = 'csv' | 'json' | 'auto';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

const WAIT_SECONDS = QUIZ_WAIT_SECONDS;
const REVEAL_DURATION_SECONDS = QUIZ_REVEAL_SECONDS;

function parseCSV(csvText: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        row.push(field);
        field = '';
      } else if (char === '\r' && next === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
        i++;
      } else if (char === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += char;
      }
    }
  }
  if (field || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const headers = rows[0]?.map((h) => h.trim()) ?? [];
  return rows.slice(1).map((r) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = (r[idx] ?? '').trim();
    });
    return obj;
  });
}

function mapCsvToQuestions(csvText: string): GapminderQuestion[] {
  const raw = parseCSV(csvText);

  return raw
    .filter(
      (r) =>
        r.published_version_of_question &&
        r.option_a &&
        r.option_b &&
        r.option_c &&
        r.option_a_correctness
    )
    .map((r) => ({
      id: r.question,
      shortTitle: r.short_title || undefined,
      question: r.published_version_of_question,
      humanWrongPercentage: Number(r.human_wrong_percentage) || 0,
      explanation: r.explanation || undefined,
      options: [
        {
          label: 'A',
          text: r.option_a,
          isCorrect: Number(r.option_a_correctness) === 1,
          isCommonWrong: Number(r.option_a_correctness) === 3,
        },
        {
          label: 'B',
          text: r.option_b,
          isCorrect: Number(r.option_b_correctness) === 1,
          isCommonWrong: Number(r.option_b_correctness) === 3,
        },
        {
          label: 'C',
          text: r.option_c,
          isCorrect: Number(r.option_c_correctness) === 1,
          isCommonWrong: Number(r.option_c_correctness) === 3,
        },
      ],
    }));
}

function isJsonQuizEntry(value: unknown): value is JsonQuizEntry {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.question === 'string' &&
    typeof v.answer === 'string' &&
    Array.isArray(v.wrongAlternatives) &&
    v.wrongAlternatives.every((w) => typeof w === 'string')
  );
}

function mapJsonToQuestions(data: unknown): GapminderQuestion[] {
  if (!Array.isArray(data)) throw new Error('JSON muss ein Array von Fragen sein');

  return data
    .filter(isJsonQuizEntry)
    .filter((e) => e.wrongAlternatives.length > 0)
    .map((e, idx) => {
      const texts = [e.answer, ...e.wrongAlternatives].slice(0, OPTION_LABELS.length);
      return {
        id: `json-${idx}`,
        question: e.question,
        moneyAmount: typeof e.moneyAmount === 'number' ? e.moneyAmount : undefined,
        shuffleOptions: true,
        options: texts.map((text, i) => ({
          label: OPTION_LABELS[i],
          text,
          isCorrect: i === 0,
          isCommonWrong: false,
        })),
      };
    });
}

function shuffleOptions(q: GapminderQuestion): GapminderQuestion {
  if (!q.shuffleOptions) return q;
  const opts = [...q.options];
  for (let i = opts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [opts[i], opts[j]] = [opts[j], opts[i]];
  }
  return { ...q, options: opts.map((o, i) => ({ ...o, label: OPTION_LABELS[i] })) };
}

function detectFormat(url: string, contentType: string | null, text: string): 'csv' | 'json' {
  if (contentType?.includes('json')) return 'json';
  if (/\.json(\?|#|$)/i.test(url)) return 'json';
  const trimmed = text.trimStart();
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) return 'json';
  return 'csv';
}

function parseQuestions(text: string, format: 'csv' | 'json'): GapminderQuestion[] {
  if (format === 'json') {
    return mapJsonToQuestions(JSON.parse(text));
  }
  return mapCsvToQuestions(text);
}

function formatMoney(amount: number): string {
  return `${amount.toLocaleString('de-DE')} €`;
}

function PoopIcon({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 512 512"
      fill="currentColor"
      className={className}
      role="img"
      aria-label="Häufigster Irrtum"
    >
      <path d="M421.813,327.728c32.953-49.156,5.344-115.031-57.219-127.203c32.453-30.547,7-75.625-28.5-91.594c-18.031-8.109-24.891-17.688-30.875-27.672c-11.469-19.078-15.688-46.438-45.813-62.016c-20.75-10.75-50.094-13.609-65.844-4.297c-10.594,6.25,1.688,9.125,10.75,16.453c15.031,12.172,15.75,31.484,2.594,47c-16.906,19.984-30.5,24.797-45.781,30.531c-36.438,13.656-61.531,61.047-29.094,91.594c-63.5,12.359-90.563,80.063-55.172,129.438C32.844,340.243,0,379.649,0,426.821c0,30.406,13.672,57.578,35.156,75.844h441.688C498.313,484.399,512,457.228,512,426.821C512,374.993,472.406,332.462,421.813,327.728z" />
    </svg>
  );
}


const GOLD_BORDER = 'bg-gradient-to-b from-[#fff2b3] via-[#d9a514] to-[#8a5a00]';
const BLUE_FILL = 'bg-gradient-to-b from-[#2a3bc4] via-[#0c1566] to-[#2a3bc4] ';
const GREEN_FILL = 'bg-gradient-to-b from-[#3ee08a] via-[#0e8a45] to-[#3ee08a]';
const RED_FILL = 'bg-gradient-to-b from-[#ff6b5e] via-[#a3140a] to-[#ff6b5e]';
const DIM_FILL = 'bg-gradient-to-b from-[#1a2250] via-[#0a0f33] to-[#1a2250]';

const hexClip = (n: number): CSSProperties => ({
  clipPath: `polygon(${n}px 0, calc(100% - ${n}px) 0, 100% 50%, calc(100% - ${n}px) 100%, ${n}px 100%, 0 50%)`,
});

/** Sechseck mit Goldrand und der durchgehenden Mittellinie hinter dem Feld. */
function Hex({
  children,
  fill = BLUE_FILL,
  border = GOLD_BORDER,
  notch = 32,
  className = '',
  innerClassName = '',
}: {
  children: ReactNode;
  fill?: string;
  border?: string;
  notch?: number;
  className?: string;
  innerClassName?: string;
}) {
  return (
    <div className={`relative w-full ${className} opacity-90` }>
      {/* Die waagerechte Linie links und rechts vom Sechseck */}
      <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2  bg-gradient-to-r from-[#8a5a00] via-[#fff2b3] to-[#8a5a00]" />
      <div
        className={`relative p-[3px] transition-all duration-500 ${border}`}
        style={hexClip(notch)}
      >
        <div
          className={`transition-all duration-500 ${fill} ${innerClassName}`}
          style={hexClip(notch - 2)}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export function GapminderQuizComponent({
  url,
  csvUrl = '/data/ddf--entities--question.csv',
  format = 'auto',
  autoAdvance = true,
  source = 'gapminder',
}: {
  url?: string;
  csvUrl?: string;
  format?: QuizFormat;
  autoAdvance?: boolean;
  source?: string | null;
}) {
  const dataUrl = url ?? csvUrl;
  const paused = useDashboardPaused();
  const [questions, setQuestions] = useState<GapminderQuestion[]>([]);
  const [current, setCurrent] = useState<GapminderQuestion | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(WAIT_SECONDS);
  const [revealed, setRevealed] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const pickRandomQuestion = useCallback((pool: GapminderQuestion[], excludeId?: string) => {
    if (pool.length === 0) return;
    const candidates = pool.length > 1 ? pool.filter((q) => q.id !== excludeId) : pool;
    const next = candidates[Math.floor(Math.random() * candidates.length)];
    setCurrent(shuffleOptions(next));
    setSecondsLeft(WAIT_SECONDS);
    setRevealed(false);
  }, []);

  useEffect(() => {
    let active = true;
    fetch(dataUrl)
      .then(async (res) => {
        if (!res.ok) throw new Error(`Failed to load quiz data (${res.status})`);
        return { text: await res.text(), contentType: res.headers.get('content-type') };
      })
      .then(({ text, contentType }) => {
        if (!active) return;
        const resolved = format === 'auto' ? detectFormat(dataUrl, contentType, text) : format;
        const parsed = parseQuestions(text, resolved);
        if (parsed.length === 0) throw new Error('Keine gültigen Fragen gefunden');
        setQuestions(parsed);
        pickRandomQuestion(parsed);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
    };
  }, [dataUrl, format, pickRandomQuestion]);

  useEffect(() => {
    if (!current || revealed || paused) return;

    if (secondsLeft <= 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRevealed(true);
      return;
    }

    const timer = setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [current, secondsLeft, revealed, paused]);

  useEffect(() => {
    if (!revealed || !autoAdvance || !REVEAL_DURATION_SECONDS || paused) return;

    const nextTimer = setTimeout(() => {
      pickRandomQuestion(questions, current?.id);
    }, REVEAL_DURATION_SECONDS * 1000);

    return () => clearTimeout(nextTimer);
  }, [revealed, autoAdvance, paused, questions, current?.id, pickRandomQuestion]);

  const stage ="relative w-full h-full rounded-2xl border-2 border-amber-400/70 bg-radial-gradient(ellipse_at_50%_30%,#2433b8_0%,#0a1050_50%,#02041a_100%)] bg-cover bg-center shadow-[0_0_40px_rgba(30,60,255,0.45)] flex flex-col justify-between items-center text-center gap-6 p-6 sm:p-10 overflow-hidden"

  if (error) {
    return (
      <div className={`${stage} text-red-400 text-2xl font-bold`}>
        Fehler beim Laden der Quiz-Daten: {error}
      </div>
    );
  }

  if (!current) {
    return (
      <div className={`${stage} text-amber-200 text-2xl font-bold`}>
        Lade Quiz-Frage...
      </div>
    );
  }

  const urgent = !revealed && secondsLeft <= 10;

  return (
    <div className="w-full h-full mx-auto flex flex-col justify-center ">
      <div className="relative w-full h-full rounded-2xl border-2 border-amber-400/70 bg-[radial-gradient(ellipse_at_50%_30%,#2433b8_0%,#0a1050_50%,#02041a_100%)] shadow-[0_0_40px_rgba(30,60,255,0.45)] flex flex-col justify-around items-center text-center gap-6 p-6 sm:p-10 overflow-hidden ">
        {/* Scheinwerfer-Glanz */}
        <div className="pointer-events-none absolute -top-40 left-1/2 w-full -translate-x-1/2 rounded-full bg-sky-400/10 bg-[url(/MoneyPic.png)] bg-[length:60%] bg-center bg-no-repeat h-full" />
        {/* Frage */}
        <div className="relative w-full max-w-6xl pt-2 flex flex-col items-center gap-4">
          {/* Gewinnsumme */}
          {current.moneyAmount !== undefined && (
            <div className="w-full max-w-md">
              <Hex notch={24} innerClassName="px-10 py-2">
                <span className="block text-2xl sm:text-4xl font-black text-amber-300 tabular-nums drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]">
                  {formatMoney(current.moneyAmount)}
                </span>
              </Hex>
            </div>
          )}
          <Hex notch={56} innerClassName="px-16 sm:px-24 py-6 sm:py-8">
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]">
              {current.question}
              {/*Two trains, Train A and Train B, simultaneously depart Station A and Station B. Station A and Station B are 252.5 miles apart from each other. Train A is moving at 124.7mph towards Station B, and Train B is moving at 253.5mph towards station A. If both trains departed at 10:00AM and it is now 10:08, how much longer until both trains pass each other?*/}
            </h2>
          </Hex>
        </div>

        {/* Antworten */}
        <div className="relative w-full flex flex-col items-center">
          <div className="w-full max-w-6xl grid grid-cols-1 gap-4 text-left">
            {current.options.map((opt) => {
              let fill = BLUE_FILL;
              let border = GOLD_BORDER;
              let letter = 'text-amber-400';
              let text = 'text-white';
              let extra = '';

              if (revealed) {
                if (opt.isCorrect) {
                  fill = GREEN_FILL;
                  border = 'bg-gradient-to-b from-white via-emerald-200 to-emerald-500';
                  letter = 'text-white';
                  text = 'text-white';
                  extra = 'scale-[1.02] drop-shadow-[0_0_18px_rgba(52,211,153,0.8)]';
                } else if (opt.isCommonWrong) {
                  fill = RED_FILL;
                  border = 'bg-gradient-to-b from-white via-red-200 to-red-500';
                  letter = 'text-white';
                  text = 'text-white';
                  extra = 'drop-shadow-[0_0_14px_rgba(248,113,113,0.6)]';
                } else {
                  fill = DIM_FILL;
                  border = 'bg-gradient-to-b from-zinc-500 via-zinc-700 to-zinc-800';
                  letter = 'text-zinc-500';
                  text = 'text-zinc-500';
                  extra = 'opacity-60';
                }
              }

              return (
                <div key={opt.label} className={`transition-all duration-500 ${extra}` }>
                  <Hex fill={fill} border={border} notch={40} innerClassName="px-14 sm:px-20 py-4 sm:py-5">
                    <div className="flex items-center justify-around gap-4">
                      <div className="flex items-center gap-4 sm:gap-6">
                        <span className={`text-3xl sm:text-4xl font-black shrink-0 ${letter}`}>
                          {opt.label}:
                        </span>
                        <span className={`text-2xl sm:text-4xl font-semibold ${text}`}>
                          {opt.text}
                        </span>
                      </div>

                      {revealed && (
                        <div className="shrink-0 flex items-center gap-2">
                          {opt.isCorrect ? (
                            <CheckCircle2 className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
                          ) : opt.isCommonWrong ? (
                            <PoopIcon className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
                          ) : (
                            <XCircle className="w-9 h-9 sm:w-10 sm:h-10 text-zinc-600" />
                          )}
                        </div>
                      )}
                    </div>
                  </Hex>
                </div>
              );
            })}
          </div>

          {/* Countdown */}
          <div className="w-full max-w-6xl pt-6 flex items-center justify-center gap-5 ">
            <div
              className={
                revealed
                  ? 'opacity-0 select-none pointer-events-none flex items-center gap-5'
                  : 'flex items-center gap-5'
              }
            >
              <div
                className={`flex h-20 w-20 items-center justify-center rounded-full border-4 text-4xl font-black tabular-nums shadow-[0_0_24px_rgba(251,191,36,0.4)] transition-colors ${
                  urgent
                    ? 'animate-pulse border-red-400 bg-red-900/70 text-red-200 shadow-[0_0_28px_rgba(248,113,113,0.7)]'
                    : 'border-amber-400 bg-[#0c1566] text-amber-300'
                }`}
              >
                {secondsLeft}
              </div>
              <span className="text-xl sm:text-2xl font-semibold uppercase tracking-widest text-amber-200/80">
                Auflösung in {secondsLeft}...
              </span>
            </div>
          </div>
        </div>

        {source && (
        <footer className="relative w-full max-w-6xl flex items-center justify-between text-xs sm:text-sm text-blue-200/70 border-t border-amber-400/30 pt-3">
          {source !== 'gapminder' ? (
            <span>{source}</span>
          ) : (
          <span>
            Fragen & Daten:{' '}
            <a
              href="https://www.gapminder.org"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-300 hover:text-amber-100 underline underline-offset-2"
            >
              Gapminder.org
            </a>{' '}
            (CC-BY 4.0)
          </span>
          )}
        </footer>
        )}
      </div>
       
    </div>
  );
}

export function GremienQuizComponent() {
  return (
    <GapminderQuizComponent
      url={process.env.NEXT_PUBLIC_GREMIENQUIZ_URL || 'https://api.fsie-kiel.de/assets/gremienquiz.json'}
      format="json"
      source="Gremienquiz der FSV IuE"
    />
  );
}
