// Deterministic offline-first natural language parser + optional LLM hook for Hydra-planner

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

const CURRENCY_SYMBOLS_REGEX = /(A\$|L\$|CA\$|NZ\$|S\$|HK\$|R\$|GH₵|[₹$€£¥₦₩₱฿₫₺₪৳])/;
const CURRENCY_CODES_REGEX = /\b(INR|AUD|LRD|USD|EUR|GBP|CAD|NZD|SGD|JPY|CNY|NGN|KES|GHS|ZAR|AED|SAR|BRL|CHF|PHP|THB|VND|PKR|BDT|LKR|NPR|Rs\.?)\b/i;

const SYMBOL_TO_CODE = {
  '₹': 'INR',
  'A$': 'AUD',
  'L$': 'LRD',
  'CA$': 'CAD',
  'NZ$': 'NZD',
  'S$': 'SGD',
  'HK$': 'HKD',
  '€': 'EUR',
  '£': 'GBP',
  '¥': 'JPY',
  '₦': 'NGN',
  '₩': 'KRW',
  '₱': 'PHP',
  '฿': 'THB',
  '₫': 'VND',
  '₺': 'TRY',
  '₪': 'ILS',
  '৳': 'BDT',
};

function makeId(prefix = 'prop') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function capitalize(str) {
  if (!str) return '';
  const trimmed = str.trim();
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function parseLocalizedNumber(raw) {
  if (!raw) return NaN;
  const cleaned = String(raw).replace(/,/g, '').trim();
  const num = Number.parseFloat(cleaned);
  return Number.isFinite(num) ? num : NaN;
}

function extractDayLabel(text) {
  const lower = text.toLowerCase();
  if (/\btomorrow\b/.test(lower)) return 'Tomorrow';
  if (/\btoday\b/.test(lower)) return 'Today';
  if (/\bnext week\b/.test(lower)) return 'Next week';
  for (const day of WEEKDAYS) {
    if (new RegExp(`\\b${day}\\b`, 'i').test(lower)) {
      return capitalize(day);
    }
  }
  return 'Today';
}

function extractTime(text) {
  // Match 10:30 am, 7pm, 18:00, at 10, at 4:15
  const explicit = text.match(/\b(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
  if (explicit) {
    let hour = Number(explicit[1]);
    const minute = Number(explicit[2] || '0');
    const meridiem = explicit[3].toLowerCase();
    if (hour >= 1 && hour <= 12 && minute >= 0 && minute <= 59) {
      if (meridiem === 'pm' && hour < 12) hour += 12;
      if (meridiem === 'am' && hour === 12) hour = 0;
      return {
        time: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
        matched: explicit[0],
      };
    }
  }

  const twentyFour = text.match(/\b(?:at\s+)?([01]?\d|2[0-3]):([0-5]\d)\b/);
  if (twentyFour) {
    return {
      time: `${String(Number(twentyFour[1])).padStart(2, '0')}:${twentyFour[2]}`,
      matched: twentyFour[0],
    };
  }

  const bareAt = text.match(/\bat\s+(\d{1,2})\b/i);
  if (bareAt) {
    const hour = Number(bareAt[1]);
    if (hour >= 0 && hour <= 23) {
      // Heuristic: "at 1..6" in everyday speech usually means PM unless 7..11
      const normalized = hour >= 1 && hour <= 6 ? hour + 12 : hour;
      return {
        time: `${String(normalized).padStart(2, '0')}:00`,
        matched: bareAt[0],
      };
    }
  }

  return null;
}

function inferMoneyCategory(text) {
  const lower = text.toLowerCase();
  if (/\b(coffee|tea|chai|lunch|dinner|breakfast|cafe|restaurant|pizza|snack|drink|latte|flat white|meal)\b/.test(lower)) {
    return 'Food & Drink';
  }
  if (/\b(grocer|milk|rice|bread|veg|fruit|eggs|supermarket|market|produce|dal|flour)\b/.test(lower)) {
    return 'Groceries';
  }
  if (/\b(uber|lyft|taxi|cab|bus|metro|train|fuel|petrol|diesel|flight|ticket|parking|transit|opal)\b/.test(lower)) {
    return 'Transport';
  }
  if (/\b(doctor|dentist|pharmacy|medicine|vitamin|clinic|gym|yoga|therapy|hospital)\b/.test(lower)) {
    return 'Health';
  }
  if (/\b(rent|electric|water bill|internet|wifi|phone|utility|subscription|insurance|tax|bill)\b/.test(lower)) {
    return 'Bills';
  }
  return 'General';
}

function splitClauses(text) {
  if (!text) return [];
  // Split on newlines, semicolons, commas NOT followed by a digit, or conjunctions (" and ", " also ", " then ")
  const rawParts = text
    .split(/(?:\r?\n|;|,(?!\d)|\s+(?:and|also|then)\s+)/i)
    .map((s) => s.trim())
    .filter(Boolean);

  // Propagate "groceries:" prefix across comma-separated items
  const expanded = [];
  let inGroceryList = false;
  for (const part of rawParts) {
    if (/^grocer(?:y|ies)\s*:/i.test(part)) {
      inGroceryList = true;
      expanded.push(part);
    } else if (inGroceryList && !/(?:\d+\s*(?:am|pm)|₹|\$|spent|paid|remind|drank|ran|walked)/i.test(part)) {
      expanded.push(`buy ${part}`);
    } else {
      inGroceryList = false;
      expanded.push(part);
    }
  }
  return expanded;
}

function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getDynamicCurrencyCodesRegex(regionConfig) {
  const extras = [
    regionConfig?.activeCurrency,
    regionConfig?.currency,
    regionConfig?.secondaryCurrency,
  ]
    .filter((c) => c && /^[A-Z]{3}$/i.test(c))
    .map((c) => escapeRegExp(c));

  const base = 'INR|AUD|LRD|USD|EUR|GBP|CAD|NZD|SGD|JPY|CNY|NGN|KES|GHS|ZAR|AED|SAR|BRL|CHF|PHP|THB|VND|PKR|BDT|LKR|NPR|Rs\\.?';
  const combined = extras.length ? `${extras.join('|')}|${base}` : base;
  return new RegExp(`\\b(${combined})\\b`, 'i');
}

function detectCurrencyAndAmount(clause, regionConfig) {
  const activeCurrency = regionConfig?.activeCurrency || regionConfig?.currency || 'USD';
  const dynamicCodes = [
    regionConfig?.activeCurrency,
    regionConfig?.currency,
    regionConfig?.secondaryCurrency,
  ].filter((c) => c && /^[A-Z]{3}$/i.test(c));
  const codeAlternatives = [
    ...new Set([
      ...dynamicCodes,
      'INR', 'AUD', 'LRD', 'USD', 'EUR', 'GBP', 'CAD', 'NZD', 'SGD', 'JPY',
      'NGN', 'KES', 'GHS', 'ZAR', 'AED', 'SAR', 'CHF', 'PHP', 'THB', 'VND',
      'PKR', 'BDT', 'LKR', 'NPR',
    ]),
  ].join('|');

  // Pattern 1: Symbol before number (e.g. ₹1,25,000.00, A$45.50, L$500, $12)
  const symMatch = clause.match(
    /(A\$|L\$|CA\$|NZ\$|S\$|HK\$|R\$|GH₵|[₹$€£¥₦₩₱฿₫₺₪৳])\s*(\d[\d,]*(?:\.\d+)?)/
  );
  if (symMatch) {
    const sym = symMatch[1];
    const amount = parseLocalizedNumber(symMatch[2]);
    const currency =
      sym === '$'
        ? ['AUD', 'LRD', 'CAD', 'NZD', 'SGD', 'HKD', 'USD'].includes(activeCurrency)
          ? activeCurrency
          : 'USD'
        : SYMBOL_TO_CODE[sym] || activeCurrency;
    return { amount, currency, matched: symMatch[0] };
  }

  // Pattern 2: Code/Alias before or after number (e.g. Rs 450, INR 1200, 500 LRD, 40 AUD)
  const codeBefore = clause.match(
    new RegExp(`\\b(${codeAlternatives}|Rs\\.?)\\s*(\\d[\\d,]*(?:\\.\\d+)?)\\b`, 'i')
  );
  if (codeBefore) {
    const rawCode = codeBefore[1].toUpperCase().replace('.', '');
    return {
      amount: parseLocalizedNumber(codeBefore[2]),
      currency: rawCode === 'RS' ? 'INR' : rawCode,
      matched: codeBefore[0],
    };
  }

  const codeAfter = clause.match(
    new RegExp(`\\b(\\d[\\d,]*(?:\\.\\d+)?)\\s*(${codeAlternatives}|Rs\\.?|bucks|dollars|rupees)\\b`, 'i')
  );
  if (codeAfter) {
    const rawUnit = codeAfter[2].toUpperCase().replace('.', '');
    const mapped =
      rawUnit === 'RS' || rawUnit === 'RUPEES'
        ? 'INR'
        : rawUnit === 'BUCKS' || rawUnit === 'DOLLARS'
          ? ['AUD', 'LRD', 'CAD', 'NZD', 'SGD', 'USD'].includes(activeCurrency)
            ? activeCurrency
            : 'USD'
          : rawUnit;
    return {
      amount: parseLocalizedNumber(codeAfter[1]),
      currency: mapped,
      matched: codeAfter[0],
    };
  }

  // Pattern 3: Money keyword + bare number ("spent 450 on dinner", "paid 25 for cab", "salary 5000")
  const hasMoneyVerb = /\b(spent|paid|cost|received|salary|income|earned|refund|bonus|bought\s+.+?\s+for)\b/i.test(clause);
  if (hasMoneyVerb) {
    const bareNum = clause.match(/\b(\d[\d,]*(?:\.\d+)?)\b/);
    if (bareNum) {
      return {
        amount: parseLocalizedNumber(bareNum[1]),
        currency: activeCurrency,
        matched: bareNum[0],
      };
    }
  }

  return null;
}

function classifyClause(clause, regionConfig) {
  const lower = clause.toLowerCase();
  const activeCurrency = regionConfig?.activeCurrency || regionConfig?.currency || 'USD';
  const dayLabel = extractDayLabel(clause);

  // 1. Money (Expense / Income)
  const moneyHit = detectCurrencyAndAmount(clause, regionConfig);
  const dynamicCurrencyCodesRegex = getDynamicCurrencyCodesRegex(regionConfig);
  const isMoneyKeyword =
    CURRENCY_SYMBOLS_REGEX.test(clause) ||
    CURRENCY_CODES_REGEX.test(clause) ||
    dynamicCurrencyCodesRegex.test(clause) ||
    /\b(spent|paid|bought\s+.+?\s+for|received|salary|income|earned|refund|bonus)\b/i.test(lower);

  if (moneyHit && isMoneyKeyword && Number.isFinite(moneyHit.amount)) {
    const isIncome = /\b(received|salary|income|earned|refund|bonus|got paid|paycheck|freelance payout)\b/i.test(lower);
    let cleanedTitle = clause
      .replace(moneyHit.matched, '')
      .replace(/\b(spent|paid|received|earned|bought|for|on|from|at)\b/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleanedTitle) {
      cleanedTitle = isIncome ? 'Income entry' : 'Expense entry';
    }
    return {
      id: makeId('prop'),
      targetGroup: 'Home & Money',
      targetSection: isIncome ? 'Income' : 'Expenses',
      type: 'money',
      moneyType: isIncome ? 'income' : 'expense',
      title: capitalize(cleanedTitle),
      amount: moneyHit.amount,
      currency: moneyHit.currency || activeCurrency,
      time: '',
      dayLabel,
      quantity: '',
      category: isIncome ? 'Income' : inferMoneyCategory(clause),
      persistent: false,
      selected: true,
    };
  }

  // 2. Health / Habit Log
  const waterMatch = clause.match(/\b(?:drank|drink|had|water)?\s*(\d+(?:\.\d+)?)\s*(ml|l|liters?|litres?|fl\s*oz|oz|glasses?|cups?)\b.*?\b(?:water|hydration)?\b/i);
  const isWater = /\b(water|hydrat|drank)\b/i.test(lower) && waterMatch;
  if (isWater) {
    const qty = Number.parseFloat(waterMatch[1]);
    const unit = waterMatch[2].toLowerCase();
    let waterMl = 250;
    if (unit.startsWith('l')) waterMl = Math.round(qty * 1000);
    else if (unit.includes('oz')) waterMl = Math.round(qty * 29.5735);
    else if (unit.startsWith('glass') || unit.startsWith('cup')) waterMl = Math.round(qty * 250);
    else waterMl = Math.round(qty);

    return {
      id: makeId('prop'),
      targetGroup: 'Health',
      targetSection: 'Hydration',
      type: 'health',
      healthKind: 'water',
      title: `Hydration (${waterMl} ml)`,
      waterMl,
      amount: null,
      currency: activeCurrency,
      time: '',
      dayLabel,
      quantity: `${qty} ${unit}`,
      category: 'Hydration',
      persistent: false,
      selected: true,
    };
  }

  if (/\b(took|vitamin|supplement|magnesium|omega|probiotic|zinc|iron|creatine|b12|d3)\b/i.test(lower)) {
    const cleaned = clause.replace(/\b(took|take|my|daily)\b/gi, '').replace(/\s+/g, ' ').trim();
    return {
      id: makeId('prop'),
      targetGroup: 'Health',
      targetSection: 'Supplements',
      type: 'health',
      healthKind: 'supplement',
      title: capitalize(cleaned || clause),
      amount: null,
      currency: activeCurrency,
      time: '',
      dayLabel,
      quantity: '1 dose',
      category: 'Supplements',
      persistent: false,
      selected: true,
    };
  }

  const moveMatch = clause.match(/\b(ran|run|walked|walk|jogged|cycled|biked|swam|yoga|pilates|workout|stretched|meditated|gym)\b/i);
  if (moveMatch && !/\bat\s+\d/i.test(lower)) {
    const distMatch = clause.match(/(\d+(?:\.\d+)?)\s*(km|kilometers?|mi|miles?)\b/i);
    const durMatch = clause.match(/(\d+)\s*(min|mins|minutes?|hrs?|hours?)\b/i);
    let distanceKm = 0;
    if (distMatch) {
      const val = Number.parseFloat(distMatch[1]);
      distanceKm = /mi/i.test(distMatch[2]) ? Number((val * 1.60934).toFixed(1)) : val;
    }
    let durationMin = 30;
    if (durMatch) {
      const val = Number.parseInt(durMatch[1], 10);
      durationMin = /hr|hour/i.test(durMatch[2]) ? val * 60 : val;
    }
    return {
      id: makeId('prop'),
      targetGroup: 'Health',
      targetSection: 'Movement',
      type: 'health',
      healthKind: 'movement',
      title: capitalize(clause),
      distanceKm,
      durationMin,
      amount: null,
      currency: activeCurrency,
      time: '',
      dayLabel,
      quantity: durMatch ? `${durationMin} min` : distMatch ? `${distMatch[1]} ${distMatch[2]}` : '',
      category: 'Movement',
      persistent: false,
      selected: true,
    };
  }

  // 3. Schedule Event
  const timeInfo = extractTime(clause);
  const hasEventKeyword = /\b(dentist|doctor|meeting|call with|flight|class|gym at|appointment|standup|sync|session|interview|lunch with|dinner with)\b/i.test(lower);
  if (timeInfo || hasEventKeyword) {
    let cleanedTitle = clause;
    if (timeInfo?.matched) {
      cleanedTitle = cleanedTitle.replace(timeInfo.matched, '');
    }
    cleanedTitle = cleanedTitle
      .replace(/\b(today|tomorrow|next week|monday|tuesday|wednesday|thursday|friday|saturday|sunday|on)\b/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    return {
      id: makeId('prop'),
      targetGroup: 'Day',
      targetSection: 'Schedule',
      type: 'event',
      title: capitalize(cleanedTitle || clause),
      amount: null,
      currency: activeCurrency,
      time: timeInfo?.time || '09:00',
      dayLabel,
      quantity: '',
      category: 'Event',
      persistent: false,
      selected: true,
    };
  }

  // 4. Grocery Item
  const qtyUnitMatch = clause.match(/\b(\d+(?:\.\d+)?\s*(?:kg|g|grams?|l|ml|lb|lbs|oz|pack(?:s)?(?:\s+of\s+\d+)?|dozen|bottles?|cans?|bunches?|loaf|loaves|cartons?|bags?)|a\s+dozen)\b/i);
  const hasGroceryTrigger = /^(?:buy|get|pick up|need|grocer(?:y|ies):?|order)\b/i.test(lower) || /\b(groceries|grocery)\b/i.test(lower);
  if (hasGroceryTrigger || qtyUnitMatch) {
    let itemTitle = clause
      .replace(/^(?:grocer(?:y|ies)\s*:?|buy|get|pick up|need|order)\s+/i, '')
      .trim();
    let quantity = '1';
    if (qtyUnitMatch) {
      quantity = qtyUnitMatch[1].trim();
      itemTitle = itemTitle.replace(qtyUnitMatch[0], '').replace(/\b(of)\b/i, '').replace(/\s+/g, ' ').trim();
    }
    if (itemTitle) {
      return {
        id: makeId('prop'),
        targetGroup: 'Home & Money',
        targetSection: 'Groceries',
        type: 'grocery',
        title: capitalize(itemTitle),
        amount: null,
        currency: activeCurrency,
        time: '',
        dayLabel,
        quantity,
        category: 'Groceries',
        persistent: false,
        selected: true,
      };
    }
  }

  // 5. Task / Persistent Reminder (default fallback)
  const isPersistent = /\b(remind|don't forget|dont forget|urgent|remember to|pin)\b/i.test(lower);
  const cleanedTask = clause
    .replace(/^(?:remind me to|remind me|don't forget to|dont forget to|remember to|urgent:?|todo:?)\s*/i, '')
    .replace(/\b(today|tomorrow|next week)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    id: makeId('prop'),
    targetGroup: 'Day',
    targetSection: isPersistent ? 'Pinned Reminders' : 'Tasks',
    type: 'task',
    title: capitalize(cleanedTask || clause),
    amount: null,
    currency: activeCurrency,
    time: '',
    dayLabel: isPersistent && dayLabel === 'Today' ? 'Pinned' : dayLabel,
    quantity: '',
    category: isPersistent ? 'Reminder' : 'Task',
    persistent: isPersistent,
    selected: true,
  };
}

export function parseUserMessage(text, regionConfig) {
  const trimmed = String(text || '').trim();
  if (!trimmed) return [];
  const clauses = splitClauses(trimmed);
  return clauses.map((clause) => classifyClause(clause, regionConfig));
}

export async function parseWithOptionalLLM(text, regionConfig, llmConfig, memoryItems = []) {
  const localFallback = parseUserMessage(text, regionConfig);
  if (!llmConfig?.enabled || !llmConfig?.endpoint || !llmConfig?.apiKey) {
    return { proposals: localFallback, source: 'local' };
  }

  try {
    const systemPrompt = [
      'You are Hydra, a calm personal life-planner parser.',
      `User region: ${regionConfig.countryName} (${regionConfig.countryCode}), currency ${regionConfig.activeCurrency}, units ${regionConfig.units}.`,
      memoryItems.length ? `User preferences/memory: ${memoryItems.map((m) => m.text).join('; ')}` : '',
      'Extract actions from the user message as a JSON array of objects with fields: targetGroup ("Day"|"Home & Money"|"Health"), targetSection ("Schedule"|"Tasks"|"Pinned Reminders"|"Expenses"|"Income"|"Groceries"|"Hydration"|"Supplements"|"Movement"), type ("event"|"task"|"money"|"grocery"|"health"), title, amount (number|null), moneyType ("expense"|"income"), time ("HH:MM"|""), dayLabel, quantity, category, persistent (boolean). Return ONLY valid JSON.',
    ]
      .filter(Boolean)
      .join('\n');

    const res = await fetch(llmConfig.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${llmConfig.apiKey}`,
      },
      body: JSON.stringify({
        model: llmConfig.model || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: text },
        ],
        temperature: 0.1,
      }),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const rawContent = data?.choices?.[0]?.message?.content || '';
    const jsonMatch = rawContent.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error('No JSON array in LLM response');
    const parsed = JSON.parse(jsonMatch[0]);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return { proposals: localFallback, source: 'local' };
    }
    return {
      proposals: parsed.map((item) => ({
        id: makeId('prop'),
        targetGroup: item.targetGroup || 'Day',
        targetSection: item.targetSection || 'Tasks',
        type: item.type || 'task',
        moneyType: item.moneyType || 'expense',
        title: item.title || 'Untitled item',
        amount: item.amount ?? null,
        currency: regionConfig.activeCurrency,
        time: item.time || '',
        dayLabel: item.dayLabel || 'Today',
        quantity: item.quantity || '',
        category: item.category || 'General',
        persistent: Boolean(item.persistent),
        selected: true,
      })),
      source: 'llm',
    };
  } catch {
    return { proposals: localFallback, source: 'local' };
  }
}

export function generateAssistantChatReply(message, state, regionConfig, formatMoneyFn) {
  const lower = String(message || '').toLowerCase();
  const openTasks = (state.tasks || []).filter((t) => !t.completed);
  const pinnedTasks = openTasks.filter((t) => t.persistent);
  const expenses = (state.transactions || []).filter((t) => t.type === 'expense');
  const totalSpent = expenses.reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const incomeTotal = (state.transactions || [])
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  if (/\b(summary|today|overview|day|agenda|how is my day)\b/.test(lower)) {
    const eventsCount = (state.schedule || []).length;
    return `Here is your calm snapshot for today: you have ${eventsCount} scheduled blocks, ${openTasks.length} open tasks (${pinnedTasks.length} pinned reminders), and ${state.hydrationMl || 0} ml of water logged. Take things one block at a time.`;
  }

  if (/\b(spend|spent|money|budget|expense|income|balance|finance)\b/.test(lower)) {
    return `So far you have logged ${formatMoneyFn(totalSpent, regionConfig)} in expenses against ${formatMoneyFn(incomeTotal, regionConfig)} in income (${regionConfig.countryName} · ${regionConfig.activeCurrency}).`;
  }

  if (/\b(grocer|shop|menu|meal|cook|dinner|eat)\b/.test(lower)) {
    const unchecked = (state.groceries || []).filter((g) => !g.checked);
    const preview = unchecked.slice(0, 4).map((g) => g.name).join(', ');
    return unchecked.length
      ? `You have ${unchecked.length} items left on your grocery list${preview ? ` (${preview})` : ''}. You can also sync ingredients directly from your 7-day Weekly Menu in Home & Money.`
      : 'Your grocery list is all checked off right now.';
  }

  const parsed = parseUserMessage(message, regionConfig);
  if (parsed.length > 0) {
    const summary = parsed
      .map((p) => `${p.targetGroup} → ${p.targetSection}: "${p.title}"`)
      .join(' · ');
    return {
      text: `I understood ${parsed.length} item${parsed.length > 1 ? 's' : ''} (${summary}). Would you like me to add them to your planner?`,
      proposals: parsed,
    };
  }

  return 'I am listening quietly offline. Tell me about a task, expense, schedule event, grocery item, or ask for your daily or spending summary.';
}
