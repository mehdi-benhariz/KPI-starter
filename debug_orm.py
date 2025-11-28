from backend.database import SessionLocal
from backend.models import Detection
from sqlalchemy import func

db = SessionLocal()
print("Total count via ORM:", db.query(func.count(Detection.id)).scalar())
print("Human count via ORM:", db.query(func.count(Detection.id)).filter(Detection.class_ == 'human').scalar())
db.close()
