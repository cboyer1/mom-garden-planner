# Best Mom Ever's Garden Planner

A gift app for planning five 4x8 ft raised garden boxes, with companion-planting checks, squash bug and cross-pollination tips, a frost-date care schedule (Eagle, ID, zone 7a) and an AI "Ask the Garden" helper.

- `frontend/`: Expo (React Native) app
- `backend/`: FastAPI + MongoDB API. It needs a `backend/.env` file with `MONGO_URL`, `DB_NAME` and `EMERGENT_LLM_KEY`, which is not included in this repo.
