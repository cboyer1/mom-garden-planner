import asyncio
import json
import logging
import os
import uuid
from contextlib import suppress
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Optional

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from pymongo import ASCENDING, IndexModel
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

from google import genai  # noqa: E402


from seed import PLANS  # noqa: E402

client = AsyncIOMotorClient(os.environ["MONGO_URL"])
db = client[os.environ["DB_NAME"]]
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")
logger = logging.getLogger(__name__)

INDEXES: dict[str, list[IndexModel]] = {
    "plans": [IndexModel([("year", ASCENDING)], name="year", unique=True)],
    "chat_messages": [IndexModel([("created_at", ASCENDING)], name="created_at")],
}

DEFAULT_SETTINGS = {
    "nickname": "Best Mom Ever",
    "zip": "83616",
    "zone": "7a",
    "place": "Eagle, Idaho",
    "last_frost": "05-10",
    "first_frost": "10-08",
    "active_year": 2027,
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logger.error("ensure_indexes(%s): %s", collection, exc)


async def seed() -> None:
    for p in PLANS:
        await db.plans.update_one({"year": p["year"]}, {"$setOnInsert": {**p, "done": []}}, upsert=True)
    await db.settings.update_one({"_id": "main"}, {"$setOnInsert": DEFAULT_SETTINGS}, upsert=True)


class Box(BaseModel):
    name: str
    cells: List[Optional[str]]


class Plan(BaseModel):
    year: int
    title: str
    notes: str = ""
    inground: List[str] = []
    boxes: List[Box]
    done: List[str] = []

    @classmethod
    def from_mongo(cls, doc: dict) -> "Plan":
        doc = {k: v for k, v in doc.items() if k != "_id"}
        return cls(**doc)


class PlanUpdate(BaseModel):
    title: Optional[str] = None
    notes: Optional[str] = None
    inground: Optional[List[str]] = None
    boxes: Optional[List[Box]] = None


class NewPlan(BaseModel):
    year: int
    copy_from: Optional[int] = None


class Settings(BaseModel):
    nickname: str
    zip: str
    zone: str
    place: str
    last_frost: str
    first_frost: str
    active_year: int


class ToggleTask(BaseModel):
    task_id: str


class ChatIn(BaseModel):
    message: str
    context: str = ""


class ChatMsg(BaseModel):
    id: str
    role: str
    text: str
    created_at: str


app = FastAPI()


@app.get("/health", include_in_schema=False)
@app.head("/health", include_in_schema=False)
async def health():
    return {"status": "ok"}


api = APIRouter(prefix="/api")


@api.get("/")
async def root():
    return {"message": "Mom's garden is growing"}


@api.get("/settings", response_model=Settings)
async def get_settings():
    doc = await db.settings.find_one({"_id": "main"}, {"_id": 0})
    return Settings(**{**DEFAULT_SETTINGS, **(doc or {})})


@api.put("/settings", response_model=Settings)
async def put_settings(s: Settings):
    await db.settings.update_one({"_id": "main"}, {"$set": s.model_dump()}, upsert=True)
    return s


@api.get("/plans", response_model=List[Plan])
async def list_plans():
    docs = await db.plans.find({}).sort("year", 1).to_list(100)
    return [Plan.from_mongo(d) for d in docs]


async def _get(year: int) -> Plan:
    doc = await db.plans.find_one({"year": year})
    if not doc:
        raise HTTPException(404, "Plan not found")
    return Plan.from_mongo(doc)


@api.get("/plans/{year}", response_model=Plan)
async def get_plan(year: int):
    return await _get(year)


@api.post("/plans", response_model=Plan)
async def create_plan(body: NewPlan):
    if await db.plans.find_one({"year": body.year}):
        raise HTTPException(400, "That year already exists")
    if body.copy_from:
        src = await _get(body.copy_from)
        boxes = src.boxes
    else:
        boxes = [Box(name=f"Box {i + 1}", cells=[None] * 32) for i in range(5)]
    plan = Plan(year=body.year, title=f"{body.year} Garden", boxes=boxes, inground=[])
    await db.plans.insert_one(plan.model_dump())
    return plan


@api.put("/plans/{year}", response_model=Plan)
async def update_plan(year: int, body: PlanUpdate):
    await _get(year)
    upd = body.model_dump(exclude_none=True)
    if upd:
        await db.plans.update_one({"year": year}, {"$set": upd})
    return await _get(year)


@api.post("/plans/{year}/toggle", response_model=Plan)
async def toggle_task(year: int, body: ToggleTask):
    plan = await _get(year)
    op = "$pull" if body.task_id in plan.done else "$addToSet"
    await db.plans.update_one({"year": year}, {op: {"done": body.task_id}})
    return await _get(year)


@api.get("/chat", response_model=List[ChatMsg])
async def chat_history():
    docs = await db.chat_messages.find({}, {"_id": 0}).sort("created_at", 1).to_list(200)
    return [ChatMsg(**d) for d in docs]


@api.delete("/chat")
async def clear_chat():
    await db.chat_messages.delete_many({})
    return {"ok": True}


SYSTEM = (
    "You are 'The Garden', a warm, encouraging and practical gardening friend inside an app made as a gift for "
    "{nickname}, who gardens in {place} (ZIP {zip}, USDA zone {zone}, last spring frost ~{last}, first fall frost ~{first}). "
    "She grows in five 4x8 ft raised boxes using square-foot style planting. She loves zucchini, cucumbers, carrots, "
    "rosemary, sage, thyme, basil, sweet tomatoes, potatoes, and pumpkins (planted in the ground away from the boxes). "
    "Her concerns: squash bugs when too many cucurbits are planted, cross-pollination between squash/zucchini/pumpkins, "
    "maximizing space with companion planting without plants competing for nutrients, and attracting pollinators. "
    "She amends with compost, straw/leaf mulch, compost & worm tea, and Down to Earth Starter Mix 3-3-3 at transplant. "
    "Be accurate (e.g. cross-pollination only affects saved seed, not this year's fruit; cucumbers cannot cross with squash). "
    "Keep answers short (under 180 words), friendly, with simple bullet points when helpful. Plain text, no markdown headers.\n\n"
    "Her current plan:\n{context}"
)


@api.post("/chat")
async def chat(body: ChatIn):
    s = await get_settings()
    history = await db.chat_messages.find({}, {"_id": 0}).sort("created_at", -1).to_list(10)
    history.reverse()
    convo = "\n".join(f"{m['role']}: {m['text']}" for m in history)
    now = datetime.now(timezone.utc).isoformat()
    await db.chat_messages.insert_one(ChatMsg(id=str(uuid.uuid4()), role="user", text=body.message, created_at=now).model_dump())
    system = SYSTEM.format(nickname=s.nickname, place=s.place, zip=s.zip, zone=s.zone, last=s.last_frost,
                           first=s.first_frost, context=body.context[:4000])
    if convo:
        system += f"\n\nRecent conversation:\n{convo}"
    genai_client = genai.Client(api_key=GEMINI_API_KEY)

    async def gen():
        full = ""
        try:
            response = genai_client.models.generate_content_stream(
                model="gemini-3.5-flash-lite",
                contents=body.message,
                config={"system_instruction": system},
            )
            for chunk in response:
                if chunk.text:
                    full += chunk.text
                    yield f"data: {json.dumps({'t': chunk.text})}\n\n"
        except Exception as exc:
            logger.exception("chat failed: %s", exc)
            yield f"data: {json.dumps({'error': 'The garden is a little sleepy right now. Try again soon.'})}\n\n"
        if full:
            await db.chat_messages.insert_one(
                ChatMsg(
                    id=str(uuid.uuid4()),
                    role="assistant",
                    text=full,
                    created_at=datetime.now(timezone.utc).isoformat(),
                ).model_dump()
            )
        yield "data: [DONE]\n\n"

    return StreamingResponse(
        gen(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


app.include_router(api)
app.add_middleware(CORSMiddleware, allow_credentials=True, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")


@app.on_event("startup")
async def startup():
    await seed()
    app.state.index_task = asyncio.create_task(ensure_indexes())


@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
