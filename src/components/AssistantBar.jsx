import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Mic,
  MicOff,
  Check,
  X,
  ArrowRight,
  Clock,
  Pin,
  Wallet,
  ShoppingBasket,
  HeartPulse,
  CalendarClock,
  ListTodo,
} from 'lucide-react';
import { parseUserMessage, parseWithOptionalLLM } from '../utils/nlpParser.js';
import { formatMoney, formatRegionalTime } from '../utils/localeConfig.js';

const SECTION_OPTIONS = [
  { group: 'Day', section: 'Schedule' },
  { group: 'Day', section: 'Tasks' },
  { group: 'Day', section: 'Pinned Reminders' },
  { group: 'Home & Money', section: 'Expenses' },
  { group: 'Home & Money', section: 'Income' },
  { group: 'Home & Money', section: 'Groceries' },
  { group: 'Health', section: 'Hydration' },
  { group: 'Health', section: 'Supplements' },
  { group: 'Health', section: 'Movement' },
];

function getSectionIcon(section) {
  switch (section) {
    case 'Schedule':
      return CalendarClock;
    case 'Pinned Reminders':
      return Pin;
    case 'Expenses':
    case 'Income':
      return Wallet;
    case 'Groceries':
      return ShoppingBasket;
    case 'Hydration':
    case 'Supplements':
    case 'Movement':
      return HeartPulse;
    default:
      return ListTodo;
  }
}

