from sqlalchemy import Column, Integer, String, Text, ForeignKey
from sqlalchemy.orm import declarative_base
from pydantic import BaseModel
from typing import Optional

Base = declarative_base()

class MasterList(Base):
    __tablename__ = "master_list"
    id = Column(Integer, primary_key=True)
    title = Column(String, nullable=False, unique=True)
    description = Column(Text)

    def __repr__(self):
        return f"<MasterList id={self.id} title={self.title}>"

    class Config:
        orm_mode = True


class MasterListResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None

    class Config:
        orm_mode = True  # This tells Pydantic to treat the SQLAlchemy model as a dict


class ListItem(Base):
    __tablename__ = "lists"
    id = Column(Integer, primary_key=True)
    list_id = Column(Integer, ForeignKey("master_list.id"), nullable=False)
    item = Column(String, nullable=False)
    description = Column(Text)
    photo = Column(String, nullable=True)

    def __repr__(self):
        return f"<ListItem id={self.id} item={self.item}>"

    class Config:
        orm_mode = True


class ListItemResponse(BaseModel):
    id: int
    list_id: int
    item: str
    description: Optional[str] = None
    photo: Optional[str] = None

    class Config:
        orm_mode = True  # This tells Pydantic to treat the SQLAlchemy model as a dict


class MasterListCreate(BaseModel):
    title: str
    description: Optional[str] = None


class MasterListUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None


class ListItemCreate(BaseModel):
    list_id: int
    item: str
    description: Optional[str] = None
    photo: Optional[str] = None


class ListItemUpdate(BaseModel):
    item: Optional[str] = None
    description: Optional[str] = None
    photo: Optional[str] = None
