import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Compass,
  Maximize2,
  Minimize2,
  MessageCircle,
  Plus,
  Send,
  Sparkles,
  Tag,
  Trash2,
} from 'lucide-react';
import { formatMoney, formatRegionalDate } from '../utils/localeConfig.js';
import { generateAssistantChatReply } from '../utils/nlpParser.js';

export default function NotesView({
  plannerName,
  regionConfig,
  data,
  chatMessages,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onAddVisionGoal,
  onDeleteVisionGoal,
  onAddChatMessage,
  onClearChatHistory,
  onCommitProposals,
}) {
  const [subTab, setSubTab] = useState('notes'); // 'notes' | 'vision' | 'chat'
  const [fullScreenChat, setFullScreenChat] = useState(false);

  // Notebook state
  const [selectedNoteId, setSelectedNoteId] = useState(() => (data.notes || [])[0]?.id || null);
  const [tagFilter, setTagFilter] = useState('All');
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteTags, setNewNoteTags] = useState('');

  // Vision board state
  const [visTitle, setVisTitle] = useState('');
  const [visSubtitle, setVisSubtitle] = useState('');
  const [visDate, setVisDate] = useState('');
  const [visCategory, setVisCategory] = useState('Wellness');
  const [visImageUrl, setVisImageUrl] = useState('');

  // Chat state
  const [chatInput, setChatInput] = useState('');

  const notes = data.notes || [];
  const allTags = useMemo(() => {
    const set = new Set(['All']);
    for (const n of notes) {
      for (const t of n.tags || []) set.add(t);
    }
    return Array.from(set);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    if (tagFilter === 'All') return notes;
    return notes.filter((n) => (n.tags || []).includes(tagFilter));
  }, [notes, tagFilter]);

  const activeNote = notes.find((n) => n.id === selectedNoteId) || filteredNotes[0] || null;

  const handleCreateNote = (e) => {
    e.preventDefault();
    if (!newNoteTitle.trim()) return;
    const tags = newNoteTags
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    onAddNote({
      title: newNoteTitle.trim(),
      content: '',
      tags,
    });
    setNewNoteTitle('');
    setNewNoteTags('');
  };

  const handleCreateVision = (e) => {
    e.preventDefault();
    if (!visTitle.trim()) return;
    onAddVisionGoal({
      title: visTitle.trim(),
      subtitle: visSubtitle.trim(),
      targetDate: visDate,
      category: visCategory,
      imageUrl: visImageUrl.trim(),
    });
    setVisTitle('');
    setVisSubtitle('');
    setVisDate('');
    setVisImageUrl('');
  };

  const handleChatSend = (e) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    onAddChatMessage({ role: 'user', text: trimmed });
    const reply = generateAssistantChatReply(trimmed, data, regionConfig, formatMoney);
    if (typeof reply === 'string') {
      onAddChatMessage({ role: 'assistant', text: reply });
    } else {
      onAddChatMessage({
        role: 'assistant',
        text: reply.text,
        proposals: reply.proposals,
      });
    }
    setChatInput('');
  };

  return (
    <div className="space-y-6">
      <header className="planner-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif-soft text-2xl sm:text-3xl font-medium">
            Notes, Vision & Assistant
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            Tagged reflections, visual goals, and a calm space to talk with Hydra.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl border self-start" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}>
          {[
            { id: 'notes', label: 'Notebook', Icon: BookOpen },
            { id: 'vision', label: 'Vision Board', Icon: Compass },
            { id: 'chat', label: 'Hydra Chat', Icon: MessageCircle },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className="planner-btn px-3 text-xs sm:text-sm flex items-center gap-1.5"
              style={{
                backgroundColor: subTab === id ? 'var(--bg-card)' : 'transparent',
                color: subTab === id ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </header>

      {subTab === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <aside className="lg:col-span-4 planner-card p-4 space-y-4">
            <form onSubmit={handleCreateNote} className="space-y-2">
              <label htmlFor="new-note-title" className="visually-hidden">New note title</label>
              <input
                id="new-note-title"
                type="text"
                value={newNoteTitle}
                onChange={(e) => setNewNoteTitle(e.target.value)}
                placeholder="New note title..."
                className="planner-input w-full px-3 py-1.5 text-sm"
              />
              <div className="flex gap-2">
                <label htmlFor="new-note-tags" className="visually-hidden">Tags comma separated</label>
                <input
                  id="new-note-tags"
                  type="text"
                  value={newNoteTags}
                  onChange={(e) => setNewNoteTags(e.target.value)}
                  placeholder="Tags (e.g. calm, ideas)"
                  className="planner-input flex-1 px-3 py-1 text-xs"
                />
                <button
                  type="submit"
                  className="planner-btn px-3 text-xs text-white flex items-center gap-1"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>New</span>
                </button>
              </div>
            </form>

            <div className="flex flex-wrap gap-1.5">
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setTagFilter(tag)}
                  className="text-xs px-2.5 py-1 rounded-full border"
                  style={{
                    backgroundColor: tagFilter === tag ? 'var(--accent)' : 'var(--bg-subtle)',
                    color: tagFilter === tag ? '#FFFFFF' : 'var(--text-muted)',
                    borderColor: 'var(--border)',
                  }}
                >
                  {tag === 'All' ? 'All' : `#${tag}`}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {filteredNotes.map((note) => {
                const isSelected = activeNote?.id === note.id;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => setSelectedNoteId(note.id)}
                    className="w-full text-left p-3 rounded-xl border transition-colors"
                    style={{
                      backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                      borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                    }}
                  >
                    <div className="text-sm font-medium truncate">{note.title}</div>
                    <div className="text-xs mt-1 truncate" style={{ color: 'var(--text-muted)' }}>
                      {note.content || 'Empty page...'}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          <section className="lg:col-span-8 planner-card p-5 sm:p-6">
            {activeNote ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <label htmlFor="active-note-title" className="visually-hidden">Note title</label>
                    <input
                      id="active-note-title"
                      type="text"
                      value={activeNote.title}
                      onChange={(e) => onUpdateNote(activeNote.id, { title: e.target.value })}
                      className="font-serif-soft text-2xl font-medium bg-transparent border-0 outline-none w-full"
                    />
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        Updated {formatRegionalDate(activeNote.updatedAt, regionConfig)}
                      </span>
                      {(activeNote.tags || []).map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                        >
                          <Tag className="w-3 h-3" aria-hidden="true" />
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(activeNote.id)}
                    aria-label={`Delete note ${activeNote.title}`}
                    className="planner-btn px-2.5 border flex items-center gap-1 text-xs"
                    style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)', color: 'var(--text-muted)' }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Trash</span>
                  </button>
                </div>

                <div>
                  <label htmlFor="active-note-tags" className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                    Tags (comma-separated)
                  </label>
                  <input
                    id="active-note-tags"
                    type="text"
                    value={(activeNote.tags || []).join(', ')}
                    onChange={(e) =>
                      onUpdateNote(activeNote.id, {
                        tags: e.target.value
                          .split(',')
                          .map((s) => s.trim().toLowerCase())
                          .filter(Boolean),
                      })
                    }
                    className="planner-input w-full px-3 py-1.5 text-xs"
                  />
                </div>

                <div>
                  <label htmlFor="active-note-content" className="visually-hidden">Note content</label>
                  <textarea
                    id="active-note-content"
                    rows={12}
                    value={activeNote.content}
                    onChange={(e) => onUpdateNote(activeNote.id, { content: e.target.value })}
                    placeholder="Write freely..."
                    className="planner-input w-full p-4 text-sm leading-relaxed resize-y"
                  />
                </div>
              </div>
            ) : (
              <p className="text-sm py-12 text-center" style={{ color: 'var(--text-muted)' }}>
                Create your first note on the left to start writing.
              </p>
            )}
          </section>
        </div>
      )}

      {subTab === 'vision' && (
        <div className="space-y-6">
          <section className="planner-card p-5" aria-labelledby="vision-form-heading">
            <h2 id="vision-form-heading" className="font-serif-soft text-xl font-medium mb-3">
              Add Vision Card
            </h2>
            <form onSubmit={handleCreateVision} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <input
                type="text"
                value={visTitle}
                onChange={(e) => setVisTitle(e.target.value)}
                placeholder="Goal or aspiration..."
                aria-label="Vision goal title"
                className="planner-input px-3 py-1.5 text-sm sm:col-span-4"
              />
              <input
                type="text"
                value={visSubtitle}
                onChange={(e) => setVisSubtitle(e.target.value)}
                placeholder="Short why / feeling..."
                aria-label="Vision subtitle"
                className="planner-input px-3 py-1.5 text-sm sm:col-span-4"
              />
              <select
                value={visCategory}
                onChange={(e) => setVisCategory(e.target.value)}
                aria-label="Vision category"
                className="planner-input px-2.5 py-1.5 text-sm sm:col-span-2"
              >
                <option value="Wellness">Wellness</option>
                <option value="Travel">Travel</option>
                <option value="Home">Home</option>
                <option value="Career">Career</option>
                <option value="Creative">Creative</option>
              </select>
              <input
                type="date"
                value={visDate}
                onChange={(e) => setVisDate(e.target.value)}
                aria-label="Target date"
                className="planner-input px-2.5 py-1.5 text-sm sm:col-span-2"
              />
              <input
                type="url"
                value={visImageUrl}
                onChange={(e) => setVisImageUrl(e.target.value)}
                placeholder="Optional image URL..."
                aria-label="Optional image URL"
                className="planner-input px-3 py-1.5 text-sm sm:col-span-10"
              />
              <button
                type="submit"
                className="planner-btn px-4 text-sm text-white sm:col-span-2"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                Pin Vision
              </button>
            </form>
          </section>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(data.visionBoard || []).map((card) => (
              <article key={card.id} className="planner-card overflow-hidden flex flex-col">
                {card.imageUrl ? (
                  <img
                    src={card.imageUrl}
                    alt={card.title}
                    className="w-full h-40 object-cover"
                  />
                ) : (
                  <div
                    className="h-28 p-4 flex items-end"
                    style={{
                      background: 'linear-gradient(135deg, var(--accent-soft), var(--bg-subtle))',
                    }}
                  >
                    <span
                      className="text-xs font-medium px-2.5 py-1 rounded-full"
                      style={{ backgroundColor: 'var(--bg-card)', color: 'var(--accent)' }}
                    >
                      {card.category}
                    </span>
                  </div>
                )}

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="font-serif-soft text-lg font-medium">{card.title}</h3>
                    {card.subtitle && (
                      <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                        {card.subtitle}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t text-xs" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
                    <span>
                      {card.targetDate ? `Target: ${formatRegionalDate(card.targetDate, regionConfig)}` : 'Ongoing intention'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteVisionGoal(card.id)}
                      aria-label={`Remove vision card ${card.title}`}
                      className="p-1 opacity-65 hover:opacity-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {subTab === 'chat' && (
        <section
          aria-label="Hydra Assistant Chat"
          className={
            fullScreenChat
              ? 'fixed inset-0 z-50 p-4 sm:p-8 flex flex-col'
              : 'planner-card p-5 flex flex-col min-h-[480px]'
          }
          style={fullScreenChat ? { backgroundColor: 'var(--bg-primary)' } : undefined}
        >
          <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-serif-soft text-lg font-medium">{plannerName} Assistant</h2>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Offline-first companion · {regionConfig.countryName} ({regionConfig.activeCurrency})
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClearChatHistory}
                className="planner-btn px-3 text-xs border"
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)', color: 'var(--text-muted)' }}
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setFullScreenChat((f) => !f)}
                aria-label={fullScreenChat ? 'Exit full screen chat' : 'Open full screen chat'}
                className="planner-btn px-2.5 border flex items-center gap-1 text-xs"
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
              >
                {fullScreenChat ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                <span>{fullScreenChat ? 'Minimize' : 'Full Screen'}</span>
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 py-2 pr-1">
            {(chatMessages || []).map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className="max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm space-y-2"
                  style={{
                    backgroundColor: msg.role === 'user' ? 'var(--accent)' : 'var(--bg-subtle)',
                    color: msg.role === 'user' ? '#FFFFFF' : 'var(--text-primary)',
                  }}
                >
                  <p>{msg.text}</p>
                  {msg.proposals && msg.proposals.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onCommitProposals(msg.proposals)}
                      className="text-xs px-3 py-1.5 rounded-xl font-medium text-white"
                      style={{ backgroundColor: 'var(--accent)' }}
                    >
                      Confirm & Add ({msg.proposals.length})
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleChatSend} className="mt-3 pt-3 border-t flex gap-2" style={{ borderColor: 'var(--border)' }}>
            <label htmlFor="hydra-chat-input" className="visually-hidden">Message Hydra</label>
            <input
              id="hydra-chat-input"
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask for today's summary, spending check, or dictate entries..."
              className="planner-input flex-1 px-3.5 py-2 text-sm"
            />
            <button
              type="submit"
              className="planner-btn px-4 text-sm text-white flex items-center gap-1.5"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Send</span>
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
