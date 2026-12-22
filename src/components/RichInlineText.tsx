import { parseRichInlineTokens } from '../utils/archiveLogic';

interface RichInlineTextProps {
  text: string;
}

export function RichInlineText({ text }: RichInlineTextProps) {
  const tokens = parseRichInlineTokens(text);
  return (
    <>
      {tokens.map((tok, idx) => {
        if (tok.kind === 'strong') {
          return (
            <strong key={idx} className="font-bold text-slate-900 dark:text-amber-200/95">
              {tok.value}
            </strong>
          );
        }
        if (tok.kind === 'code') {
          return (
            <code
              key={idx}
              className="font-mono-num text-[0.88em] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 border border-slate-200 dark:border-slate-700"
            >
              {tok.value}
            </code>
          );
        }
        return <span key={idx}>{tok.value}</span>;
      })}
    </>
  );
}
