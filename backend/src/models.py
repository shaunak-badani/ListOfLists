from fastapi import Request
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import NullPool
from sqlalchemy_cloudflare_d1 import create_engine_from_binding

from schema import Base, MasterList, ListItem

# Used only when there's no Worker env in scope - e.g. a plain `uvicorn` run
# without wrangler. The real local/prod path is `uv run pywrangler dev` /
# `deploy`, which always provides the D1 binding below.
LOCAL_FALLBACK_DATABASE_URL = "sqlite:///./list_of_lists.db"


def get_session_local(request: Request):
    env = request.scope.get("env")  # only set when running in a Worker
    if env is not None:
        engine = create_engine_from_binding(env.DB)  # name must match the binding in wrangler.jsonc
    else:
        engine = create_engine(
            LOCAL_FALLBACK_DATABASE_URL,
            poolclass=NullPool,
            connect_args={"check_same_thread": False},
        )
    return sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db(request: Request):
    SessionLocal = get_session_local(request)
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def create_db(request: Request):
    """Only needed for the local-fallback path - D1 schema is managed by
    the migrations in d1/migrations/ (see d1-migrate.yml / `wrangler d1
    migrations apply`), not by this call."""
    SessionLocal = get_session_local(request)
    db = SessionLocal()
    try:
        Base.metadata.create_all(bind=db.get_bind())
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
