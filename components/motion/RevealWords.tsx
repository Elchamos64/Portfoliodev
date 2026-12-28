import type { CSSProperties } from 'react';

/** Text that comes in word by word. `start` continues the count from the text before it. */
export default function RevealWords({ text, start = 0 }: { text: string; start?: number }) {
  return text.split(' ').map((word, i) => (
    <span key={i}>
      {i > 0 && ' '}
      <span className="word" style={{ '--word': start + i } as CSSProperties}>
        {word}
      </span>
    </span>
  ));
}
