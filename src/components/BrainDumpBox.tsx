import React, { useState } from 'react';
import {
  Archive,
  ArrowUpRight,
  Brain,
  Check,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Plus,
  RotateCcw,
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
  const [expanded, setExpanded] = useState(true);
  const [showArchive, setShowArchive] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const openItems = items.filter((i) => !i.done);
  const archivedItems = items.filter((i) => i.done);
  const showList = expanded || (isBreak && openItems.length > 0);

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
    setExpanded(true);
  };

  const toggleItem = (id: string) => {
    onChange(items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));
  };

  const deleteItem = (id: string) => {
    onChange(items.filter((i) => i.id !== id));
  };

  const clearArchive = () => {
    onChange(items.filter((i) => !i.done));
  };

  const handleDropOpen = (targetId: string) => {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }
    const fromIdx = items.findIndex((i) => i.id === draggedId);
    const toIdx = items.findIndex((i) => i.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;

    const reordered = [...items];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);
    onChange(reordered);
    setDraggedId(null);
    setDragOverId(null);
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
          {openItems.length > 0 && (
            <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-amberwarm-400/20 text-amber-800 dark:text-amberwarm-300">
              {openItems.length} parked
            </span>
          )}
        </button>
        <div className="flex items-center gap-1.5">
          {archivedItems.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setExpanded(true);
                setShowArchive((v) => !v);
              }}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium transition ${
                showArchive
                  ? 'bg-moss-500/25 text-moss-900 dark:text-moss-100'
                  : 'text-moss-600 dark:text-moss-400 hover:bg-moss-900/10 dark:hover:bg-moss-100/10'
              }`}
              title="Toggle finished / archived tasks"
            >
              <Archive className="w-3 h-3" />
              Archive ({archivedItems.length})
            </button>
          )}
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

      {/* Parked thoughts list with drag-and-drop reordering */}
      {showList && (
        <div className="mt-3.5 space-y-2.5">
          {openItems.length === 0 && !showArchive ? (
            <p className="text-xs text-moss-600 dark:text-moss-400 px-1">
              Empty parking lot—anything you park stays tucked safely away until
              your break.
            </p>
          ) : (
            openItems.length > 0 && (
              <ul className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                {openItems.map((item) => {
                  const isDragging = draggedId === item.id;
                  const isOver = dragOverId === item.id && draggedId !== item.id;
                  return (
                    <li
                      key={item.id}
                      draggable
                      onDragStart={() => setDraggedId(item.id)}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverId(item.id);
                      }}
                      onDragLeave={() => {
                        if (dragOverId === item.id) setDragOverId(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        handleDropOpen(item.id);
                      }}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setDragOverId(null);
                      }}
                      className={`group flex items-center gap-2 px-2.5 py-2 rounded-xl bg-linen-50/60 dark:bg-moss-950/45 border transition ${
                        isDragging
                          ? 'opacity-45 border-amberwarm-400/50'
                          : isOver
                            ? 'border-amberwarm-400 ring-1 ring-amberwarm-400/40'
                            : 'border-moss-900/5 dark:border-moss-300/10'
                      }`}
                    >
                      <span
                        className="cursor-grab active:cursor-grabbing text-moss-400/60 hover:text-moss-600 dark:hover:text-moss-200 shrink-0"
                        title="Drag to reorder"
                      >
                        <GripVertical className="w-3.5 h-3.5" />
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleItem(item.id)}
                        className="w-4 h-4 rounded flex items-center justify-center border border-moss-400/50 hover:border-amberwarm-400 shrink-0 transition"
                        aria-label="Archive parked thought"
                        title="Mark done (moves to Archive)"
                      />
                      <span className="flex-1 text-xs sm:text-sm text-moss-900 dark:text-linen-100">
                        {item.text}
                      </span>
                      <button
                        type="button"
                        onClick={() => onPromoteToFocus(item.text, item.id)}
                        title="Move to One Thing Right Now"
                        className="opacity-70 group-hover:opacity-100 p-1 rounded-lg text-moss-600 dark:text-amberwarm-300 hover:bg-amberwarm-400/15 transition"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteItem(item.id)}
                        title="Delete"
                        className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-moss-500 hover:text-terracotta-400 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )
          )}

          {/* Archived / Finished Tasks */}
          {showArchive && archivedItems.length > 0 && (
            <div className="pt-2.5 border-t border-moss-900/10 dark:border-moss-300/10 space-y-2">
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-moss-500 dark:text-moss-400 flex items-center gap-1">
                  <Archive className="w-3 h-3" />
                  Archived ({archivedItems.length})
                </span>
                <button
                  type="button"
                  onClick={clearArchive}
                  className="text-[11px] text-moss-500 hover:text-terracotta-400 transition"
                >
                  Clear archive
                </button>
              </div>
              <ul className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {archivedItems.map((item) => (
                  <li
                    key={item.id}
                    className="group flex items-center gap-2 px-3 py-1.5 rounded-xl bg-linen-50/40 dark:bg-moss-950/30 border border-moss-900/5 dark:border-moss-300/5"
                  >
                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      className="w-4 h-4 rounded flex items-center justify-center bg-moss-500 border border-moss-500 text-white shrink-0"
                      title="Restore back to Brain Dump"
                      aria-label="Restore back to Brain Dump"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                    <span className="flex-1 text-xs line-through text-moss-500 dark:text-moss-400">
                      {item.text}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      title="Restore back to Brain Dump"
                      className="opacity-70 group-hover:opacity-100 p-1 rounded-lg text-moss-500 hover:text-amberwarm-400 transition"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItem(item.id)}
                      title="Delete permanently"
                      className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-moss-500 hover:text-terracotta-400 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
