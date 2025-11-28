from sqlalchemy import Column, String, Float, Integer, DateTime
from .database import Base

class Detection(Base):
    __tablename__ = "detections"

    id = Column(String, primary_key=True)
    t = Column(DateTime, primary_key=True)
    class_ = Column("class", String, index=True)
    x = Column(Float)
    y = Column(Float)
    heading = Column(Float, nullable=True)
    vest = Column(Integer, nullable=True)
    speed = Column(Float, nullable=True)