export default function AssistantBar({
  regionConfig,
  llmConfig,
  memory,
  onCommitProposals,
}) {
  const [input, setInput] = useState('');
  const [proposals, setProposals] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [parseSource, setParseSource] = useState('local');
  const recognitionRef = useRef(null);

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const toggleDictation = () => {
    if (!speechSupported) return;
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = regionConfig?.locale || 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((r) => r[0]?.transcript || '')
        .join(' ')
        .trim();
      setInput(transcript);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    if (llmConfig?.enabled && llmConfig?.endpoint && llmConfig?.apiKey) {
      setIsParsing(true);
      const result = await parseWithOptionalLLM(trimmed, regionConfig, llmConfig, memory);
      setProposals(result.proposals);
      setParseSource(result.source);
      setIsParsing(false);
    } else {
      const parsed = parseUserMessage(trimmed, regionConfig);
      setProposals(parsed);
      setParseSource('local');
    }
  };

  const updateProposal = (id, patch) => {
    setProposals((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, ...patch };
        if (patch.targetSection) {
          const match = SECTION_OPTIONS.find((opt) => opt.section === patch.targetSection);
          if (match) updated.targetGroup = match.group;
          updated.persistent = patch.targetSection === 'Pinned Reminders';
        }
        return updated;
      })
    );
  };

  const handleAddSelected = () => {
    const count = onCommitProposals(proposals);
    if (count > 0) {
      setProposals([]);
      setInput('');
    }
  };

  const handleCancel = () => {
    setProposals([]);
  };

  const selectedCount = proposals.filter((p) => p.selected).length;
  const examplePrompt = `Spent ${regionConfig.currencySymbol}450 on groceries, dentist at 4:30 pm, buy 2 kg rice, remind me to pay internet bill`;

  return (
    <section aria-label="Hydra quick capture assistant" className="mb-6">
      <form
        onSubmit={handleSubmit}
        className="planner-card p-2.5 sm:p-3 flex items-center gap-2 sm:gap-3"
      >
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          aria-hidden="true"
        >
          <Sparkles className="w-4 h-4" />
        </div>

        <label htmlFor="hydra-assistant-input" className="visually-hidden">
          Tell Hydra your day in one message
        </label>
        <input
          id="hydra-assistant-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tell Hydra your day in one message..."
          className="flex-1 bg-transparent border-0 outline-none text-sm sm:text-base min-w-0"
          style={{ color: 'var(--text-primary)' }}
        />

        {speechSupported && (
          <button
            type="button"
            onClick={toggleDictation}
            aria-label={isListening ? 'Stop voice dictation' : 'Start voice dictation'}
            aria-pressed={isListening}
            className="planner-btn px-2.5 flex items-center justify-center border"
            style={{
              backgroundColor: isListening ? 'var(--accent)' : 'var(--bg-subtle)',
              color: isListening ? '#FFFFFF' : 'var(--text-primary)',
              borderColor: 'var(--border)',
            }}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
        )}

        <button
          type="submit"
          disabled={isParsing || !input.trim()}
          className="planner-btn px-3.5 sm:px-4 flex items-center gap-1.5 text-sm text-white disabled:opacity-45"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          <span>{isParsing ? 'Parsing...' : 'Parse'}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </form>

      {proposals.length === 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-2 px-1">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Try:
          </span>
          <button
            type="button"
            onClick={() => setInput(examplePrompt)}
            className="text-xs px-2.5 py-1 rounded-full border text-left transition-opacity hover:opacity-85"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border)',
              color: 'var(--text-muted)',
            }}
          >
            {examplePrompt}
          </button>
        </div>
      )}

      {proposals.length > 0 && (
        <div
          role="region"
          aria-label="Confirmation card for parsed planner entries"
          className="planner-card mt-3 p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b" style={{ borderColor: 'var(--border)' }}>
            <div>
              <h2 className="font-serif-soft text-base sm:text-lg font-medium">
                Confirm before adding to your planner
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Review, adjust sections or amounts, and approve only what belongs ({parseSource === 'llm' ? 'AI-assisted' : 'Offline local parser'}).
              </p>
            </div>
            <span
              className="text-xs font-medium px-2.5 py-1 rounded-full"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              {selectedCount} of {proposals.length} selected
            </span>
          </div>

          <div className="space-y-2.5">
            {proposals.map((item) => {
              const Icon = getSectionIcon(item.targetSection);
              const isMoney = item.targetSection === 'Expenses' || item.targetSection === 'Income';
              return (
                <div
                  key={item.id}
                  className="planner-subtle p-3 flex flex-col sm:flex-row sm:items-center gap-3"
                  style={{ opacity: item.selected ? 1 : 0.6 }}
                >
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <input
                      id={`prop-check-${item.id}`}
                      type="checkbox"
                      checked={item.selected}
                      onChange={(e) => updateProposal(item.id, { selected: e.target.checked })}
                      aria-label={`Include ${item.title}`}
                      className="w-4 h-4 shrink-0"
                    />
                    <span
                      className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full shrink-0"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent)',
                      }}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {item.targetGroup} → {item.targetSection}
                      </span>
                    </span>
                    <label htmlFor={`prop-title-${item.id}`} className="visually-hidden">
                      Item title
                    </label>
                    <input
                      id={`prop-title-${item.id}`}
                      type="text"
                      value={item.title}
                      onChange={(e) => updateProposal(item.id, { title: e.target.value })}
                      className="planner-input px-2.5 py-1 text-sm flex-1 min-w-[140px]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    {isMoney && (
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                          {regionConfig.currencySymbol}
                        </span>
                        <label htmlFor={`prop-amt-${item.id}`} className="visually-hidden">
                          Amount
                        </label>
                        <input
                          id={`prop-amt-${item.id}`}
                          type="number"
                          step="any"
                          value={item.amount ?? ''}
                          onChange={(e) =>
                            updateProposal(item.id, {
                              amount: e.target.value === '' ? 0 : Number(e.target.value),
                            })
                          }
                          className="planner-input px-2 py-1 text-sm w-28"
                        />
                        {Number.isFinite(Number(item.amount)) && (
                          <span className="text-xs px-1.5" style={{ color: 'var(--text-muted)' }}>
                            ({formatMoney(item.amount, { ...regionConfig, activeCurrency: item.currency || regionConfig.activeCurrency })})
                          </span>
                        )}
                      </div>
                    )}

                    {item.targetSection === 'Schedule' && item.time && (
                      <span
                        className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-lg border"
                        style={{
                          backgroundColor: 'var(--bg-card)',
                          borderColor: 'var(--border)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        {item.dayLabel} · {formatRegionalTime(item.time, regionConfig)}
                      </span>
                    )}

                    {item.targetSection === 'Groceries' && item.quantity && (
                      <span
                        className="text-xs px-2 py-1 rounded-lg border"
                        style={{
                          backgroundColor: 'var(--bg-card)',
                          borderColor: 'var(--border)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        Qty: {item.quantity}
                      </span>
                    )}

                    <label htmlFor={`prop-sec-${item.id}`} className="visually-hidden">
                      Target section
                    </label>
                    <select
                      id={`prop-sec-${item.id}`}
                      value={item.targetSection}
                      onChange={(e) => updateProposal(item.id, { targetSection: e.target.value })}
                      className="planner-input px-2.5 py-1 text-xs"
                    >
                      {SECTION_OPTIONS.map((opt) => (
                        <option key={opt.section} value={opt.section}>
                          {opt.group} → {opt.section}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleCancel}
              className="planner-btn px-3.5 text-sm border flex items-center gap-1.5"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border)',
                color: 'var(--text-primary)',
              }}
            >
              <X className="w-4 h-4" aria-hidden="true" />
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAddSelected}
              disabled={selectedCount === 0}
              className="planner-btn px-4 text-sm text-white flex items-center gap-1.5 disabled:opacity-45"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              Add Selected ({selectedCount})
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
