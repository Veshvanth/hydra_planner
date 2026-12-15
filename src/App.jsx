import React, { useState } from 'react';
import {
  Sun,
  HeartPulse,
  Home,
  BookOpen,
  Settings,
  Feather,
} from 'lucide-react';
import { usePlannerStore } from './hooks/usePlannerStore.js';
import AssistantBar from './components/AssistantBar.jsx';
import DayView from './components/DayView.jsx';
import HealthView from './components/HealthView.jsx';
import HomeMoneyView from './components/HomeMoneyView.jsx';
import NotesView from './components/NotesView.jsx';
import SettingsView from './components/SettingsView.jsx';
import { getThemeById } from './themes/palettes.js';

const NAV_ITEMS = [
  { id: 'day', label: 'Day', Icon: Sun },
  { id: 'health', label: 'Health', Icon: HeartPulse },
  { id: 'home-money', label: 'Home & Money', Icon: Home },
  { id: 'notes', label: 'Notes & Vision', Icon: BookOpen },
  { id: 'settings', label: 'Settings', Icon: Settings },
];

export default function App() {
  const [activeView, setActiveView] = useState('day');
  const store = usePlannerStore();
  const activeTheme = getThemeById(store.themeId);

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      {/* Desktop Calm Left Sidebar */}
      <aside
        className="hidden md:flex md:w-64 lg:w-72 md:flex-col md:justify-between shrink-0 p-5 border-r sticky top-0 h-screen"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="space-y-8">
          <div className="flex items-start gap-3 px-1">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              aria-hidden="true"
            >
              <Feather className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-serif-soft text-xl font-semibold truncate">
                {store.plannerName}
              </div>
              <p className="text-xs leading-snug mt-0.5" style={{ color: 'var(--text-muted)' }}>
                A soft planner for your life
              </p>
            </div>
          </div>

          <nav aria-label="Primary">
            <ul className="space-y-1.5">
              {NAV_ITEMS.map(({ id, label, Icon }) => {
                const isActive = activeView === id;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => setActiveView(id)}
                      aria-current={isActive ? 'page' : undefined}
                      className="w-full px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors"
                      style={{
                        backgroundColor: isActive ? 'var(--accent-soft)' : 'transparent',
                        color: isActive ? 'var(--accent)' : 'var(--text-primary)',
                      }}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="planner-subtle p-3.5 space-y-1 text-xs">
          <div className="font-medium flex items-center justify-between">
            <span>{store.regionConfig.flag} {store.regionConfig.countryCode}</span>
            <span style={{ color: 'var(--accent)' }}>{store.regionConfig.activeCurrency}</span>
          </div>
          <div style={{ color: 'var(--text-muted)' }}>
            Theme: {activeTheme.name}
          </div>
          <div style={{ color: 'var(--text-muted)' }}>
            Offline-first · Saved locally
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header
        className="md:hidden px-4 py-3 border-b flex items-center justify-between"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            aria-hidden="true"
          >
            <Feather className="w-4 h-4" />
          </div>
          <div>
            <div className="font-serif-soft text-base font-semibold leading-tight">
              {store.plannerName}
            </div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              A soft planner for your life
            </div>
          </div>
        </div>
        <span
          className="text-xs px-2.5 py-1 rounded-full font-medium"
          style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--accent)' }}
        >
          {store.regionConfig.flag} {store.regionConfig.activeCurrency}
        </span>
      </header>

      {/* Main Content */}
      <main id="main-content" tabIndex={-1} className="flex-1 min-w-0 pb-24 md:pb-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
          <AssistantBar
            regionConfig={store.regionConfig}
            llmConfig={store.llmConfig}
            memory={store.memory}
            onCommitProposals={store.commitProposals}
          />

          {activeView === 'day' && (
            <DayView
              plannerName={store.plannerName}
              regionConfig={store.regionConfig}
              data={store.data}
              onAddSchedule={store.addScheduleItem}
              onToggleSchedule={store.toggleScheduleItem}
              onDeleteSchedule={store.deleteScheduleItem}
              onAddTask={store.addTask}
              onToggleTask={store.toggleTask}
              onToggleTaskPersistent={store.toggleTaskPersistent}
              onAddTaskFocusMinutes={store.addTaskFocusMinutes}
              onDeleteTask={store.deleteTask}
              onShowToast={store.showToast}
            />
          )}

          {activeView === 'health' && (
            <HealthView
              regionConfig={store.regionConfig}
              data={store.data}
              onAddHabit={store.addHabit}
              onToggleHabitToday={store.toggleHabitToday}
              onDeleteHabit={store.deleteHabit}
              onToggleRoutineStep={store.toggleRoutineStep}
              onAddRoutineStep={store.addRoutineStep}
              onDeleteRoutineStep={store.deleteRoutineStep}
              onLogHydration={store.logHydration}
              onAddSupplement={store.addSupplement}
              onToggleSupplement={store.toggleSupplement}
              onDeleteSupplement={store.deleteSupplement}
              onAddMovement={store.addMovement}
              onDeleteMovement={store.deleteMovement}
            />
          )}

          {activeView === 'home-money' && (
            <HomeMoneyView
              regionConfig={store.regionConfig}
              data={store.data}
              onUpdateMenuDay={store.updateMenuDay}
              onSyncMenuToGroceries={store.syncMenuToGroceries}
              onAddGroceryItem={store.addGroceryItem}
              onToggleGroceryItem={store.toggleGroceryItem}
              onClearCheckedGroceries={store.clearCheckedGroceries}
              onDeleteGroceryItem={store.deleteGroceryItem}
              onAddTransaction={store.addTransaction}
              onDeleteTransaction={store.deleteTransaction}
              onUpdateBudget={store.updateBudget}
              onAddSavingsGoal={store.addSavingsGoal}
              onContributeSavingsGoal={store.contributeSavingsGoal}
              onDeleteSavingsGoal={store.deleteSavingsGoal}
            />
          )}

          {activeView === 'notes' && (
            <NotesView
              plannerName={store.plannerName}
              regionConfig={store.regionConfig}
              data={store.data}
              chatMessages={store.chatMessages}
              onAddNote={store.addNote}
              onUpdateNote={store.updateNote}
              onDeleteNote={store.deleteNote}
              onAddVisionGoal={store.addVisionGoal}
              onDeleteVisionGoal={store.deleteVisionGoal}
              onAddChatMessage={store.addChatMessage}
              onClearChatHistory={store.clearChatHistory}
              onCommitProposals={store.commitProposals}
            />
          )}

          {activeView === 'settings' && (
            <SettingsView
              themeId={store.themeId}
              onSelectTheme={store.setThemeId}
              plannerName={store.plannerName}
              onChangePlannerName={store.setPlannerName}
              regionConfig={store.regionConfig}
              onSelectCountry={store.setCountryCode}
              onUpdateRegionOverrides={store.updateRegionOverrides}
              llmConfig={store.llmConfig}
              onUpdateLlmConfig={store.setLlmConfig}
              memory={store.memory}
              onAddMemory={store.addMemoryItem}
              onDeleteMemory={store.deleteMemoryItem}
              trash={store.trash}
              onRestoreTrash={store.restoreFromTrash}
              onDeleteTrashItem={store.permanentlyDeleteTrash}
              onEmptyTrash={store.emptyTrash}
              onExportJSON={store.exportBackupJSON}
              onExportCSV={store.exportExpensesCSV}
              onImportJSON={store.importBackupJSON}
              onLoadRegionalSample={store.loadRegionalSampleData}
              onResetAllData={store.resetAllData}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t px-2 py-1.5"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
      >
        <ul className="grid grid-cols-5 gap-1">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const isActive = activeView === id;
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => setActiveView(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className="w-full py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium"
                  style={{
                    backgroundColor: isActive ? 'var(--accent-soft)' : 'transparent',
                    color: isActive ? 'var(--accent)' : 'var(--text-muted)',
                  }}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span className="truncate max-w-full px-1">{label.split(' ')[0]}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Polite live region toast */}
      <div aria-live="polite" className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 pointer-events-none">
        {store.toast && (
          <div
            className="planner-card px-4 py-2.5 text-sm font-medium shadow-lg"
            style={{
              backgroundColor: 'var(--accent)',
              color: '#FFFFFF',
              borderColor: 'var(--accent)',
            }}
          >
            {store.toast.message}
          </div>
        )}
      </div>
    </div>
  );
}
