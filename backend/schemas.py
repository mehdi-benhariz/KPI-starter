from pydantic import BaseModel
from typing import List, Optional, Any, Dict
from datetime import datetime

class KPIPresetCreate(BaseModel):
    name: str
    description: Optional[str] = None
    metric: str
    filters: Dict[str, Any]
    group_by: List[str]
    chart_type: str

class KPIPreset(KPIPresetCreate):
    id: int
    
    class Config:
        from_attributes = True

class DataPoint(BaseModel):
    time: Optional[datetime] = None
    label: Optional[str] = None # For categorical grouping
    value: float
    extra: Dict[str, Any] = {}

class AggregateResponse(BaseModel):
    series: List[Dict[str, Any]]
    meta: Dict[str, Any]
