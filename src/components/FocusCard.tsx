import React, { useState } from 'react';
import { Check, CheckCircle2, Plus, Sparkles, X } from 'lucide-react';
import { ActiveFocus } from '../types';
import { makeId } from '../utils/storage';

interface FocusCardProps {
  focus: ActiveFocus;
  onChange: (next: ActiveFocus) => void;
  onCelebrateComplete: () => void;
}

export const FocusCard: React.FC<FocusCardProps> = ({
  focus,
  onChange,
  onCelebrateComplete,
}) => {
  const [newStep, setNewStep] = useState('');

  const addStep = () => {
    const trimmed = newStep.trim();
    if (!trimmed) return;
    onChange({
      ...focus,
      steps: [...focus.steps, { id: makeId(), text: trimmed, done: false }],
    });
    setNewStep('');
  };

  const toggleStep = (id: string) => {
    onChange({
      ...focus,
      steps: focus.steps.map((s) =>
        s.id === id ? { ...s, done: !s.done } : s
      ),
    });
  };

  const removeStep = (id: string) => {
    onChange({
      ...focus,
      steps: focus.steps.filter((s) => s.id !== id),
    });
  };

  const doneCount = focus.steps.filter((s) => s.done).length;

  return (
    <section className="rounded-3xl p-5 bg-linen-100/80 dark:bg-moss-900/65 border border-moss-900/10 dark:border-moss-300/15 backdrop-blur-sm">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-moss-600 dark:text-moss-300 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amberwarm-500 dark:text-amberwarm-400" />
          One Thing Right Now
        </span>
        {(focus.title.trim() || focus.steps.length > 0) && (
          <button
            type="button"
            onClick={() => {
              onChange({ title: '', steps: [] });
              onCelebrateComplete();
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-moss-700 dark:text-amberwarm-300 hover:opacity-80 transition"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Finish &amp; Clear
          </button>
        )}
      </div>

      <input
        type="text"
        value={focus.title}
        onChange={(e) => onChange({ ...focus, title: e.target.value })}
        placeholder="e.g., Open the doc and write 2 rough bullets..."
        className="w-full bg-linen-50/90 dark:bg-moss-950/65 border border-moss-900/10 dark:border-moss-300/15 rounded-2xl px-4 py-3 text-sm sm:text-base font-medium text-moss-950 dark:text-linen-50 placeholder:text-moss-500/60 dark:placeholder:text-moss-400/50 focus:outline-none focus:ring-2 focus:ring-amberwarm-400/50 transition"
      />

      {/* Micro-steps */}
      <div className="mt-3.5 space-y-2">
        {focus.steps.length > 0 && (
          <div className="flex items-center justify-between text-[11px] text-moss-600 dark:text-moss-400 px-1">
            <span>Tiny micro-steps</span>
            <span>
              {doneCount}/{focus.steps.length} done
            </span>
          </div>
        )}

        <ul className="space-y-1.5">
          {focus.steps.map((step) => (
            <li
              key={step.id}
              className="group flex items-center gap-2.5 px-3 py-2 rounded-xl bg-linen-50/60 dark:bg-moss-950/45 border border-moss-900/5 dark:border-moss-300/10"
            >
              <button
                type="button"
                onClick={() => toggleStep(step.id)}
                className={`w-5 h-5 rounded-md flex items-center justify-center border transition shrink-0 ${
                  step.done
                    ? 'bg-moss-500 border-moss-500 text-white'
                    : 'border-moss-400/50 hover:border-amberwarm-400'
                }`}
                aria-label={step.done ? 'Mark incomplete' : 'Mark complete'}
              >
                {step.done && <Check className="w-3.5 h-3.5" />}
              </button>
              <span
                className={`flex-1 text-sm transition ${
                  step.done
                    ? 'line-through text-moss-500 dark:text-moss-400'
                    : 'text-moss-900 dark:text-linen-100'
                }`}
              >
                {step.text}
              </span>
              <button
                type="button"
                onClick={() => removeStep(step.id)}
                className="opacity-0 group-hover:opacity-100 p-1 text-moss-500 hover:text-terracotta-400 transition"
                aria-label="Remove micro-step"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2 pt-1">
          <input
            type="text"
            value={newStep}
            onChange={(e) => setNewStep(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addStep();
              }
            }}
            placeholder="Break it down: add a tiny 2-min step..."
            className="flex-1 bg-transparent border border-dashed border-moss-900/20 dark:border-moss-300/20 rounded-xl px-3 py-2 text-xs sm:text-sm text-moss-900 dark:text-linen-100 placeholder:text-moss-500/60 dark:placeholder:text-moss-400/50 focus:outline-none focus:border-amberwarm-400/60"
          />
          <button
            type="button"
            onClick={addStep}
            disabled={!newStep.trim()}
            className="p-2 rounded-xl bg-moss-900/10 dark:bg-moss-100/10 hover:bg-amberwarm-400/25 disabled:opacity-40 transition"
            aria-label="Add micro-step"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
