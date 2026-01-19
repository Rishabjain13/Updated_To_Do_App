from pydantic import BaseModel

class TodoCreate(BaseModel):
    title: str
    priority: str = "Medium"

class TodoUpdate(BaseModel):
    title: str
    priority: str
    completed: bool

class TodoResponse(BaseModel):
    id: int
    title: str
    priority: str
    completed: bool

    class Config:
        from_attributes = True

