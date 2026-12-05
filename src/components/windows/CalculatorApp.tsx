import React, { useState } from 'react';
import { Delete } from 'lucide-react';

export const CalculatorApp: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [prev, setPrev] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [waitingNext, setWaitingNext] = useState(false);

  const inputDigit = (d: string) => {
    if (waitingNext) {
      setDisplay(d);
      setWaitingNext(false);
      return;
    }
    setDisplay(display === '0' ? d : display.length < 12 ? display + d : display);
  };

  const inputDot = () => {
    if (waitingNext) {
      setDisplay('0.');
      setWaitingNext(false);
      return;
    }
    if (!display.includes('.')) setDisplay(display + '.');
  };

  const compute = (a: number, b: number, operator: string) => {
    switch (operator) {
      case '+':
        return a + b;
      case '−':
        return a - b;
      case '×':
        return a * b;
      case '÷':
        return b === 0 ? 0 : a / b;
      default:
        return b;
    }
  };

  const chooseOp = (nextOp: string) => {
    const val = parseFloat(display);
    if (prev !== null && op && !waitingNext) {
      const res = compute(prev, val, op);
      setPrev(res);
      setDisplay(String(Number(res.toFixed(6))));
    } else {
      setPrev(val);
    }
    setOp(nextOp);
    setWaitingNext(true);
  };

  const equals = () => {
    if (prev === null || !op) return;
    const val = parseFloat(display);
    const res = compute(prev, val, op);
    setDisplay(String(Number(res.toFixed(6))));
    setPrev(null);
    setOp(null);
    setWaitingNext(true);
  };

  const clear = () => {
    setDisplay('0');
    setPrev(null);
    setOp(null);
    setWaitingNext(false);
  };

  const backspace = () => {
    if (waitingNext) return;
    setDisplay(display.length > 1 ? display.slice(0, -1) : '0');
  };

  const toggleSign = () => {
    if (display === '0') return;
    setDisplay(display.startsWith('-') ? display.slice(1) : '-' + display);
  };

  const btnBase =
    'rounded-lg border border-line text-base font-medium py-3 transition-colors cursor-pointer flex items-center justify-center';

  return (
    <div className="h-full bg-surface-subtle p-4 flex flex-col justify-between max-w-sm mx-auto">
      <div className="text-right py-3 px-2">
        <div className="h-5 text-xs font-mono text-ink-muted tabular-nums">
          {prev !== null && op ? `${prev} ${op}` : ''}
        </div>
        <div className="text-4xl font-semibold text-ink font-mono tabular-nums truncate mt-1">
          {display}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        <button type="button" onClick={clear} className={`${btnBase} bg-surface hover:bg-accent-soft text-sm`}>
          C
        </button>
        <button type="button" onClick={toggleSign} className={`${btnBase} bg-surface hover:bg-accent-soft text-sm`}>
          +/−
        </button>
        <button type="button" onClick={backspace} aria-label="Backspace" className={`${btnBase} bg-surface hover:bg-accent-soft`}>
          <Delete className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => chooseOp('÷')} className={`${btnBase} bg-surface hover:bg-accent-soft text-accent-ink font-semibold`}>
          ÷
        </button>

        {['7', '8', '9'].map((d) => (
          <button key={d} type="button" onClick={() => inputDigit(d)} className={`${btnBase} bg-surface hover:bg-surface-subtle font-mono`}>
            {d}
          </button>
        ))}
        <button type="button" onClick={() => chooseOp('×')} className={`${btnBase} bg-surface hover:bg-accent-soft text-accent-ink font-semibold`}>
          ×
        </button>

        {['4', '5', '6'].map((d) => (
          <button key={d} type="button" onClick={() => inputDigit(d)} className={`${btnBase} bg-surface hover:bg-surface-subtle font-mono`}>
            {d}
          </button>
        ))}
        <button type="button" onClick={() => chooseOp('−')} className={`${btnBase} bg-surface hover:bg-accent-soft text-accent-ink font-semibold`}>
          −
        </button>

        {['1', '2', '3'].map((d) => (
          <button key={d} type="button" onClick={() => inputDigit(d)} className={`${btnBase} bg-surface hover:bg-surface-subtle font-mono`}>
            {d}
          </button>
        ))}
        <button type="button" onClick={() => chooseOp('+')} className={`${btnBase} bg-surface hover:bg-accent-soft text-accent-ink font-semibold`}>
          +
        </button>

        <button type="button" onClick={() => inputDigit('0')} className={`${btnBase} col-span-2 bg-surface hover:bg-surface-subtle font-mono`}>
          0
        </button>
        <button type="button" onClick={inputDot} className={`${btnBase} bg-surface hover:bg-surface-subtle font-mono`}>
          .
        </button>
        <button type="button" onClick={equals} className="rounded-lg bg-accent hover:bg-accent-hover text-white text-lg font-semibold py-3 transition-colors cursor-pointer">
          =
        </button>
      </div>
    </div>
  );
};
