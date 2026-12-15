import React, { useState, useMemo, useRef } from 'react';
import {
  Check,
  Download,
  Globe,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { THEMES } from '../themes/palettes.js';
import {
  getCountryList,
  formatMoney,
  formatRegionalDate,
  formatRegionalTime,
  formatUnitValue,
} from '../utils/localeConfig.js';

const PLANNER_PRESETS = ['Hydra-planner', 'Hydra', 'Hydra Daily'];
const QUICK_REGIONS = ['IN', 'AU', 'LR', 'US', 'GB', 'JP'];

export default function SettingsView({
  themeId,
  onSelectTheme,
  plannerName,
  onChangePlannerName,
  regionConfig,
  onSelectCountry,
  onUpdateRegionOverrides,
  llmConfig,
  onUpdateLlmConfig,
  memory,
  onAddMemory,
  onDeleteMemory,
  trash,
  onRestoreTrash,
  onDeleteTrashItem,
  onEmptyTrash,
  onExportJSON,
  onExportCSV,
  onImportJSON,
  onLoadRegionalSample,
  onResetAllData,
}) {
  const [countrySearch, setCountrySearch] = useState('');
  const [memoryInput, setMemoryInput] = useState('');
  const fileInputRef = useRef(null);

  const allCountries = useMemo(() => getCountryList(), []);
  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return allCountries;
    return allCountries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.currency.toLowerCase().includes(q)
    );
  }, [allCountries, countrySearch]);

  const handleFileImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJSON(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const now = new Date();

  return (
    <div className="space-y-6">
      <header className="planner-card p-5 sm:p-6">
        <h1 className="font-serif-soft text-2xl sm:text-3xl font-medium">
          Settings & Preferences
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          Personalize your planner name, paper theme, worldwide country formats, assistant memory, and offline backups.
        </p>
      </header>

      {/* Planner Name */}
      <section className="planner-card p-5 space-y-3" aria-labelledby="name-heading">
        <h2 id="name-heading" className="font-serif-soft text-xl font-medium">
          Planner Identity
        </h2>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex-1">
            <label htmlFor="planner-name-input" className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
              Editable Planner Name
            </label>
            <input
              id="planner-name-input"
              type="text"
              value={plannerName}
              onChange={(e) => onChangePlannerName(e.target.value)}
              className="planner-input w-full px-3.5 py-2 text-sm font-medium"
            />
          </div>
          <div className="flex flex-wrap gap-2 sm:pt-5">
            {PLANNER_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onChangePlannerName(preset)}
                className="text-xs px-3 py-1.5 rounded-full border font-medium"
                style={{
                  backgroundColor: plannerName === preset ? 'var(--accent)' : 'var(--bg-subtle)',
                  color: plannerName === preset ? '#FFFFFF' : 'var(--text-primary)',
                  borderColor: 'var(--border)',
                }}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 6-Theme Visual Swatch Switcher */}
      <section className="planner-card p-5 space-y-4" aria-labelledby="themes-heading">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4" style={{ color: 'var(--accent)' }} aria-hidden="true" />
          <h2 id="themes-heading" className="font-serif-soft text-xl font-medium">
            Color Themes (6 Curated Palettes)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {THEMES.map((theme) => {
            const active = theme.id === themeId;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onSelectTheme(theme.id)}
                aria-pressed={active}
                className="text-left p-3.5 rounded-2xl border transition-all flex flex-col gap-2.5"
                style={{
                  backgroundColor: theme.vars['--bg-card'],
                  color: theme.vars['--text-primary'],
                  borderColor: active ? theme.vars['--accent'] : theme.vars['--border'],
                  boxShadow: active ? `0 0 0 2px ${theme.vars['--accent']}` : undefined,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif-soft font-medium text-base">{theme.name}</span>
                  {active && (
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center text-white"
                      style={{ backgroundColor: theme.vars['--accent'] }}
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  )}
                </div>
                <p className="text-xs" style={{ color: theme.vars['--text-muted'] }}>
                  {theme.description}
                </p>
                <div className="flex items-center gap-1.5 pt-1" aria-hidden="true">
                  {[
                    theme.vars['--bg-primary'],
                    theme.vars['--bg-subtle'],
                    theme.vars['--accent'],
                    theme.vars['--accent-soft'],
                    theme.vars['--text-primary'],
                  ].map((hex, i) => (
                    <span
                      key={i}
                      className="w-5 h-5 rounded-full border"
                      style={{ backgroundColor: hex, borderColor: theme.vars['--border'] }}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Worldwide Country / Region & Live Format Preview */}
      <section className="planner-card p-5 space-y-5" aria-labelledby="region-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4" style={{ color: 'var(--accent)' }} aria-hidden="true" />
            <div>
              <h2 id="region-heading" className="font-serif-soft text-xl font-medium">
                Country & Regional Formats ({allCountries.length} Countries & Territories)
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Active: {regionConfig.flag} {regionConfig.countryName} ({regionConfig.countryCode}) · {regionConfig.activeCurrency}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLoadRegionalSample}
            className="planner-btn px-3 text-xs border flex items-center gap-1.5"
            style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Load {regionConfig.countryCode} Sample Data</span>
          </button>
        </div>

        {/* Live Preview Strip */}
        <div
          className="p-4 rounded-2xl border grid grid-cols-2 sm:grid-cols-4 gap-3"
          style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--border)' }}
          aria-label="Live localization preview strip"
        >
          <div>
            <div className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Currency Preview
            </div>
            <div className="text-base font-semibold mt-0.5 tabular-nums">
              {formatMoney(125000, regionConfig)}
            </div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Date Format
            </div>
            <div className="text-base font-semibold mt-0.5 tabular-nums">
              {formatRegionalDate(now, regionConfig)}
            </div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Clock Format
            </div>
            <div className="text-base font-semibold mt-0.5 tabular-nums">
              {formatRegionalTime('16:30', regionConfig)}
            </div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Units ({regionConfig.units})
            </div>
            <div className="text-base font-semibold mt-0.5 tabular-nums">
              {formatUnitValue(2500, 'water', regionConfig)} · {formatUnitValue(5, 'distance', regionConfig)}
            </div>
          </div>
        </div>

        {/* Dual-currency toggle when applicable (e.g., Liberia LRD / USD) */}
        {regionConfig.secondaryCurrency && (
          <div className="planner-subtle p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-medium">
                Dual-Currency Region Detected ({regionConfig.currency} & {regionConfig.secondaryCurrency})
              </div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Switch active currency anytime for {regionConfig.countryName}.
              </div>
            </div>
            <div className="inline-flex p-1 rounded-xl border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
              {[regionConfig.currency, regionConfig.secondaryCurrency].map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => onUpdateRegionOverrides({ activeCurrency: cur })}
                  className="planner-btn px-3 text-xs font-semibold"
                  style={{
                    backgroundColor: regionConfig.activeCurrency === cur ? 'var(--accent)' : 'transparent',
                    color: regionConfig.activeCurrency === cur ? '#FFFFFF' : 'var(--text-primary)',
                  }}
                >
                  {cur}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Searchable Country Picker */}
        <div className="space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
              <label htmlFor="country-search-input" className="visually-hidden">Search country or currency</label>
              <input
                id="country-search-input"
                type="text"
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
                placeholder="Search any country, code, or currency (e.g. India, AU, Liberia, LRD)..."
                className="planner-input w-full pl-9 pr-3 py-2 text-sm"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_REGIONS.map((code) => {
                const entry = allCountries.find((c) => c.code === code);
                if (!entry) return null;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onSelectCountry(code)}
                    className="text-xs px-2.5 py-1.5 rounded-xl border"
                    style={{
                      backgroundColor: regionConfig.countryCode === code ? 'var(--accent)' : 'var(--bg-subtle)',
                      color: regionConfig.countryCode === code ? '#FFFFFF' : 'var(--text-primary)',
                      borderColor: 'var(--border)',
                    }}
                  >
                    {entry.flag} {entry.code}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            role="listbox"
            aria-label="Country or region selector"
            className="max-h-56 overflow-y-auto rounded-xl border divide-y"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)' }}
          >
            {filteredCountries.length === 0 ? (
              <div className="p-4 text-sm text-center" style={{ color: 'var(--text-muted)' }}>
                No matching countries found.
              </div>
            ) : (
              filteredCountries.map((country) => {
                const selected = country.code === regionConfig.countryCode;
                return (
                  <button
                    key={country.code}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => onSelectCountry(country.code)}
                    className="w-full px-3.5 py-2 text-left text-sm flex items-center justify-between gap-3 transition-colors"
                    style={{
                      backgroundColor: selected ? 'var(--accent-soft)' : 'transparent',
                      borderColor: 'var(--border)',
                    }}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span aria-hidden="true">{country.flag}</span>
                      <span className="font-medium truncate">{country.name}</span>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        ({country.code})
                      </span>
                    </span>
                    <span className="text-xs font-medium shrink-0" style={{ color: 'var(--accent)' }}>
                      {country.currency}
                      {country.secondaryCurrency ? ` / ${country.secondaryCurrency}` : ''}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Format Overrides */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <div>
            <label htmlFor="override-date" className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
              Date Format
            </label>
            <select
              id="override-date"
              value={regionConfig.dateFormat}
              onChange={(e) => onUpdateRegionOverrides({ dateFormat: e.target.value })}
              className="planner-input w-full px-3 py-1.5 text-sm"
            >
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              <option value="DD.MM.YYYY">DD.MM.YYYY</option>
            </select>
          </div>

          <div>
            <label htmlFor="override-time" className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
              Time Format
            </label>
            <select
              id="override-time"
              value={regionConfig.timeFormat}
              onChange={(e) => onUpdateRegionOverrides({ timeFormat: e.target.value })}
              className="planner-input w-full px-3 py-1.5 text-sm"
            >
              <option value="12h">12-hour (AM/PM)</option>
              <option value="24h">24-hour</option>
            </select>
          </div>

          <div>
            <label htmlFor="override-week" className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
              Week Starts On
            </label>
            <select
              id="override-week"
              value={regionConfig.weekStart}
              onChange={(e) => onUpdateRegionOverrides({ weekStart: e.target.value })}
              className="planner-input w-full px-3 py-1.5 text-sm"
            >
              <option value="monday">Monday</option>
              <option value="sunday">Sunday</option>
            </select>
          </div>

          <div>
            <label htmlFor="override-units" className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
              Measurement Units
            </label>
            <select
              id="override-units"
              value={regionConfig.units}
              onChange={(e) => onUpdateRegionOverrides({ units: e.target.value })}
              className="planner-input w-full px-3 py-1.5 text-sm"
            >
              <option value="metric">Metric (ml, L, km, kg)</option>
              <option value="imperial">Imperial (fl oz, mi, lb)</option>
            </select>
          </div>
        </div>
      </section>

      {/* Assistant Memory & Optional LLM API Hook */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="planner-card p-5 space-y-4" aria-labelledby="memory-heading">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} aria-hidden="true" />
            <h2 id="memory-heading" className="font-serif-soft text-xl font-medium">
              Assistant Memory
            </h2>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!memoryInput.trim()) return;
              onAddMemory(memoryInput.trim());
              setMemoryInput('');
            }}
            className="flex gap-2"
          >
            <label htmlFor="new-memory" className="visually-hidden">Add assistant memory</label>
            <input
              id="new-memory"
              type="text"
              value={memoryInput}
              onChange={(e) => setMemoryInput(e.target.value)}
              placeholder="e.g. Vegetarian dinners on weekdays..."
              className="planner-input flex-1 px-3 py-1.5 text-sm"
            />
            <button
              type="submit"
              className="planner-btn px-3 text-sm text-white flex items-center gap-1"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Save</span>
            </button>
          </form>

          <div className="space-y-2">
            {memory.map((item) => (
              <div key={item.id} className="planner-subtle px-3 py-2 flex items-center justify-between gap-2">
                <span className="text-sm">{item.text}</span>
                <button
                  type="button"
                  onClick={() => onDeleteMemory(item.id)}
                  aria-label="Delete memory item"
                  className="p-1 opacity-60 hover:opacity-100"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t space-y-2.5" style={{ borderColor: 'var(--border)' }}>
            <label htmlFor="llm-toggle" className="flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input
                id="llm-toggle"
                type="checkbox"
                checked={Boolean(llmConfig.enabled)}
                onChange={(e) => onUpdateLlmConfig({ enabled: e.target.checked })}
              />
              <span>Enable optional external AI parser endpoint</span>
            </label>
            {llmConfig.enabled && (
              <div className="space-y-2">
                <input
                  type="url"
                  value={llmConfig.endpoint || ''}
                  onChange={(e) => onUpdateLlmConfig({ endpoint: e.target.value })}
                  placeholder="Chat completions endpoint URL"
                  aria-label="LLM endpoint URL"
                  className="planner-input w-full px-3 py-1.5 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={llmConfig.model || ''}
                    onChange={(e) => onUpdateLlmConfig({ model: e.target.value })}
                    placeholder="Model (e.g. gpt-4o-mini)"
                    aria-label="LLM model name"
                    className="planner-input px-3 py-1.5 text-xs"
                  />
                  <input
                    type="password"
                    value={llmConfig.apiKey || ''}
                    onChange={(e) => onUpdateLlmConfig({ apiKey: e.target.value })}
                    placeholder="API key (stored locally)"
                    aria-label="LLM API key"
                    className="planner-input px-3 py-1.5 text-xs"
                  />
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Data, Backups & 30-Day Trash */}
        <section className="planner-card p-5 space-y-4" aria-labelledby="backup-heading">
          <h2 id="backup-heading" className="font-serif-soft text-xl font-medium">
            Data, Backups & 30-Day Trash
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onExportJSON}
              className="planner-btn px-3.5 text-sm border flex items-center justify-center gap-2"
              style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Export JSON Backup</span>
            </button>
            <button
              type="button"
              onClick={onExportCSV}
              className="planner-btn px-3.5 text-sm border flex items-center justify-center gap-2"
              style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Export Money CSV</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="planner-btn px-3.5 text-sm border flex items-center justify-center gap-2"
              style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>Import JSON Backup</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileImport}
              className="hidden"
              aria-label="Import JSON backup file"
            />
            <button
              type="button"
              onClick={onResetAllData}
              className="planner-btn px-3.5 text-sm border flex items-center justify-center gap-2"
              style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)', color: 'var(--text-muted)' }}
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Clear All Items</span>
            </button>
          </div>

          <div className="pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">
                Soft-Delete Trash ({trash.length})
              </span>
              {trash.length > 0 && (
                <button
                  type="button"
                  onClick={onEmptyTrash}
                  className="text-xs underline"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Empty trash
                </button>
              )}
            </div>
            {trash.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Deleted items stay recoverable here for 30 days.
              </p>
            ) : (
              <div className="max-h-44 overflow-y-auto space-y-1.5">
                {trash.map((entry) => (
                  <div key={entry.id} className="planner-subtle px-3 py-2 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <span className="font-medium truncate block">{entry.label}</span>
                      <span style={{ color: 'var(--text-muted)' }}>
                        {entry.kind} · {formatRegionalDate(entry.deletedAt, regionConfig)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onRestoreTrash(entry.id)}
                        aria-label={`Restore ${entry.label}`}
                        className="px-2 py-1 rounded-lg border flex items-center gap-1"
                        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Restore</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTrashItem(entry.id)}
                        aria-label={`Permanently delete ${entry.label}`}
                        className="p-1 opacity-65 hover:opacity-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
