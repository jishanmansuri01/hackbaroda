from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime

DATABASE_URL = "sqlite:///./competitive_intel.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class Competitor(Base):
    __tablename__ = "competitors"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    website = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

class CompetitorEvent(Base):
    __tablename__ = "competitor_events"
    id = Column(Integer, primary_key=True, index=True)
    competitor_name = Column(String, index=True)
    event_type = Column(String)
    description = Column(Text)
    detected_at = Column(DateTime, default=datetime.utcnow)

class ScrapedData(Base):
    __tablename__ = "scraped_data"
    id = Column(Integer, primary_key=True, index=True)
    competitor_name = Column(String, index=True)
    content_hash = Column(String)
    raw_content = Column(Text)
    scraped_at = Column(DateTime, default=datetime.utcnow)

def init_db():
    Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()