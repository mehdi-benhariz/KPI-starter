from fastapi import FastAPI, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, text, case
from typing import List, Optional
from datetime import datetime
import json
import os
from dotenv import load_dotenv

load_dotenv()

from .database import get_db, engine, Base
from .models import Detection
from .schemas import AggregateResponse, KPIPresetCreate, KPIPreset

app = FastAPI(title="Dynamic Chart Builder API")

from fastapi.middleware.cors import CORSMiddleware

CORS_ORIGINS = os.getenv("CORS_ORIGINS", "*")
cors_origins_list = [origin.strip() for origin in CORS_ORIGINS.split(",")] if CORS_ORIGINS != "*" else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to Dynamic Chart Builder API - made with Love by Mehdi"}

@app.get("/api/aggregate", response_model=AggregateResponse)
def aggregate_metrics(
    metric: str = Query(..., description="Metric to calculate: count, unique_ids, avg_speed, rate, close_calls, vest_violations"),
    class_: Optional[str] = Query(None, alias="class"),
    vest: Optional[str] = Query(None), # "0" or "1"
    speed_min: Optional[float] = Query(None),
    from_date: Optional[datetime] = Query(None, alias="from"),
    to_date: Optional[datetime] = Query(None, alias="to"),
    group_by: Optional[str] = Query(None, description="Comma separated: time_bucket, class, zone"),
    time_bucket: Optional[str] = Query("1h", description="1m, 5m, 1h, 1d"),
    db: Session = Depends(get_db)
):
    query = db.query(Detection)

    # Filters
    if class_:
        classes = class_.split(',')
        query = query.filter(Detection.class_.in_(classes))
    if vest is not None:
        query = query.filter(Detection.vest == int(vest))
    if speed_min is not None:
        query = query.filter(Detection.speed > speed_min)
    if from_date:
        query = query.filter(Detection.t >= from_date)
    if to_date:
        query = query.filter(Detection.t <= to_date)

    if metric == "close_calls":
        return handle_close_calls(db, from_date, to_date, time_bucket)

    group_columns = []
    labels = []
    
    if group_by:
        groups = group_by.split(',')
        for g in groups:
            if g == "class":
                group_columns.append(Detection.class_)
                labels.append("class")
            elif g == "vest":
                group_columns.append(Detection.vest)
                labels.append("vest")
            elif g == "time_bucket":
                if time_bucket == "1m":
                    col = func.strftime('%Y-%m-%d %H:%M:00', Detection.t)
                elif time_bucket == "5m":
                    col = func.strftime('%Y-%m-%d %H:%M:00', Detection.t)
                elif time_bucket == "1h":
                    col = func.strftime('%Y-%m-%d %H:00:00', Detection.t)
                elif time_bucket == "1d":
                    col = func.strftime('%Y-%m-%d 00:00:00', Detection.t)
                else:
                    col = func.strftime('%Y-%m-%d %H:00:00', Detection.t)
                
                group_columns.append(col)
                labels.append("time")

    # Metric Selection
    if metric == "count":
        agg_func = func.count()
    elif metric == "unique_ids":
        agg_func = func.count(func.distinct(Detection.id))
    elif metric == "avg_speed":
        agg_func = func.avg(Detection.speed)
    elif metric == "vest_violations":
        query = query.filter(Detection.class_ == 'human', Detection.vest == 0)
        agg_func = func.count()
    else:
        agg_func = func.count()

    if group_columns:
        results = query.with_entities(*group_columns, agg_func).group_by(*group_columns).all()
    else:
        results = query.with_entities(agg_func).all()
        return AggregateResponse(
            series=[{"value": results[0][0]}],
            meta={"metric": metric}
        )

    series = []
    for row in results:
        item = {}
        for i, label in enumerate(labels):
            item[label] = row[i]
        item["value"] = row[-1]
        series.append(item)

    return AggregateResponse(series=series, meta={"metric": metric, "bucket": time_bucket})

def handle_close_calls(db: Session, from_date, to_date, time_bucket):
    close_call_distance = float(os.getenv("CLOSE_CALL_DISTANCE", "2.0"))
    params = {"dist": close_call_distance}
    time_filter = ""
    if from_date:
        time_filter += " AND t >= :from_date"
        params["from_date"] = from_date
    if to_date:
        time_filter += " AND t <= :to_date"
        params["to_date"] = to_date

    if time_bucket == "1h":
        time_expr = "strftime('%Y-%m-%d %H:00:00', t)"
    else:
        time_expr = "strftime('%Y-%m-%d %H:%M:00', t)"

    sql = text(f"""
        WITH humans AS (
          SELECT id, t, x, y FROM detections WHERE class='human' {time_filter}
        ),
        vehicles AS (
          SELECT id, t, x, y FROM detections WHERE class IN ('vehicle','pallet_truck','agv') {time_filter}
        ),
        aligned AS (
          SELECT h.t, h.id AS human_id, v.id AS other_id,
                 ((h.x - v.x)*(h.x - v.x) + (h.y - v.y)*(h.y - v.y)) AS dist_sq
          FROM humans h
          JOIN vehicles v ON v.t = h.t
        )
        SELECT {time_expr} AS time, COUNT(*) AS close_calls
        FROM aligned
        WHERE dist_sq < :dist * :dist
        GROUP BY 1 ORDER BY 1;
    """)
    
    result = db.execute(sql, params).fetchall()
    
    series = []
    for row in result:
        series.append({"time": row[0], "value": row[1]})
        
    return AggregateResponse(series=series, meta={"metric": "close_calls", "bucket": time_bucket})

KPI_FILE = os.getenv("KPI_PRESETS_FILE", "kpi_presets.json")

@app.get("/api/kpi", response_model=List[KPIPreset])
def get_kpis():
    if not os.path.exists(KPI_FILE):
        return []
    with open(KPI_FILE, "r") as f:
        return json.load(f)

@app.post("/api/kpi", response_model=KPIPreset)
def save_kpi(kpi: KPIPresetCreate):
    kpis = []
    if os.path.exists(KPI_FILE):
        with open(KPI_FILE, "r") as f:
            kpis = json.load(f)
    
    new_id = len(kpis) + 1
    new_kpi = kpi.dict()
    new_kpi["id"] = new_id
    kpis.append(new_kpi)
    
    with open(KPI_FILE, "w") as f:
        json.dump(kpis, f)
        
    return new_kpi

@app.delete("/api/kpi/{kpi_id}")
def delete_kpi(kpi_id: int):
    if not os.path.exists(KPI_FILE):
        raise HTTPException(status_code=404, detail="No KPIs found")
    
    with open(KPI_FILE, "r") as f:
        kpis = json.load(f)
    

    kpis_filtered = [kpi for kpi in kpis if kpi.get("id") != kpi_id]
    
    if len(kpis_filtered) == len(kpis):
        raise HTTPException(status_code=404, detail=f"KPI with id {kpi_id} not found")
    
    with open(KPI_FILE, "w") as f:
        json.dump(kpis_filtered, f)
    
    return {"message": f"KPI {kpi_id} deleted successfully"}
