# Best Mom Ever's Garden Planner — PRD

## Original problem
A gift app for the user's mom, who loves gardening. She plans her yearly garden boxes with an interactive layout and sees a care schedule based on each plant's timing. It should feel personal and fun and work well on a phone. Her past plans (2020, 2023 and 2025 sketches) and soil notes are replicated in the app. Her goals: zucchini, cucumbers, carrots, herbs, sweet tomatoes, pumpkins planted in the ground, potatoes; avoid squash bugs and cross-pollination; maximize space with companion planting without overplanting.

## User choices
Nickname "Best Mom Ever". ZIP 83616 (Eagle, ID, zone 7a, last frost 05-10, first frost 10-08). Five 4×8 ft boxes. Built-in rules plus an AI "Ask the Garden" helper (Claude Sonnet 5.5 via the Emergent LLM key). Warm, handmade, pencil-sketch look. Welcome note signed "With love, Claire".

## Architecture
- FastAPI + MongoDB with collections `plans`, `settings` and `chat_messages`. Endpoints: /api/settings, /api/plans[/year][/toggle], /api/chat (SSE streaming).
- Seed data in backend/seed.py: the 2020, 2023 and 2025 plans replicated from her sketches, plus a suggested 2027 plan.
- Expo Router with 4 tabs (Home, Garden, Schedule, Ask) and stack screens (plants, plant/[id], notes, settings).
- Static plant database (src/plants.ts), rules engine (src/rules.ts) and schedule generator (src/schedule.ts).

## Implemented (Dec 2026)
- Home greeting, welcome note, upcoming tasks.
- Interactive 5-box grid with a plant picker and a paint brush that marks good and bad neighbors. Year chips, new-year creation, in-ground plants.
- Garden check-up: squash bug deterrents, pollinators, cross-pollination, foe neighbors, hungry boxes, open squares.
- Care schedule by month with filters and done toggles.
- AI chat with streaming and saved history.
- Plant library, plant detail, soil notes, settings.

## Backlog
- P1: Copy a past year into a new year; rename boxes; photo journal per season.
- P2: Harvest log; shareable image of the garden layout.
