from sqlalchemy.orm import Session
from database import ScrapedData, CompetitorEvent
from datetime import datetime

def detect_changes(db: Session, competitor_name: str, new_content: str, new_hash: str) -> dict:
    try:
        # Get the last scraped data for this competitor
        last_record = db.query(ScrapedData)\
            .filter(ScrapedData.competitor_name == competitor_name)\
            .order_by(ScrapedData.scraped_at.desc())\
            .first()

        # Save new scraped data
        new_record = ScrapedData(
            competitor_name=competitor_name,
            content_hash=new_hash,
            raw_content=new_content,
            scraped_at=datetime.utcnow()
        )
        db.add(new_record)
        db.commit()

        # If no previous record, its first time
        if not last_record:
            return {
                "changed": False,
                "message": "First time scraping - baseline recorded"
            }

        # Compare hashes
        if last_record.content_hash == new_hash:
            return {
                "changed": False,
                "message": "No changes detected"
            }

        # Change detected! Log it as an event
        event = CompetitorEvent(
            competitor_name=competitor_name,
            event_type="website_change",
            description=f"Website content changed for {competitor_name}. Previous hash: {last_record.content_hash[:8]}... New hash: {new_hash[:8]}...",
            detected_at=datetime.utcnow()
        )
        db.add(event)
        db.commit()

        return {
            "changed": True,
            "message": f"Change detected for {competitor_name}!",
            "old_content": last_record.raw_content,
            "new_content": new_content
        }

    except Exception as e:
        return {
            "changed": False,
            "message": f"Error during change detection: {str(e)}"
        }