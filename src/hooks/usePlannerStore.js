import { useState, useEffect, useMemo, useCallback } from 'react';
import { DEFAULT_THEME_ID, applyThemeToDocument } from '../themes/palettes.js';
import {
  detectInitialCountryCode,
  getRegionConfig,
  getLocalizedSampleData,
} from '../utils/localeConfig.js';

const STORAGE_KEYS = {
  data: 'hydra_planner_data',
  theme: 'hydra_theme_id',
  region: 'hydra_region_settings',
  meta: 'hydra_planner_meta',
  memory: 'hydra_assistant_memory',
  chat: 'hydra_assistant_chat',
  trash: 'hydra_trash',
};

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function makeId(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function readJSON(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function pruneOldTrash(trashList) {
  const cutoff = Date.now() - THIRTY_DAYS_MS;
  return (Array.isArray(trashList) ? trashList : []).filter(
    (entry) => new Date(entry.deletedAt).getTime() >= cutoff
  );
}

export function usePlannerStore() {
  const [themeId, setThemeIdState] = useState(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEYS.theme) : null;
    return saved || DEFAULT_THEME_ID;
  });

  const [regionState, setRegionState] = useState(() => {
    const saved = readJSON(STORAGE_KEYS.region, null);
    if (saved && saved.countryCode) return saved;
    const detected = detectInitialCountryCode();
    return { countryCode: detected, overrides: {} };
  });

  const regionConfig = useMemo(
    () => getRegionConfig(regionState.countryCode, regionState.overrides || {}),
    [regionState]
  );

  const [meta, setMeta] = useState(() =>
    readJSON(STORAGE_KEYS.meta, {
      plannerName: 'Hydra-planner',
      llmConfig: {
        enabled: false,
        endpoint: '',
        apiKey: '',
        model: 'gpt-4o-mini',
      },
    })
  );

  const [data, setData] = useState(() => {
    const saved = readJSON(STORAGE_KEYS.data, null);
    if (saved && typeof saved === 'object') return saved;
    return getLocalizedSampleData(getRegionConfig(regionState.countryCode, regionState.overrides || {}));
  });

  const [memory, setMemory] = useState(() =>
    readJSON(STORAGE_KEYS.memory, [
      {
        id: 'mem-1',
        text: 'Keep mornings calm; group deep work between 10:00 and 12:00.',
        createdAt: new Date().toISOString(),
      },
    ])
  );

  const [chatMessages, setChatMessages] = useState(() =>
    readJSON(STORAGE_KEYS.chat, [
      {
        id: 'chat-welcome',
        role: 'assistant',
        text: 'Hello — I am Hydra. Tell me about your day, an expense, a grocery run, or ask for a gentle summary.',
        timestamp: new Date().toISOString(),
      },
    ])
  );

  const [trash, setTrash] = useState(() => pruneOldTrash(readJSON(STORAGE_KEYS.trash, [])));
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, tone = 'info') => {
    setToast({ id: Date.now(), message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Apply theme CSS vars immediately whenever themeId changes
  useEffect(() => {
    applyThemeToDocument(themeId);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEYS.theme, themeId);
    }
  }, [themeId]);

  useEffect(() => {
    writeJSON(STORAGE_KEYS.region, regionState);
  }, [regionState]);

  useEffect(() => {
    writeJSON(STORAGE_KEYS.meta, meta);
  }, [meta]);

  useEffect(() => {
    writeJSON(STORAGE_KEYS.data, data);
  }, [data]);

  useEffect(() => {
    writeJSON(STORAGE_KEYS.memory, memory);
  }, [memory]);

  useEffect(() => {
    writeJSON(STORAGE_KEYS.chat, chatMessages);
  }, [chatMessages]);

  useEffect(() => {
    writeJSON(STORAGE_KEYS.trash, trash);
  }, [trash]);

  const setThemeId = useCallback((nextThemeId) => {
    setThemeIdState(nextThemeId);
  }, []);

  const setPlannerName = useCallback((plannerName) => {
    setMeta((prev) => ({ ...prev, plannerName: plannerName || 'Hydra-planner' }));
  }, []);

  const setLlmConfig = useCallback((partial) => {
    setMeta((prev) => ({
      ...prev,
      llmConfig: { ...(prev.llmConfig || {}), ...partial },
    }));
  }, []);

  const setCountryCode = useCallback((countryCode) => {
    setRegionState({ countryCode, overrides: {} });
  }, []);

  const updateRegionOverrides = useCallback((partial) => {
    setRegionState((prev) => ({
      ...prev,
      overrides: { ...(prev.overrides || {}), ...partial },
    }));
  }, []);

  const pushTrash = useCallback((kind, label, payload) => {
    setTrash((prev) =>
      pruneOldTrash([
        {
          id: makeId('trash'),
          kind,
          label,
          payload,
          deletedAt: new Date().toISOString(),
        },
        ...prev,
      ])
    );
  }, []);

  const restoreFromTrash = useCallback((trashId) => {
    setTrash((prev) => {
      const target = prev.find((t) => t.id === trashId);
      if (!target) return prev;
      setData((curr) => {
        const next = { ...curr };
        switch (target.kind) {
          case 'schedule':
            next.schedule = [...(curr.schedule || []), target.payload];
            break;
          case 'task':
            next.tasks = [...(curr.tasks || []), target.payload];
            break;
          case 'habit':
            next.habits = [...(curr.habits || []), target.payload];
            break;
          case 'supplement':
            next.supplements = [...(curr.supplements || []), target.payload];
            break;
          case 'movement':
            next.movements = [target.payload, ...(curr.movements || [])];
            break;
          case 'grocery':
            next.groceries = [...(curr.groceries || []), target.payload];
            break;
          case 'transaction':
            next.transactions = [target.payload, ...(curr.transactions || [])];
            break;
          case 'savingsGoal':
            next.savingsGoals = [...(curr.savingsGoals || []), target.payload];
            break;
          case 'note':
            next.notes = [target.payload, ...(curr.notes || [])];
            break;
          case 'vision':
            next.visionBoard = [target.payload, ...(curr.visionBoard || [])];
            break;
          default:
            break;
        }
        return next;
      });
      showToast(`Restored "${target.label}"`);
      return prev.filter((t) => t.id !== trashId);
    });
  }, [showToast]);

  const permanentlyDeleteTrash = useCallback((trashId) => {
    setTrash((prev) => prev.filter((t) => t.id !== trashId));
  }, []);

  const emptyTrash = useCallback(() => {
    setTrash([]);
    showToast('Trash emptied');
  }, [showToast]);

  // Schedule actions
  const addScheduleItem = useCallback((item) => {
    const newItem = {
      id: makeId('sch'),
      time: item.time || '09:00',
      title: item.title,
      category: item.category || 'Event',
      dayLabel: item.dayLabel || 'Today',
      completed: false,
    };
    setData((prev) => ({
      ...prev,
      schedule: [...(prev.schedule || []), newItem].sort((a, b) =>
        (a.time || '').localeCompare(b.time || '')
      ),
    }));
  }, []);

  const toggleScheduleItem = useCallback((id) => {
    setData((prev) => ({
      ...prev,
      schedule: (prev.schedule || []).map((s) =>
        s.id === id ? { ...s, completed: !s.completed } : s
      ),
    }));
  }, []);

  const deleteScheduleItem = useCallback((id) => {
    setData((prev) => {
      const target = (prev.schedule || []).find((s) => s.id === id);
      if (target) pushTrash('schedule', target.title, target);
      return { ...prev, schedule: (prev.schedule || []).filter((s) => s.id !== id) };
    });
  }, [pushTrash]);

  // Task actions
  const addTask = useCallback((task) => {
    const newTask = {
      id: makeId('tsk'),
      title: task.title,
      dueDay: task.dueDay || 'Today',
      persistent: Boolean(task.persistent),
      completed: false,
      focusMinutes: task.focusMinutes || 25,
    };
    setData((prev) => ({
      ...prev,
      tasks: [newTask, ...(prev.tasks || [])],
    }));
  }, []);

  const toggleTask = useCallback((id) => {
    setData((prev) => ({
      ...prev,
      tasks: (prev.tasks || []).map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      ),
    }));
  }, []);

  const toggleTaskPersistent = useCallback((id) => {
    setData((prev) => ({
      ...prev,
      tasks: (prev.tasks || []).map((t) =>
        t.id === id ? { ...t, persistent: !t.persistent, dueDay: !t.persistent ? 'Pinned' : 'Today' } : t
      ),
    }));
  }, []);

  const addTaskFocusMinutes = useCallback((id, minutes) => {
    setData((prev) => ({
      ...prev,
      tasks: (prev.tasks || []).map((t) =>
        t.id === id ? { ...t, focusMinutes: (t.focusMinutes || 0) + minutes } : t
      ),
    }));
  }, []);

  const deleteTask = useCallback((id) => {
    setData((prev) => {
      const target = (prev.tasks || []).find((t) => t.id === id);
      if (target) pushTrash('task', target.title, target);
      return { ...prev, tasks: (prev.tasks || []).filter((t) => t.id !== id) };
    });
  }, [pushTrash]);

  // Health actions
  const addHabit = useCallback((title) => {
    setData((prev) => ({
      ...prev,
      habits: [...(prev.habits || []), { id: makeId('hab'), title, streak: 0, doneToday: false }],
    }));
  }, []);

  const toggleHabitToday = useCallback((id) => {
    setData((prev) => ({
      ...prev,
      habits: (prev.habits || []).map((h) => {
        if (h.id !== id) return h;
        const nextDone = !h.doneToday;
        return {
          ...h,
          doneToday: nextDone,
          streak: nextDone ? h.streak + 1 : Math.max(0, h.streak - 1),
        };
      }),
    }));
  }, []);

  const deleteHabit = useCallback((id) => {
    setData((prev) => {
      const target = (prev.habits || []).find((h) => h.id === id);
      if (target) pushTrash('habit', target.title, target);
      return { ...prev, habits: (prev.habits || []).filter((h) => h.id !== id) };
    });
  }, [pushTrash]);

  const toggleRoutineStep = useCallback((period, id) => {
    setData((prev) => ({
      ...prev,
      routines: {
        ...(prev.routines || {}),
        [period]: ((prev.routines || {})[period] || []).map((step) =>
          step.id === id ? { ...step, done: !step.done } : step
        ),
      },
    }));
  }, []);

  const addRoutineStep = useCallback((period, title) => {
    setData((prev) => ({
      ...prev,
      routines: {
        ...(prev.routines || {}),
        [period]: [...((prev.routines || {})[period] || []), { id: makeId('rt'), title, done: false }],
      },
    }));
  }, []);

  const deleteRoutineStep = useCallback((period, id) => {
    setData((prev) => ({
      ...prev,
      routines: {
        ...(prev.routines || {}),
        [period]: ((prev.routines || {})[period] || []).filter((step) => step.id !== id),
      },
    }));
  }, []);

  const logHydration = useCallback((deltaMl) => {
    setData((prev) => ({
      ...prev,
      hydrationMl: Math.max(0, (prev.hydrationMl || 0) + deltaMl),
    }));
  }, []);

  const setHydrationGoal = useCallback((goalMl) => {
    setData((prev) => ({
      ...prev,
      hydrationGoalMl: Math.max(500, Number(goalMl) || 2500),
    }));
  }, []);

  const addSupplement = useCallback((name, dose = '1 dose') => {
    setData((prev) => ({
      ...prev,
      supplements: [...(prev.supplements || []), { id: makeId('sup'), name, dose, taken: false }],
    }));
  }, []);

  const toggleSupplement = useCallback((id) => {
    setData((prev) => ({
      ...prev,
      supplements: (prev.supplements || []).map((s) =>
        s.id === id ? { ...s, taken: !s.taken } : s
      ),
    }));
  }, []);

  const deleteSupplement = useCallback((id) => {
    setData((prev) => {
      const target = (prev.supplements || []).find((s) => s.id === id);
      if (target) pushTrash('supplement', target.name, target);
      return { ...prev, supplements: (prev.supplements || []).filter((s) => s.id !== id) };
    });
  }, [pushTrash]);

  const addMovement = useCallback((entry) => {
    setData((prev) => ({
      ...prev,
      movements: [
        {
          id: makeId('mov'),
          title: entry.title,
          distanceKm: Number(entry.distanceKm) || 0,
          durationMin: Number(entry.durationMin) || 20,
          date: entry.date || new Date().toISOString().slice(0, 10),
        },
        ...(prev.movements || []),
      ],
    }));
  }, []);

  const deleteMovement = useCallback((id) => {
    setData((prev) => {
      const target = (prev.movements || []).find((m) => m.id === id);
      if (target) pushTrash('movement', target.title, target);
      return { ...prev, movements: (prev.movements || []).filter((m) => m.id !== id) };
    });
  }, [pushTrash]);

  // Home & Money actions
  const updateMenuDay = useCallback((dayName, field, value) => {
    setData((prev) => ({
      ...prev,
      weeklyMenu: (prev.weeklyMenu || []).map((row) =>
        row.day === dayName ? { ...row, [field]: value } : row
      ),
    }));
  }, []);

  const syncMenuToGroceries = useCallback(() => {
    let addedCount = 0;
    setData((prev) => {
      const existingNames = new Set(
        (prev.groceries || []).map((g) => g.name.trim().toLowerCase())
      );
      const newItems = [];
      for (const day of prev.weeklyMenu || []) {
        const ingredients = Array.isArray(day.ingredients)
          ? day.ingredients
          : String(day.ingredients || '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);
        for (const ing of ingredients) {
          const key = ing.trim().toLowerCase();
          if (key && !existingNames.has(key)) {
            existingNames.add(key);
            newItems.push({
              id: makeId('gro'),
              name: ing.trim(),
              quantity: '1',
              category: 'From Menu',
              checked: false,
            });
          }
        }
      }
      addedCount = newItems.length;
      return {
        ...prev,
        groceries: [...(prev.groceries || []), ...newItems],
      };
    });
    showToast(
      addedCount > 0
        ? `Synced ${addedCount} menu ingredient${addedCount > 1 ? 's' : ''} to Grocery List`
        : 'All weekly menu ingredients are already on your Grocery List'
    );
  }, [showToast]);

  const addGroceryItem = useCallback((item) => {
    setData((prev) => ({
      ...prev,
      groceries: [
        ...(prev.groceries || []),
        {
          id: makeId('gro'),
          name: item.name,
          quantity: item.quantity || '1',
          category: item.category || 'Groceries',
          checked: false,
        },
      ],
    }));
  }, []);

  const toggleGroceryItem = useCallback((id) => {
    setData((prev) => ({
      ...prev,
      groceries: (prev.groceries || []).map((g) =>
        g.id === id ? { ...g, checked: !g.checked } : g
      ),
    }));
  }, []);

  const clearCheckedGroceries = useCallback(() => {
    setData((prev) => ({
      ...prev,
      groceries: (prev.groceries || []).filter((g) => !g.checked),
    }));
  }, []);

  const deleteGroceryItem = useCallback((id) => {
    setData((prev) => {
      const target = (prev.groceries || []).find((g) => g.id === id);
      if (target) pushTrash('grocery', target.name, target);
      return { ...prev, groceries: (prev.groceries || []).filter((g) => g.id !== id) };
    });
  }, [pushTrash]);

  const addTransaction = useCallback(
    (tx) => {
      setData((prev) => ({
        ...prev,
        transactions: [
          {
            id: makeId('tx'),
            type: tx.type || 'expense',
            title: tx.title,
            amount: Number(tx.amount) || 0,
            category: tx.category || (tx.type === 'income' ? 'Income' : 'General'),
            date: tx.date || new Date().toISOString().slice(0, 10),
            currency: tx.currency || regionConfig.activeCurrency,
          },
          ...(prev.transactions || []),
        ],
      }));
    },
    [regionConfig.activeCurrency]
  );

  const deleteTransaction = useCallback((id) => {
    setData((prev) => {
      const target = (prev.transactions || []).find((t) => t.id === id);
      if (target) pushTrash('transaction', target.title, target);
      return { ...prev, transactions: (prev.transactions || []).filter((t) => t.id !== id) };
    });
  }, [pushTrash]);

  const updateBudget = useCallback((category, limit) => {
    setData((prev) => ({
      ...prev,
      budgets: { ...(prev.budgets || {}), [category]: Math.max(0, Number(limit) || 0) },
    }));
  }, []);

  const addSavingsGoal = useCallback((goal) => {
    setData((prev) => ({
      ...prev,
      savingsGoals: [
        ...(prev.savingsGoals || []),
        {
          id: makeId('sav'),
          title: goal.title,
          targetAmount: Number(goal.targetAmount) || 0,
          savedAmount: Number(goal.savedAmount) || 0,
          targetDate: goal.targetDate || '',
        },
      ],
    }));
  }, []);

  const contributeSavingsGoal = useCallback((id, delta) => {
    setData((prev) => ({
      ...prev,
      savingsGoals: (prev.savingsGoals || []).map((g) =>
        g.id === id
          ? { ...g, savedAmount: Math.max(0, (g.savedAmount || 0) + Number(delta || 0)) }
          : g
      ),
    }));
  }, []);

  const deleteSavingsGoal = useCallback((id) => {
    setData((prev) => {
      const target = (prev.savingsGoals || []).find((g) => g.id === id);
      if (target) pushTrash('savingsGoal', target.title, target);
      return { ...prev, savingsGoals: (prev.savingsGoals || []).filter((g) => g.id !== id) };
    });
  }, [pushTrash]);

  // Notes & Vision Board actions
  const addNote = useCallback((note) => {
    setData((prev) => ({
      ...prev,
      notes: [
        {
          id: makeId('note'),
          title: note.title || 'Untitled note',
          content: note.content || '',
          tags: note.tags || [],
          updatedAt: new Date().toISOString().slice(0, 10),
        },
        ...(prev.notes || []),
      ],
    }));
  }, []);

  const updateNote = useCallback((id, patch) => {
    setData((prev) => ({
      ...prev,
      notes: (prev.notes || []).map((n) =>
        n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString().slice(0, 10) } : n
      ),
    }));
  }, []);

  const deleteNote = useCallback((id) => {
    setData((prev) => {
      const target = (prev.notes || []).find((n) => n.id === id);
      if (target) pushTrash('note', target.title, target);
      return { ...prev, notes: (prev.notes || []).filter((n) => n.id !== id) };
    });
  }, [pushTrash]);

  const addVisionGoal = useCallback((goal) => {
    setData((prev) => ({
      ...prev,
      visionBoard: [
        {
          id: makeId('vis'),
          title: goal.title,
          subtitle: goal.subtitle || '',
          targetDate: goal.targetDate || '',
          category: goal.category || 'Life',
          accent: goal.accent || '#4A7B82',
          imageUrl: goal.imageUrl || '',
        },
        ...(prev.visionBoard || []),
      ],
    }));
  }, []);

  const deleteVisionGoal = useCallback((id) => {
    setData((prev) => {
      const target = (prev.visionBoard || []).find((v) => v.id === id);
      if (target) pushTrash('vision', target.title, target);
      return { ...prev, visionBoard: (prev.visionBoard || []).filter((v) => v.id !== id) };
    });
  }, [pushTrash]);

  // Memory & Chat actions
  const addMemoryItem = useCallback((text) => {
    if (!text?.trim()) return;
    setMemory((prev) => [
      { id: makeId('mem'), text: text.trim(), createdAt: new Date().toISOString() },
      ...prev,
    ]);
  }, []);

  const deleteMemoryItem = useCallback((id) => {
    setMemory((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const addChatMessage = useCallback((msg) => {
    setChatMessages((prev) => [
      ...prev,
      { id: makeId('chat'), timestamp: new Date().toISOString(), ...msg },
    ]);
  }, []);

  const clearChatHistory = useCallback(() => {
    setChatMessages([
      {
        id: makeId('chat'),
        role: 'assistant',
        text: 'Conversation cleared. Ready whenever you are.',
        timestamp: new Date().toISOString(),
      },
    ]);
  }, []);

  // Commit Assistant Confirmation Card proposals
  const commitProposals = useCallback(
    (proposals) => {
      const checked = (proposals || []).filter((p) => p.selected);
      if (!checked.length) return 0;

      for (const item of checked) {
        const section = item.targetSection;
        if (section === 'Schedule') {
          addScheduleItem({
            time: item.time || '09:00',
            title: item.title,
            category: item.category || 'Event',
            dayLabel: item.dayLabel || 'Today',
          });
        } else if (section === 'Pinned Reminders' || section === 'Tasks') {
          addTask({
            title: item.title,
            dueDay: section === 'Pinned Reminders' ? 'Pinned' : item.dayLabel || 'Today',
            persistent: section === 'Pinned Reminders' || Boolean(item.persistent),
          });
        } else if (section === 'Expenses' || section === 'Income') {
          addTransaction({
            type: section === 'Income' ? 'income' : 'expense',
            title: item.title,
            amount: Number(item.amount) || 0,
            category: item.category || (section === 'Income' ? 'Income' : 'General'),
            currency: item.currency || regionConfig.activeCurrency,
          });
        } else if (section === 'Groceries') {
          addGroceryItem({
            name: item.title,
            quantity: item.quantity || '1',
            category: 'Groceries',
          });
        } else if (section === 'Hydration') {
          logHydration(item.waterMl || 250);
        } else if (section === 'Supplements') {
          addSupplement(item.title, item.quantity || '1 dose');
        } else if (section === 'Movement') {
          addMovement({
            title: item.title,
            distanceKm: item.distanceKm || 0,
            durationMin: item.durationMin || 25,
          });
        }
      }

      showToast(`Added ${checked.length} item${checked.length > 1 ? 's' : ''} to ${meta.plannerName}`);
      return checked.length;
    },
    [
      addScheduleItem,
      addTask,
      addTransaction,
      addGroceryItem,
      logHydration,
      addSupplement,
      addMovement,
      regionConfig.activeCurrency,
      meta.plannerName,
      showToast,
    ]
  );

  // Export / Import / Sample Refresh
  const exportBackupJSON = useCallback(() => {
    const payload = {
      app: 'Hydra-planner',
      exportedAt: new Date().toISOString(),
      themeId,
      regionState,
      meta,
      data,
      memory,
      trash,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hydra-planner-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Exported JSON backup');
  }, [themeId, regionState, meta, data, memory, trash, showToast]);

  const exportExpensesCSV = useCallback(() => {
    const rows = [
      ['Date', 'Type', 'Title', 'Category', 'Amount', 'Currency'],
      ...(data.transactions || []).map((t) => [
        t.date,
        t.type,
        `"${String(t.title || '').replace(/"/g, '""')}"`,
        `"${String(t.category || '').replace(/"/g, '""')}"`,
        t.amount,
        t.currency || regionConfig.activeCurrency,
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hydra-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Exported transactions CSV');
  }, [data.transactions, regionConfig.activeCurrency, showToast]);

  const importBackupJSON = useCallback(
    (rawText) => {
      try {
        const parsed = JSON.parse(rawText);
        if (parsed.themeId) setThemeIdState(parsed.themeId);
        if (parsed.regionState?.countryCode) setRegionState(parsed.regionState);
        if (parsed.meta) setMeta(parsed.meta);
        if (parsed.data) setData(parsed.data);
        if (Array.isArray(parsed.memory)) setMemory(parsed.memory);
        if (Array.isArray(parsed.trash)) setTrash(pruneOldTrash(parsed.trash));
        showToast('Backup restored successfully');
        return true;
      } catch {
        showToast('Invalid JSON backup file', 'error');
        return false;
      }
    },
    [showToast]
  );

  const loadRegionalSampleData = useCallback(() => {
    setData(getLocalizedSampleData(regionConfig));
    showToast(`Loaded sample planner data for ${regionConfig.countryName}`);
  }, [regionConfig, showToast]);

  const resetAllData = useCallback(() => {
    const empty = {
      schedule: [],
      tasks: [],
      habits: [],
      routines: { morning: [], evening: [] },
      hydrationMl: 0,
      hydrationGoalMl: 2500,
      supplements: [],
      movements: [],
      weeklyMenu: [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
      ].map((day) => ({ day, breakfast: '', lunch: '', dinner: '', ingredients: [] })),
      groceries: [],
      transactions: [],
      budgets: { Groceries: 0, 'Food & Drink': 0, Transport: 0, Bills: 0, Health: 0 },
      savingsGoals: [],
      notes: [],
      visionBoard: [],
    };
    setData(empty);
    setTrash([]);
    showToast('Cleared planner items');
  }, [showToast]);

  return {
    themeId,
    setThemeId,
    regionConfig,
    regionState,
    setCountryCode,
    updateRegionOverrides,
    plannerName: meta.plannerName || 'Hydra-planner',
    setPlannerName,
    llmConfig: meta.llmConfig || {},
    setLlmConfig,
    data,
    memory,
    addMemoryItem,
    deleteMemoryItem,
    chatMessages,
    addChatMessage,
    clearChatHistory,
    trash,
    restoreFromTrash,
    permanentlyDeleteTrash,
    emptyTrash,
    toast,
    showToast,
    commitProposals,
    addScheduleItem,
    toggleScheduleItem,
    deleteScheduleItem,
    addTask,
    toggleTask,
    toggleTaskPersistent,
    addTaskFocusMinutes,
    deleteTask,
    addHabit,
    toggleHabitToday,
    deleteHabit,
    toggleRoutineStep,
    addRoutineStep,
    deleteRoutineStep,
    logHydration,
    setHydrationGoal,
    addSupplement,
    toggleSupplement,
    deleteSupplement,
    addMovement,
    deleteMovement,
    updateMenuDay,
    syncMenuToGroceries,
    addGroceryItem,
    toggleGroceryItem,
    clearCheckedGroceries,
    deleteGroceryItem,
    addTransaction,
    deleteTransaction,
    updateBudget,
    addSavingsGoal,
    contributeSavingsGoal,
    deleteSavingsGoal,
    addNote,
    updateNote,
    deleteNote,
    addVisionGoal,
    deleteVisionGoal,
    exportBackupJSON,
    exportExpensesCSV,
    importBackupJSON,
    loadRegionalSampleData,
    resetAllData,
  };
}
