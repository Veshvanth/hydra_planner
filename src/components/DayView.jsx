import React, { useState, useEffect, useRef } from 'react';
import {
  Clock,
  Pin,
  PinOff,
  Plus,
  Trash2,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Circle,
  Timer,
  Sun,
} from 'lucide-react';
import {
  formatRegionalDate,
  formatRegionalDateLong,
  formatRegionalTime,
} from '../utils/localeConfig.js';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DayView({
  plannerName,
  regionConfig,
  data,
  onAddSchedule,
  onToggleSchedule,
  onDeleteSchedule,
  onAddTask,
  onToggleTask,
  onToggleTaskPersistent,
  onAddTaskFocusMinutes,
  onDeleteTask,
  onShowToast,
}) {
  const [schedTime, setSchedTime] = useState('09:30');
  const [schedTitle, setSchedTitle] = useState('');
  const [schedCat, setSchedCat] = useState('Focus');

  const [taskTitle, setTaskTitle] = useState('');
  const [taskPersistent, setTaskPersistent] = useState(false);

  // Focus timer state
  const openTasks = (data.tasks || []).filter((t) => !t.completed);
  const [linkedTaskId, setLinkedTaskId] = useState(() => openTasks[0]?.id || '');
  const [presetMinutes, setPresetMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!linkedTaskId && openTasks.length > 0) {
      setLinkedTaskId(openTasks[0].id);
    }
  }, [openTasks, linkedTaskId]);

  useEffect(() => {
    if (!timerRunning) return undefined;
    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          setTimerRunning(false);
          if (linkedTaskId) {
            onAddTaskFocusMinutes(linkedTaskId, presetMinutes);
          }
          onShowToast?.(`Focus session complete (${presetMinutes} min logged)`);
          return presetMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [timerRunning, linkedTaskId, presetMinutes, onAddTaskFocusMinutes, onShowToast]);

  const selectPreset = (mins) => {
    setTimerRunning(false);
    setPresetMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const resetTimer = () => {
    setTimerRunning(false);
    setSecondsLeft(presetMinutes * 60);
  };

  const logCurrentFocus = () => {
    const elapsedMin = Math.max(1, Math.round((presetMinutes * 60 - secondsLeft) / 60) || presetMinutes);
    if (linkedTaskId) {
      onAddTaskFocusMinutes(linkedTaskId, elapsedMin);
      onShowToast?.(`Logged ${elapsedMin} focus min to task`);
    }
    resetTimer();
  };

  const handleScheduleSubmit = (e) => {
    e.preventDefault();
    if (!schedTitle.trim()) return;
    onAddSchedule({ time: schedTime, title: schedTitle.trim(), category: schedCat });
    setSchedTitle('');
  };

  const handleTaskSubmit = (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    onAddTask({
      title: taskTitle.trim(),
      dueDay: taskPersistent ? 'Pinned' : 'Today',
      persistent: taskPersistent,
    });
    setTaskTitle('');
    setTaskPersistent(false);
  };

  const now = new Date();
  const schedule = data.schedule || [];
  const tasks = data.tasks || [];
  const pinnedReminders = tasks.filter((t) => t.persistent && !t.completed);
  const regularTasks = tasks.filter((t) => !t.persistent || t.completed);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-6">
      {/* Greeting & Summary Banner */}
      <header className="planner-card p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium mb-1" style={{ color: 'var(--accent)' }}>
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{plannerName} · {regionConfig.flag} {regionConfig.countryName}</span>
            </div>
            <h1 className="font-serif-soft text-2xl sm:text-3xl font-medium">
              {getGreeting()}
            </h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              {formatRegionalDateLong(now, regionConfig)} ({formatRegionalDate(now, regionConfig)})
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="planner-subtle px-3 py-2.5 text-center">
              <div className="text-lg font-semibold">{schedule.filter((s) => s.completed).length}/{schedule.length}</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Blocks</div>
            </div>
            <div className="planner-subtle px-3 py-2.5 text-center">
              <div className="text-lg font-semibold">{openTasks.length}</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Open Tasks</div>
            </div>
            <div className="planner-subtle px-3 py-2.5 text-center">
              <div className="text-lg font-semibold">{pinnedReminders.length}</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Pinned</div>
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Time-blocked Schedule */}
        <section className="lg:col-span-7 planner-card p-5" aria-labelledby="schedule-heading">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 id="schedule-heading" className="font-serif-soft text-xl font-medium">
                Time-Blocked Schedule
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Gentle rhythm for today ({regionConfig.timeFormat} clock)
              </p>
            </div>
            <Clock className="w-4 h-4" style={{ color: 'var(--accent)' }} aria-hidden="true" />
          </div>

          <form onSubmit={handleScheduleSubmit} className="flex flex-wrap gap-2 mb-4">
            <label htmlFor="sched-time" className="visually-hidden">Time</label>
            <input
              id="sched-time"
              type="time"
              value={schedTime}
              onChange={(e) => setSchedTime(e.target.value)}
              className="planner-input px-2.5 py-1.5 text-sm"
            />
            <label htmlFor="sched-title" className="visually-hidden">Schedule block title</label>
            <input
              id="sched-title"
              type="text"
              value={schedTitle}
              onChange={(e) => setSchedTitle(e.target.value)}
              placeholder="Add time block..."
              className="planner-input px-3 py-1.5 text-sm flex-1 min-w-[160px]"
            />
            <label htmlFor="sched-cat" className="visually-hidden">Category</label>
            <select
              id="sched-cat"
              value={schedCat}
              onChange={(e) => setSchedCat(e.target.value)}
              className="planner-input px-2.5 py-1.5 text-sm"
            >
              <option value="Focus">Focus</option>
              <option value="Routine">Routine</option>
              <option value="Meeting">Meeting</option>
              <option value="Wellness">Wellness</option>
              <option value="Admin">Admin</option>
            </select>
            <button
              type="submit"
              className="planner-btn px-3 text-sm text-white flex items-center gap-1"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add</span>
            </button>
          </form>

          {schedule.length === 0 ? (
            <p className="text-sm py-6 text-center" style={{ color: 'var(--text-muted)' }}>
              Your schedule is wide open today. Add a block above or use Hydra at the top.
            </p>
          ) : (
            <ul className="space-y-2">
              {schedule.map((item) => (
                <li
                  key={item.id}
                  className="planner-subtle px-3.5 py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleSchedule(item.id)}
                      aria-label={item.completed ? `Mark "${item.title}" incomplete` : `Mark "${item.title}" complete`}
                      className="p-1 rounded-lg shrink-0"
                      style={{ color: item.completed ? 'var(--accent)' : 'var(--text-muted)' }}
                    >
                      {item.completed ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>
                    <span
                      className="text-xs font-semibold px-2 py-1 rounded-lg shrink-0"
                      style={{
                        backgroundColor: 'var(--bg-card)',
                        color: 'var(--accent)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      {formatRegionalTime(item.time, regionConfig)}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium truncate ${item.completed ? 'line-through opacity-60' : ''}`}
                      >
                        {item.title}
                      </p>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {item.category}{item.dayLabel && item.dayLabel !== 'Today' ? ` · ${item.dayLabel}` : ''}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteSchedule(item.id)}
                    aria-label={`Delete schedule item ${item.title}`}
                    className="p-1.5 rounded-lg opacity-65 hover:opacity-100"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Focus Timer + Persistent Reminders & Tasks */}
        <div className="lg:col-span-5 space-y-6">
          {/* Focus Timer */}
          <section className="planner-card p-5" aria-labelledby="focus-heading">
            <div className="flex items-center justify-between mb-3">
              <h2 id="focus-heading" className="font-serif-soft text-xl font-medium">
                Focus Timer
              </h2>
              <Timer className="w-4 h-4" style={{ color: 'var(--accent)' }} aria-hidden="true" />
            </div>

            <div className="planner-subtle p-4 text-center mb-3">
              <div className="font-serif-soft text-4xl font-semibold tracking-tight tabular-nums">
                {mins}:{secs}
              </div>
              <div className="flex justify-center gap-2 mt-3">
                {[15, 25, 45].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => selectPreset(m)}
                    className="text-xs px-2.5 py-1 rounded-full border font-medium"
                    style={{
                      backgroundColor: presetMinutes === m ? 'var(--accent)' : 'var(--bg-card)',
                      color: presetMinutes === m ? '#FFFFFF' : 'var(--text-muted)',
                      borderColor: 'var(--border)',
                    }}
                  >
                    {m}m
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <div>
                <label htmlFor="focus-task-select" className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                  Linked task
                </label>
                <select
                  id="focus-task-select"
                  value={linkedTaskId}
                  onChange={(e) => setLinkedTaskId(e.target.value)}
                  className="planner-input w-full px-3 py-1.5 text-sm"
                >
                  {openTasks.length === 0 && <option value="">No open tasks</option>}
                  {openTasks.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} ({t.focusMinutes || 0}m logged)
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  className="planner-btn flex-1 px-3 text-sm text-white flex items-center justify-center gap-1.5"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{timerRunning ? 'Pause' : 'Start Focus'}</span>
                </button>
                <button
                  type="button"
                  onClick={resetTimer}
                  aria-label="Reset timer"
                  className="planner-btn px-3 text-sm border flex items-center gap-1"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border)',
                  }}
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={logCurrentFocus}
                  disabled={!linkedTaskId}
                  className="planner-btn px-3 text-xs border disabled:opacity-45"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border)',
                  }}
                >
                  Log min
                </button>
              </div>
            </div>
          </section>

          {/* Tasks & Persistent Reminders */}
          <section className="planner-card p-5" aria-labelledby="tasks-heading">
            <h2 id="tasks-heading" className="font-serif-soft text-xl font-medium mb-1">
              Tasks & Pinned Reminders
            </h2>
            <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
              Pinned reminders stay visible across days until you check them off.
            </p>

            <form onSubmit={handleTaskSubmit} className="space-y-2 mb-4">
              <div className="flex gap-2">
                <label htmlFor="new-task-title" className="visually-hidden">New task or reminder</label>
                <input
                  id="new-task-title"
                  type="text"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="Add task or reminder..."
                  className="planner-input px-3 py-1.5 text-sm flex-1"
                />
                <button
                  type="submit"
                  className="planner-btn px-3 text-sm text-white flex items-center gap-1"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>
              <label htmlFor="pin-new-task" className="inline-flex items-center gap-2 text-xs cursor-pointer" style={{ color: 'var(--text-muted)' }}>
                <input
                  id="pin-new-task"
                  type="checkbox"
                  checked={taskPersistent}
                  onChange={(e) => setTaskPersistent(e.target.checked)}
                />
                <span>Pin as persistent reminder across days</span>
              </label>
            </form>

            {pinnedReminders.length > 0 && (
              <div className="mb-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--accent)' }}>
                  <Pin className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Pinned Reminders</span>
                </div>
                <div className="space-y-2">
                  {pinnedReminders.map((task) => (
                    <div
                      key={task.id}
                      className="p-2.5 rounded-xl border flex items-center justify-between gap-2"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        borderColor: 'var(--border)',
                      }}
                    >
                      <label htmlFor={`task-${task.id}`} className="flex items-center gap-2.5 cursor-pointer min-w-0 flex-1">
                        <input
                          id={`task-${task.id}`}
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => onToggleTask(task.id)}
                        />
                        <span className="text-sm font-medium truncate">{task.title}</span>
                      </label>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleTaskPersistent(task.id)}
                          aria-label={`Unpin ${task.title}`}
                          className="p-1.5 rounded-lg"
                          style={{ color: 'var(--accent)' }}
                        >
                          <PinOff className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTask(task.id)}
                          aria-label={`Delete ${task.title}`}
                          className="p-1.5 rounded-lg opacity-70 hover:opacity-100"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              {regularTasks.map((task) => (
                <div
                  key={task.id}
                  className="planner-subtle px-3 py-2 flex items-center justify-between gap-2"
                >
                  <label htmlFor={`task-${task.id}`} className="flex items-center gap-2.5 cursor-pointer min-w-0 flex-1">
                    <input
                      id={`task-${task.id}`}
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => onToggleTask(task.id)}
                    />
                    <span className={`text-sm truncate ${task.completed ? 'line-through opacity-60' : ''}`}>
                      {task.title}
                    </span>
                  </label>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {task.focusMinutes > 0 && (
                      <span className="text-xs px-1.5 py-0.5 rounded" style={{ color: 'var(--text-muted)' }}>
                        {task.focusMinutes}m
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onToggleTaskPersistent(task.id)}
                      aria-label={`Pin ${task.title}`}
                      className="p-1.5 rounded-lg opacity-65 hover:opacity-100"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task.id)}
                      aria-label={`Delete ${task.title}`}
                      className="p-1.5 rounded-lg opacity-65 hover:opacity-100"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
