
from sqlalchemy.orm import Session
from app.model import Todo

def add_task(db: Session, todo):
    task = Todo(
        title=todo.title,
        priority=todo.priority,
        completed=False
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return task

def get_all_tasks(db: Session):
    return db.query(Todo).all()

def update_task(db: Session, task_id: int, title: str, priority: str, completed: bool):
    task = db.query(Todo).filter(Todo.id == task_id).first()
    if not task:
        return None

    task.title = title
    task.priority = priority
    task.completed = completed

    db.commit()
    db.refresh(task)
    return task

def delete_task(db: Session, task_id: int):
    task = db.query(Todo).filter(Todo.id == task_id).first()
    if not task:
        return None
    db.delete(task)
    db.commit()
    return {"message": "deleted"}
