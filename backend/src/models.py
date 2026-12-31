from sqlalchemy import create_engine, Column, Integer, String
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from schema import Base, MasterList, ListItem
from sqlalchemy.pool import NullPool

DATABASE_URL = "sqlite+libsql://localhost:8080?secure=false"
engine = create_engine(DATABASE_URL, poolclass=NullPool)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def create_db():
    Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class DataFetcher:

    @classmethod
    def get_master_lists(cls, db):
        master_lists = db.query(MasterList).all()
        return master_lists

    @classmethod
    def get_master_list(cls, db, master_list_id):
        master_list = db.query(MasterList).filter(MasterList.id == master_list_id).first()
        return master_list

    @classmethod
    def get_list_items(cls, db, list_id):
        list_items = db.query(ListItem).filter(ListItem.list_id == list_id).all()
        return list_items

    @classmethod
    def get_list_item(cls, db, list_item_id):
        list_item = db.query(ListItem).filter(ListItem.id == list_item_id).first()
        return list_item
