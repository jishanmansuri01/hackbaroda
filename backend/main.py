from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
import uvicorn

from database import init_db, get_db, Competitor, CompetitorEvent, ScrapedData
from scraper import scrape_website
from change_detector import detect_changes
from memory import store_in_memory, search_memory, get_all_memories
from ai_agent import analyze_competitor, chat_with_agent, generate_report

app = FastAPI(title="Competitive Intelligence Agent")

# Allow React frontend to talk to backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database on startup
@app.on_event("startup")
def startup():
    init_db()

# ---------- Pydantic Models ----------
class CompetitorCreate(BaseModel):
    name: str
    website: str

class ChatRequest(BaseModel):
    question: str
    competitor_name: Optional[str] = None

# ---------- Routes ----------

@app.get("/")
def root():
    return {"message": "Competitive Intelligence Agent is running!"}


@app.post("/competitors")
def add_competitor(data: CompetitorCreate, db: Session = Depends(get_db)):
    existing = db.query(Competitor).filter(Competitor.name == data.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Competitor already exists")
    
    competitor = Competitor(name=data.name, website=data.website)
    db.add(competitor)
    db.commit()

    # Immediately scrape on registration
    scraped = scrape_website(data.website)
    if scraped["success"]:
        detect_changes(db, data.name, scraped["content"], scraped["hash"])
        analysis = analyze_competitor(data.name, scraped["content"])
        store_in_memory(data.name, "initial_analysis", analysis)

        # Store initial event
        event = CompetitorEvent(
            competitor_name=data.name,
            event_type="registered",
            description=f"Competitor {data.name} registered and initial analysis completed."
        )
        db.add(event)
        db.commit()

    return {"message": f"Competitor {data.name} added successfully!"}


@app.get("/competitors")
def get_competitors(db: Session = Depends(get_db)):
    competitors = db.query(Competitor).all()
    return [{"id": c.id, "name": c.name, "website": c.website, "created_at": str(c.created_at)} for c in competitors]


@app.post("/scrape/{competitor_name}")
def scrape_competitor(competitor_name: str, db: Session = Depends(get_db)):
    competitor = db.query(Competitor).filter(Competitor.name == competitor_name).first()
    if not competitor:
        raise HTTPException(status_code=404, detail="Competitor not found")

    scraped = scrape_website(competitor.website)
    if not scraped["success"]:
        raise HTTPException(status_code=500, detail=f"Scraping failed: {scraped['error']}")

    change_result = detect_changes(db, competitor_name, scraped["content"], scraped["hash"])

    if change_result["changed"]:
        analysis = analyze_competitor(
            competitor_name,
            change_result["new_content"],
            change_result.get("old_content")
        )
        store_in_memory(competitor_name, "change_detected", analysis)
        return {"status": "change_detected", "analysis": analysis}

    return {"status": "no_change", "message": change_result["message"]}


@app.get("/events/{competitor_name}")
def get_events(competitor_name: str, db: Session = Depends(get_db)):
    events = db.query(CompetitorEvent)\
        .filter(CompetitorEvent.competitor_name == competitor_name)\
        .order_by(CompetitorEvent.detected_at.desc())\
        .all()
    return [{"id": e.id, "event_type": e.event_type, "description": e.description, "detected_at": str(e.detected_at)} for e in events]


@app.post("/chat")
def chat(request: ChatRequest):
    response = chat_with_agent(request.question, request.competitor_name)
    return {"response": response}


@app.get("/report/{competitor_name}")
def get_report(competitor_name: str, db: Session = Depends(get_db)):
    events = db.query(CompetitorEvent)\
        .filter(CompetitorEvent.competitor_name == competitor_name)\
        .order_by(CompetitorEvent.detected_at.desc())\
        .all()
    
    events_list = [{"event_type": e.event_type, "description": e.description, "detected_at": str(e.detected_at)} for e in events]
    report = generate_report(competitor_name, events_list)
    return {"report": report}


@app.get("/memory/search")
def search(query: str, competitor_name: Optional[str] = None):
    results = search_memory(query, competitor_name)
    return {"results": results}


# ---------- NEW REMOVE METHOD ENDPOINT ----------
@app.delete("/competitors/{competitor_name}")
def delete_competitor(competitor_name: str, db: Session = Depends(get_db)):
    # 1. Verify target exists in registry
    competitor = db.query(Competitor).filter(Competitor.name == competitor_name).first()
    if not competitor:
        raise HTTPException(status_code=404, detail="Competitor profile not found")

    # 2. Wipe timeline history logs to clean database dependencies
    db.query(CompetitorEvent).filter(CompetitorEvent.competitor_name == competitor_name).delete()
    
    # 3. Wipe cached HTML structural hash records
    db.query(ScrapedData).filter(ScrapedData.competitor_name == competitor_name).delete()

    # 4. Remove core company metadata profile tracking block
    db.delete(competitor)
    db.commit()

    return {"success": True, "message": f"Successfully purged {competitor_name} data profiles"}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)