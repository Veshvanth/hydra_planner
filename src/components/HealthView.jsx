import React, { useState } from 'react';
import {
  Droplets,
  Flame,
  Footprints,
  Moon,
  Pill,
  Plus,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react';
import { formatRegionalDate, formatUnitValue } from '../utils/localeConfig.js';

export default function HealthView({
  regionConfig,
  data,
  onAddHabit,
  onToggleHabitToday,
  onDeleteHabit,
  onToggleRoutineStep,
  onAddRoutineStep,
  onDeleteRoutineStep,
  onLogHydration,
  onAddSupplement,
  onToggleSupplement,
  onDeleteSupplement,
  onAddMovement,
  onDeleteMovement,
}) {
  const [habitInput, setHabitInput] = useState('');
  const [morningInput, setMorningInput] = useState('');
  const [eveningInput, setEveningInput] = useState('');
  const [supName, setSupName] = useState('');
  const [supDose, setSupDose] = useState('');
  const [moveTitle, setMoveTitle] = useState('');
  const [moveDist, setMoveDist] = useState('');
  const [moveMin, setMoveMin] = useState('30');

  const isImperial = regionConfig.units === 'imperial';
  const hydrationMl = data.hydrationMl || 0;
  const hydrationGoalMl = data.hydrationGoalMl || 2500;
  const hydrationPct = Math.min(100, Math.round((hydrationMl / hydrationGoalMl) * 100));

  const smallCupMl = isImperial ? 237 : 250; // ~8 fl oz or 250 ml
  const bottleMl = isImperial ? 473 : 500; // ~16 fl oz or 500 ml

  const handleMovementSubmit = (e) => {
    e.preventDefault();
    if (!moveTitle.trim()) return;
    const rawDist = Number.parseFloat(moveDist) || 0;
    const distanceKm = isImperial ? Number((rawDist * 1.60934).toFixed(2)) : rawDist;
    onAddMovement({
      title: moveTitle.trim(),
      distanceKm,
      durationMin: Number.parseInt(moveMin, 10) || 20,
    });
    setMoveTitle('');
    setMoveDist('');
  };

  return (
    <div className="space-y-6">
      <header className="planner-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif-soft text-2xl sm:text-3xl font-medium">
              Health & Daily Care
            </h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              Habits, skincare & calm routines, hydration ({regionConfig.units} units), supplements, and movement.
            </p>
          </div>
          <span
            className="text-xs font-medium px-3 py-1.5 rounded-full"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            Units: {isImperial ? 'Imperial (fl oz, mi)' : 'Metric (ml/L, km)'}
          </span>
        </div>
      </header>

      {/* Daily Habits Grid */}
      <section className="planner-card p-5" aria-labelledby="habits-heading">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} aria-hidden="true" />
            <h2 id="habits-heading" className="font-serif-soft text-xl font-medium">
              Daily Habits
            </h2>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!habitInput.trim()) return;
              onAddHabit(habitInput.trim());
              setHabitInput('');
            }}
            className="flex gap-2"
          >
            <label htmlFor="new-habit-input" className="visually-hidden">New daily habit</label>
            <input
              id="new-habit-input"
              type="text"
              value={habitInput}
              onChange={(e) => setHabitInput(e.target.value)}
              placeholder="New habit..."
              className="planner-input px-3 py-1 text-sm w-44 sm:w-56"
            />
            <button
              type="submit"
              className="planner-btn px-3 text-sm text-white flex items-center gap-1"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add</span>
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(data.habits || []).map((habit) => (
            <div
              key={habit.id}
              className="planner-subtle p-3.5 flex items-center justify-between gap-2"
              style={{
                borderColor: habit.doneToday ? 'var(--accent)' : 'var(--border)',
              }}
            >
              <label htmlFor={`habit-${habit.id}`} className="flex items-center gap-2.5 cursor-pointer min-w-0 flex-1">
                <input
                  id={`habit-${habit.id}`}
                  type="checkbox"
                  checked={habit.doneToday}
                  onChange={() => onToggleHabitToday(habit.id)}
                />
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{habit.title}</div>
                  <div className="inline-flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                    <Flame className="w-3 h-3" style={{ color: 'var(--accent)' }} aria-hidden="true" />
                    <span>{habit.streak} day streak</span>
                  </div>
                </div>
              </label>
              <button
                type="button"
                onClick={() => onDeleteHabit(habit.id)}
                aria-label={`Delete habit ${habit.title}`}
                className="p-1.5 rounded-lg opacity-65 hover:opacity-100"
                style={{ color: 'var(--text-muted)' }}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Morning & Evening Care Routines */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          { key: 'morning', title: 'Morning Care Routine', Icon: Sun, val: morningInput, setVal: setMorningInput },
          { key: 'evening', title: 'Evening Care Routine', Icon: Moon, val: eveningInput, setVal: setEveningInput },
        ].map(({ key, title, Icon, val, setVal }) => {
          const steps = (data.routines && data.routines[key]) || [];
          return (
            <section key={key} className="planner-card p-5" aria-labelledby={`routine-${key}`}>
              <div className="flex items-center justify-between mb-3">
                <h2 id={`routine-${key}`} className="font-serif-soft text-xl font-medium flex items-center gap-2">
                  <Icon className="w-4 h-4" style={{ color: 'var(--accent)' }} aria-hidden="true" />
                  <span>{title}</span>
                </h2>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {steps.filter((s) => s.done).length}/{steps.length}
                </span>
              </div>

              <div className="space-y-2 mb-3">
                {steps.map((step) => (
                  <div key={step.id} className="planner-subtle px-3 py-2 flex items-center justify-between gap-2">
                    <label htmlFor={`rt-${step.id}`} className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0">
                      <input
                        id={`rt-${step.id}`}
                        type="checkbox"
                        checked={step.done}
                        onChange={() => onToggleRoutineStep(key, step.id)}
                      />
                      <span className={`text-sm truncate ${step.done ? 'line-through opacity-60' : ''}`}>
                        {step.title}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => onDeleteRoutineStep(key, step.id)}
                      aria-label={`Remove ${step.title}`}
                      className="p-1 opacity-60 hover:opacity-100"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!val.trim()) return;
                  onAddRoutineStep(key, val.trim());
                  setVal('');
                }}
                className="flex gap-2"
              >
                <label htmlFor={`add-${key}`} className="visually-hidden">Add {key} routine step</label>
                <input
                  id={`add-${key}`}
                  type="text"
                  value={val}
                  onChange={(e) => setVal(e.target.value)}
                  placeholder={`Add ${key} step...`}
                  className="planner-input px-3 py-1 text-sm flex-1"
                />
                <button
                  type="submit"
                  className="planner-btn px-3 text-sm border"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border)',
                  }}
                >
                  Add
                </button>
              </form>
            </section>
          );
        })}
      </div>

      {/* Hydration & Supplements + Movement */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="planner-card p-5 space-y-5" aria-labelledby="hydration-heading">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 id="hydration-heading" className="font-serif-soft text-xl font-medium flex items-center gap-2">
                <Droplets className="w-4 h-4" style={{ color: 'var(--accent)' }} aria-hidden="true" />
                <span>Hydration</span>
              </h2>
              <span className="text-sm font-semibold">
                {formatUnitValue(hydrationMl, 'water', regionConfig)} / {formatUnitValue(hydrationGoalMl, 'water', regionConfig)}
              </span>
            </div>

            <progress
              max={hydrationGoalMl}
              value={Math.min(hydrationMl, hydrationGoalMl)}
              aria-label="Daily hydration progress"
              className="w-full h-2.5 rounded-full overflow-hidden"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {hydrationPct}% of daily goal
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onLogHydration(-smallCupMl)}
                  className="planner-btn px-2.5 text-xs border"
                  style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
                >
                  -{formatUnitValue(smallCupMl, 'water', regionConfig)}
                </button>
                <button
                  type="button"
                  onClick={() => onLogHydration(smallCupMl)}
                  className="planner-btn px-3 text-xs text-white"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  +{formatUnitValue(smallCupMl, 'water', regionConfig)}
                </button>
                <button
                  type="button"
                  onClick={() => onLogHydration(bottleMl)}
                  className="planner-btn px-3 text-xs text-white"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  +{formatUnitValue(bottleMl, 'water', regionConfig)}
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
            <h3 className="font-serif-soft text-lg font-medium flex items-center gap-2 mb-3">
              <Pill className="w-4 h-4" style={{ color: 'var(--accent)' }} aria-hidden="true" />
              <span>Supplements</span>
            </h3>
            <div className="space-y-2 mb-3">
              {(data.supplements || []).map((sup) => (
                <div key={sup.id} className="planner-subtle px-3 py-2 flex items-center justify-between gap-2">
                  <label htmlFor={`sup-${sup.id}`} className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0">
                    <input
                      id={`sup-${sup.id}`}
                      type="checkbox"
                      checked={sup.taken}
                      onChange={() => onToggleSupplement(sup.id)}
                    />
                    <span className={`text-sm ${sup.taken ? 'line-through opacity-60' : ''}`}>
                      {sup.name}
                    </span>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      ({sup.dose})
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => onDeleteSupplement(sup.id)}
                    aria-label={`Delete supplement ${sup.name}`}
                    className="p-1 opacity-60 hover:opacity-100"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!supName.trim()) return;
                onAddSupplement(supName.trim(), supDose.trim() || '1 dose');
                setSupName('');
                setSupDose('');
              }}
              className="flex flex-wrap gap-2"
            >
              <label htmlFor="sup-name" className="visually-hidden">Supplement name</label>
              <input
                id="sup-name"
                type="text"
                value={supName}
                onChange={(e) => setSupName(e.target.value)}
                placeholder="Supplement..."
                className="planner-input px-3 py-1 text-sm flex-1 min-w-[120px]"
              />
              <label htmlFor="sup-dose" className="visually-hidden">Dose</label>
              <input
                id="sup-dose"
                type="text"
                value={supDose}
                onChange={(e) => setSupDose(e.target.value)}
                placeholder="Dose (e.g. 500 mg)"
                className="planner-input px-3 py-1 text-sm w-32"
              />
              <button
                type="submit"
                className="planner-btn px-3 text-sm border"
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
              >
                Add
              </button>
            </form>
          </div>
        </section>

        {/* Movement Log */}
        <section className="planner-card p-5" aria-labelledby="movement-heading">
          <div className="flex items-center justify-between mb-3">
            <h2 id="movement-heading" className="font-serif-soft text-xl font-medium flex items-center gap-2">
              <Footprints className="w-4 h-4" style={{ color: 'var(--accent)' }} aria-hidden="true" />
              <span>Movement Log</span>
            </h2>
          </div>

          <form onSubmit={handleMovementSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-2 mb-4">
            <label htmlFor="move-title" className="visually-hidden">Activity</label>
            <input
              id="move-title"
              type="text"
              value={moveTitle}
              onChange={(e) => setMoveTitle(e.target.value)}
              placeholder="Walk, yoga, run..."
              className="planner-input px-3 py-1.5 text-sm sm:col-span-5"
            />
            <label htmlFor="move-dist" className="visually-hidden">Distance</label>
            <input
              id="move-dist"
              type="number"
              step="0.1"
              value={moveDist}
              onChange={(e) => setMoveDist(e.target.value)}
              placeholder={isImperial ? 'Miles' : 'Km'}
              className="planner-input px-3 py-1.5 text-sm sm:col-span-3"
            />
            <label htmlFor="move-min" className="visually-hidden">Minutes</label>
            <input
              id="move-min"
              type="number"
              value={moveMin}
              onChange={(e) => setMoveMin(e.target.value)}
              placeholder="Min"
              className="planner-input px-3 py-1.5 text-sm sm:col-span-2"
            />
            <button
              type="submit"
              className="planner-btn px-3 text-sm text-white sm:col-span-2"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              Log
            </button>
          </form>

          <div className="space-y-2.5">
            {(data.movements || []).map((entry) => (
              <div key={entry.id} className="planner-subtle p-3 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-medium">{entry.title}</div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {entry.durationMin} min
                    {entry.distanceKm > 0 ? ` · ${formatUnitValue(entry.distanceKm, 'distance', regionConfig)}` : ''}
                    {entry.date ? ` · ${formatRegionalDate(entry.date, regionConfig)}` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteMovement(entry.id)}
                  aria-label={`Delete movement ${entry.title}`}
                  className="p-1.5 rounded-lg opacity-65 hover:opacity-100"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
