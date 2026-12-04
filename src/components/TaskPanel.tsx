import { Check, Minus, Pencil, Plus, Trash2 } from 'lucide-react';
import { FormEvent, useRef, useState } from 'react';
import { Task, TaskFilter } from '../types/pomodoro';

interface TaskPanelProps {
  tasks: Task[];
  activeTaskId: string | null;
  onAddTask: (title: string, targetSessions: number) => void;
  onToggleTask: (taskId: string) => void;
  onUpdateTask: (taskId: string, title: string, targetSessions: number) => void;
  onDeleteTask: (taskId: string) => void;
  onClearCompleted: () => void;
  onSelectActiveTask: (taskId: string) => void;
}

const FILTER_OPTIONS: { value: TaskFilter; label: string }[] = [
  { value: 'all', label: 'Semua' },
  { value: 'active', label: 'Aktif' },
  { value: 'completed', label: 'Selesai' },
];

export function TaskPanel({
  tasks,
  activeTaskId,
  onAddTask,
  onToggleTask,
  onUpdateTask,
  onDeleteTask,
  onClearCompleted,
  onSelectActiveTask,
}: TaskPanelProps) {
  const [newTitle, setNewTitle] = useState('');
  const [newTarget, setNewTarget] = useState(2);
  const [filter, setFilter] = useState<TaskFilter>('all');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editTarget, setEditTarget] = useState(1);

  const inputRef = useRef<HTMLInputElement>(null);

  const activeCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.length - activeCount;

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddTask(newTitle, newTarget);
    setNewTitle('');
    setNewTarget(2);
    inputRef.current?.focus();
  };

  const startEditing = (task: Task) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditTarget(task.targetSessions);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditTitle('');
  };

  const saveEdit = (taskId: string) => {
    if (!editTitle.trim()) return;
    onUpdateTask(taskId, editTitle, editTarget);
    setEditingId(null);
  };

  return (
    <section
      aria-label="Daftar tugas dan target sesi"
      className="bg-white dark:bg-[#181C19] border border-[#E5E4DF] dark:border-[#272D28] rounded-2xl p-6 sm:p-8 flex flex-col transition-colors duration-300"
    >
      {/* Header Row */}
      <div className="flex items-baseline justify-between gap-4 pb-5 border-b border-[#ECECE7] dark:border-[#242925]">
        <h1 className="font-display text-lg font-semibold text-[#1F2421] dark:text-[#ECEFEA]">
          Daftar Tugas
        </h1>
        <div className="text-xs text-[#646B66] dark:text-[#98A09A] tabular-nums whitespace-nowrap">
          <span>{activeCount} aktif</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>{completedCount} selesai</span>
        </div>
      </div>

      {/* Add Task Form */}
      <form
        onSubmit={handleSubmit}
        className="py-5 border-b border-[#ECECE7] dark:border-[#242925] space-y-3"
      >
        <div>
          <label htmlFor="new-task-title" className="sr-only">
            Judul tugas baru
          </label>
          <input
            ref={inputRef}
            id="new-task-title"
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Apa yang ingin Anda selesaikan?"
            maxLength={120}
            className="w-full min-h-[44px] px-3.5 py-2.5 text-sm text-[#1F2421] dark:text-[#ECEFEA] placeholder:text-[#8E9590] dark:placeholder:text-[#6B726D] bg-[#F7F7F5] dark:bg-[#121613] border border-[#E5E4DF] dark:border-[#2A302B] rounded-xl focus:outline-none focus:border-[#4A7C59] dark:focus:border-[#6BA67D] focus:bg-white dark:focus:bg-[#181C19] transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#646B66] dark:text-[#98A09A]">Target sesi:</span>
            <div className="inline-flex items-center border border-[#E5E4DF] dark:border-[#2A302B] rounded-lg bg-[#F7F7F5] dark:bg-[#121613]">
              <button
                type="button"
                onClick={() => setNewTarget((v) => Math.max(1, v - 1))}
                aria-label="Kurangi target sesi"
                className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center text-[#646B66] dark:text-[#98A09A] hover:text-[#1F2421] dark:hover:text-[#ECEFEA] transition-colors"
              >
                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <span className="font-mono tabular-nums text-sm font-medium text-[#1F2421] dark:text-[#ECEFEA] min-w-[2ch] text-center px-1">
                {newTarget}
              </span>
              <button
                type="button"
                onClick={() => setNewTarget((v) => Math.min(20, v + 1))}
                aria-label="Tambah target sesi"
                className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center text-[#646B66] dark:text-[#98A09A] hover:text-[#1F2421] dark:hover:text-[#ECEFEA] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={!newTitle.trim()}
            className="min-h-[44px] px-4 py-2 text-sm font-medium text-white bg-[#1F2421] hover:bg-[#323A35] dark:bg-[#4A7C59] dark:hover:bg-[#578E67] disabled:bg-[#D4D6D2] dark:disabled:bg-[#252A26] disabled:text-[#8E9590] dark:disabled:text-[#6B726D] rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Tambah Tugas
          </button>
        </div>
      </form>

      {/* Filter & Clear Completed Row */}
      <div className="py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-[#ECECE7] dark:border-[#242925]">
        <div
          role="tablist"
          aria-label="Filter daftar tugas"
          className="inline-flex items-center gap-1 p-1 bg-[#F4F4F0] dark:bg-[#121513] rounded-lg"
        >
          {FILTER_OPTIONS.map((opt) => {
            const isSelected = filter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setFilter(opt.value)}
                className={`min-h-[34px] px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  isSelected
                    ? 'bg-white dark:bg-[#232824] text-[#1F2421] dark:text-[#ECEFEA] shadow-xs'
                    : 'text-[#646B66] dark:text-[#98A09A] hover:text-[#1F2421] dark:hover:text-[#ECEFEA]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {completedCount > 0 && (
          <button
            type="button"
            onClick={onClearCompleted}
            className="text-xs font-medium text-[#646B66] dark:text-[#98A09A] hover:text-[#1F2421] dark:hover:text-[#ECEFEA] underline-offset-4 hover:underline transition-colors py-1.5 whitespace-nowrap"
          >
            Hapus yang selesai
          </button>
        )}
      </div>

      {/* Task List */}
      <div className="flex-1 min-h-[260px] max-h-[420px] overflow-y-auto divide-y divide-[#ECECE7] dark:divide-[#242925]">
        {tasks.length === 0 ? (
          <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
            <p className="text-sm font-medium text-[#1F2421] dark:text-[#ECEFEA]">
              Belum ada tugas di daftar Anda
            </p>
            <p className="mt-1.5 text-xs text-[#646B66] dark:text-[#98A09A] max-w-xs leading-relaxed">
              Tambahkan tugas beserta target sesi Pomodoro agar setiap sesi fokus lebih terarah.
            </p>
            <button
              type="button"
              onClick={() => inputRef.current?.focus()}
              className="mt-4 min-h-[40px] px-4 py-2 text-xs font-medium text-[#4A7C59] dark:text-[#7EB58D] border border-[#4A7C59]/30 dark:border-[#6BA67D]/35 hover:bg-[#4A7C59]/5 dark:hover:bg-[#6BA67D]/10 rounded-lg transition-colors"
            >
              Tulis tugas pertama
            </button>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <p className="text-sm text-[#646B66] dark:text-[#98A09A]">
              {filter === 'active'
                ? 'Semua tugas sudah selesai dikerjakan.'
                : 'Belum ada tugas yang ditandai selesai.'}
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const isActive = task.id === activeTaskId;
            const isEditing = editingId === task.id;
            const targetReached = task.completedSessions >= task.targetSessions;

            if (isEditing) {
              return (
                <div key={task.id} className="py-3.5 space-y-2.5">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        saveEdit(task.id);
                      } else if (e.key === 'Escape') {
                        cancelEditing();
                      }
                    }}
                    autoFocus
                    maxLength={120}
                    className="w-full min-h-[40px] px-3 py-2 text-sm text-[#1F2421] dark:text-[#ECEFEA] bg-[#F7F7F5] dark:bg-[#121613] border border-[#4A7C59] dark:border-[#6BA67D] rounded-lg focus:outline-none"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#646B66] dark:text-[#98A09A]">Target:</span>
                      <div className="inline-flex items-center border border-[#E5E4DF] dark:border-[#2A302B] rounded-lg bg-[#F7F7F5] dark:bg-[#121613]">
                        <button
                          type="button"
                          onClick={() => setEditTarget((v) => Math.max(1, v - 1))}
                          aria-label="Kurangi target sesi"
                          className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center text-[#646B66] dark:text-[#98A09A] hover:text-[#1F2421] dark:hover:text-[#ECEFEA]"
                        >
                          <Minus className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <span className="font-mono tabular-nums text-xs font-medium text-[#1F2421] dark:text-[#ECEFEA] px-1.5">
                          {editTarget}
                        </span>
                        <button
                          type="button"
                          onClick={() => setEditTarget((v) => Math.min(20, v + 1))}
                          aria-label="Tambah target sesi"
                          className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center text-[#646B66] dark:text-[#98A09A] hover:text-[#1F2421] dark:hover:text-[#ECEFEA]"
                        >
                          <Plus className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={cancelEditing}
                        className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-[#646B66] dark:text-[#98A09A] hover:text-[#1F2421] dark:hover:text-[#ECEFEA] rounded-lg"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={() => saveEdit(task.id)}
                        disabled={!editTitle.trim()}
                        className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-white bg-[#4A7C59] hover:bg-[#3E6A4B] dark:hover:bg-[#578E67] disabled:opacity-50 rounded-lg"
                      >
                        Simpan
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={task.id}
                className={`group py-2.5 px-2 -mx-2 rounded-xl flex items-center gap-2 transition-colors ${
                  isActive
                    ? 'bg-[#F3F6F3] dark:bg-[#1F2721]'
                    : 'hover:bg-[#F9F9F7] dark:hover:bg-[#1E231F]'
                }`}
              >
                {/* Checkbox button with 44px touch target */}
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  aria-label={
                    task.completed
                      ? `Tandai "${task.title}" belum selesai`
                      : `Tandai "${task.title}" selesai`
                  }
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0"
                >
                  <span
                    className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                      task.completed
                        ? 'bg-[#4A7C59] border-[#4A7C59] text-white'
                        : 'border-[#C9CCC6] dark:border-[#3D443E] bg-white dark:bg-[#121613] group-hover:border-[#4A7C59] dark:group-hover:border-[#6BA67D]'
                    }`}
                  >
                    {task.completed && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                  </span>
                </button>

                {/* Task title & status (click to set Active Task) */}
                <button
                  type="button"
                  onClick={() => onSelectActiveTask(task.id)}
                  className="flex-1 min-w-0 text-left py-2 pr-2"
                >
                  <div
                    className={`text-sm font-medium truncate ${
                      task.completed
                        ? 'line-through text-[#8E9590] dark:text-[#6B726D]'
                        : 'text-[#1F2421] dark:text-[#ECEFEA]'
                    }`}
                  >
                    {task.title}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#646B66] dark:text-[#98A09A] tabular-nums">
                    <span className="font-mono">
                      {task.completedSessions}/{task.targetSessions} sesi
                    </span>
                    {isActive && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#3E6A4B] dark:text-[#7EB58D] font-medium">
                          Sedang difokuskan
                        </span>
                      </>
                    )}
                    {!isActive && targetReached && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#4A7C59] dark:text-[#7EB58D]">
                          Target tercapai
                        </span>
                      </>
                    )}
                  </div>
                </button>

                {/* Edit & Delete actions */}
                <div className="flex items-center shrink-0">
                  <button
                    type="button"
                    onClick={() => startEditing(task)}
                    aria-label={`Ubah tugas ${task.title}`}
                    className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#8E9590] dark:text-[#7D857F] hover:text-[#1F2421] dark:hover:text-[#ECEFEA] rounded-lg hover:bg-white dark:hover:bg-[#262C27] transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label={`Hapus tugas ${task.title}`}
                    className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#8E9590] dark:text-[#7D857F] hover:text-[#B9382C] dark:hover:text-[#E57368] rounded-lg hover:bg-white dark:hover:bg-[#262C27] transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
