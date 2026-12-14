import React, { useState } from 'react';
import {
  ArrowUpRight,
  Brain,
  Check,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
} from 'lucide-react';
import { ParkingLotItem } from '../types';
import { makeId } from '../utils/storage';

interface BrainDumpBoxProps {
  items: ParkingLotItem[];
  onChange: (next: ParkingLotItem[]) => void;
  onPromoteToFocus: (text: string, id: string) => void;
  isBreak: boolean;
}

export const BrainDumpBox: React.FC<BrainDumpBoxProps> = ({
  items,
  onChange,
  onPromoteToFocus,
  isBreak,
}) => {
  const [draft, setDraft] = useState('');
  const [expanded, setExpanded] = useState(false);

  const openCount = items.filter((i) => !i.done).length;
  const showList = expanded || (isBreak && openCount > 0);

  const parkThought = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onChange([
      {
        id: makeId(),
        text: trimmed,
        createdAt: new Date().toISOString(),
        done: false,
      },
      ...items,
    ]);
    setDraft('');
  };

  const toggleItem = (id: string) => {
    onChange(items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));
  };

  const deleteItem = (id: string) => {
    onChange(items.filter((i) => i.id !== id));
  };

  const clearDone = () => {
    onChange(items.filter((i) => !i.done));
  };

  return (
    <section className="rounded-3xl p-5 bg-linen-100/80 dark:bg-moss-900/65 border border-moss-900/10 dark:border-moss-300/15 backdrop-blur-sm">
      <div className="flex items-center justify-between gap-2 mb-3">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="text-xs font-semibold uppercase tracking-wider text-moss-600 dark:text-moss-300 flex items-center gap-1.5 hover:text-moss-950 dark:hover:text-linen-50 transition"
        >
          <Brain className="w-3.5 h-3.5 text-terracotta-400" />
          Brain Dump Parking Lot
          {openCount > 0 && (
            <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-amberwarm-400/20 text-amber-800 dark:text-amberwarm-300">
              {openCount} parked
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="p-1 rounded-lg text-moss-600 dark:text-moss-300 hover:bg-moss-900/10 dark:hover:bg-moss-100/10"
          aria-label={showList ? 'Collapse parking lot' : 'Expand parking lot'}
        >
          {showList ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Always-ready 1-line distraction catcher */}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              parkThought();
            }
          }}
          placeholder="Random thought? Park it here & stay in flow..."
          className="flex-1 bg-linen-50/90 dark:bg-moss-950/65 border border-moss-900/10 dark:border-moss-300/15 rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm text-moss-950 dark:text-linen-50 placeholder:text-moss-500/60 dark:placeholder:text-moss-400/50 focus:outline-none focus:ring-2 focus:ring-amberwarm-400/50"
        />
        <button
          type="button"
          onClick={parkThought}
          disabled={!draft.trim()}
          className="px-3 py-2.5 rounded-2xl bg-moss-900/10 dark:bg-moss-100/10 hover:bg-amberwarm-400/25 disabled:opacity-40 text-xs font-medium inline-flex items-center gap-1 transition"
        >
          <Plus className="w-4 h-4" />
          Park
        </button>
      </div>

      {/* Parked thoughts list (auto-surfaces on breaks or when expanded) */}
      {showList && (
        <div className="mt-3.5 space-y-2">
          {items.length === 0 ? (
            <p className="text-xs text-moss-600 dark:text-moss-400 px-1">
              Empty parking lot—anything you park stays tucked safely away until
              your break.
            </p>
          ) : (
            <>
              <ul className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="group flex items-center gap-2 px-3 py-2 rounded-xl bg-linen-50/60 dark:bg-moss-950/45 border border-moss-900/5 dark:border-moss-300/10"
                  >
                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition ${
                        item.done
                          ? 'bg-moss-500 border-moss-500 text-white'
                          : 'border-moss-400/50 hover:border-amberwarm-400'
                      }`}
                      aria-label="Toggle parked thought"
                    >
                      {item.done && <Check className="w-3 h-3" />}
                    </button>
                    <span
                      className={`flex-1 text-xs sm:text-sm ${
                        item.done
                          ? 'line-through text-moss-500'
                          : 'text-moss-900 dark:text-linen-100'
                      }`}
                    >
                      {item.text}
                    </span>
                    {!item.done && (
                      <button
                        type="button"
                        onClick={() => onPromoteToFocus(item.text, item.id)}
                        title="Make this my Active Focus"
                        className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-moss-600 dark:text-amberwarm-300 hover:bg-amberwarm-400/15 transition"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteItem(item.id)}
                      title="Delete"
                      className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-moss-500 hover:text-terracotta-400 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
              {items.some((i) => i.done) && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={clearDone}
                    className="text-[11px] text-moss-600 dark:text-moss-400 hover:text-terracotta-400 transition"
                  >
                    Clear checked items
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
};
