Hydra-planner
A soft planner for your life.

The deployed model link is here, check it out:
https://hydraplanner.netlify.app

Hydra-planner (short title: Hydra) is a calm, offline-first personal life-planner web application built with React, Vite, and Tailwind CSS. It organizes your day, health, home, finances, and notes into four uncluttered spaces—paired with a confirmation-first natural-language assistant, 6 curated color themes, and worldwide localization across ~249 countries and territories.

Key Features
1. Four Calm Life Areas
Day: Unified Today view, time-blocked Schedule, Tasks & Persistent Reminders (flagged items stay pinned across days until checked off), and a Focus Timer linked to active tasks.

Health: Daily Habits check-in grid, Morning & Evening Care Routines, Hydration & Supplements tracker, and Movement log.

Home & Money: 7-day Weekly Menu with one-click ingredient sync to your Grocery List, plus Expenses, Income, category budgets, and Savings Goals.

Notes: Markdown/rich-text Notebook with tags, visual Vision Board with goal cards and target dates, and full-screen Hydra Assistant chat.

2. Confirmation-First Hydra Assistant
Type or dictate (via browser Web Speech API) compound daily updates in a single message—for example:

"Lunch ₹250, dentist Thursday at 10, buy 2 kg rice, call mom on Sunday"

Hydra parses your message offline using a deterministic local NLP engine (with optional LLM endpoint support in Settings) and presents an interactive Confirmation Card so you can review, edit, or toggle items before anything is saved.

Includes opt-in Assistant Memory that you can inspect, toggle off, or delete at any time.

3. Multi-Theme Appearance & Custom Branding
Switch between 6 curated color palettes in Settings → Appearance and customize the planner's display name:

Morning Tide (Default) — Airy sea-mist & coastal teal

Warm Pebble — Oatmeal cream & sage olive

Matcha Mist — Pale celadon & deep forest

Terracotta Clay — Warm sand-blush & muted clay

Lavender Dusk — Soft mist-lilac & plum slate

Deep Ocean (Dark Mode) — Charcoal-navy & sea-glass

4. Global Region, Currency & Format Localization
Powered by native browser Intl.DisplayNames, Intl.NumberFormat, and Intl.DateTimeFormat APIs:

~249 Countries & Territories: Auto-detects your region on first visit or lets you search any country (e.g., India, Australia, Liberia, US, UK, UAE, Japan).

Native Currency & Numbering: Automatically formats currencies and regional digit grouping (such as Indian lakhs/crores ₹1,25,000.00, Australian Dollars A$, Liberian Dollars L$ with a dual-currency USD toggle, and zero-decimal currencies like JPY).

Independent Overrides: Customize Date Format (DD/MM/YYYY, MM/DD/YYYY, YYYY-MM-DD, DD.MM.YYYY), Time Format (12-hour / 24-hour), Start of Week (Monday / Sunday), and Measurement Units (Metric / Imperial).

5. Offline-First Privacy & Backup
All planner data, preferences, and assistant memories are stored locally on your device (localStorage).

Includes one-click JSON and CSV exports, JSON import, sample data reset, and a 30-day soft-delete Trash bin.
