
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
from sqlalchemy.orm import Session

from app.database import SessionLocal, engine, Base
from app.schema import TodoCreate, TodoUpdate, TodoResponse
from app import controller

Base.metadata.create_all(bind=engine)

app = FastAPI(title="ToDo App")

app.mount("/static", StaticFiles(directory="static"), name="static")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/", response_class=HTMLResponse)
def serve_ui():
    with open("static/index.html", "r", encoding="utf-8") as f:
        return f.read()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.post("/tasks", response_model=TodoResponse)
def create_task(todo: TodoCreate, db: Session = Depends(get_db)):
    return controller.add_task(db, todo)

@app.get("/tasks", response_model=list[TodoResponse])
def read_tasks(db: Session = Depends(get_db)):
    return controller.get_all_tasks(db)

@app.put("/tasks/{task_id}", response_model=TodoResponse)
def update_task(task_id: int, payload: TodoUpdate, db: Session = Depends(get_db)):
    task = controller.update_task(
        db,
        task_id,
        payload.title,
        payload.priority,
        payload.completed
    )
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task

@app.delete("/tasks/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db)):
    result = controller.delete_task(db, task_id)
    if not result:
        raise HTTPException(status_code=404, detail="Task not found")
    return result
