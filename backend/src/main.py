from fastapi import FastAPI, Depends, status, HTTPException
from fastapi.requests import Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from models import get_db, DataFetcher
from schema import (
    MasterList,
    MasterListResponse,
    MasterListCreate,
    MasterListUpdate,
    ListItem,
    ListItemResponse,
    ListItemCreate,
    ListItemUpdate,
)

class UniqueException(Exception):
    def __init__(self, unique_value: str):
        self.unique_value = unique_value

app = FastAPI(root_path='/api')

# D1 schema is managed by the migrations in d1/migrations/, applied via
# `wrangler d1 migrations apply` (see d1-migrate.yml) - there's no startup
# hook to create tables here, since table creation needs a Request-bound
# D1 binding (see models.create_db) that doesn't exist at process boot.

# list of allowed origins
origins = [
    "http://localhost:5173",
    "https://shaunak-badani.com"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.exception_handler(Exception)
async def unicorn_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=418,
        content={"detail": f"Oops! Something went wrong."},
    )

@app.exception_handler(UniqueException)
async def unique_exception_handler(request: Request, exc: UniqueException):
    return JSONResponse(
        status_code=409,
        content={"detail": f"An entry for '{exc.unique_value}' already exists in the system!"},
    )


@app.get("/")
async def root():
    return JSONResponse(
        content = {"message": "Hello world!"}
    )

@app.get("/mean")
def query_mean_model(query: str):
    """
    Query endpoint for the mean model
    """
    # Pass query to some function
    answer = f"Response to the mean query : {query}"
    # answer = f(query) 
    return JSONResponse(
        content = { "message": answer }
    )

@app.post("/master-lists", response_model=MasterListResponse, status_code=status.HTTP_201_CREATED)
def create_master_list(master_list: MasterListCreate, db: Session = Depends(get_db)):
    db_master_list = MasterList(title=master_list.title, description=master_list.description)
    db.add(db_master_list)
    try:
        db.commit()
    except (IntegrityError, ValueError) as e:
        db.rollback()
        if "UNIQUE constraint failed" not in str(e):
            print("No unique constraint")
            print(e)
            raise
        print("Unique constraint")
        raise UniqueException(master_list.title)
    db.refresh(db_master_list)
    return db_master_list


@app.get("/master-lists", response_model=list[MasterListResponse])
def read_master_lists(db: Session = Depends(get_db)):
    return DataFetcher.get_master_lists(db)


@app.put("/master-lists/{master_list_id}", response_model=MasterListResponse)
def update_master_list(master_list_id: int, master_list: MasterListUpdate, db: Session = Depends(get_db)):
    db_master_list = DataFetcher.get_master_list(db, master_list_id)
    if db_master_list is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Master list not found")
    for field, value in master_list.model_dump(exclude_unset=True).items():
        setattr(db_master_list, field, value)
    db.commit()
    db.refresh(db_master_list)
    return db_master_list


@app.delete("/master-lists/{master_list_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_master_list(master_list_id: int, db: Session = Depends(get_db)):
    db_master_list = DataFetcher.get_master_list(db, master_list_id)
    if db_master_list is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Master list not found")
    db.delete(db_master_list)
    db.commit()


@app.post("/list-items", response_model=ListItemResponse, status_code=status.HTTP_201_CREATED)
def create_list_item(list_item: ListItemCreate, db: Session = Depends(get_db)):
    if DataFetcher.get_master_list(db, list_item.list_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Master list not found")
    db_list_item = ListItem(
        list_id=list_item.list_id,
        item=list_item.item,
        description=list_item.description,
        photo=list_item.photo,
    )
    db.add(db_list_item)
    db.commit()
    db.refresh(db_list_item)
    return db_list_item


@app.get("/list-items", response_model=list[ListItemResponse])
def read_list_items(list_id: int, db: Session = Depends(get_db)):
    return DataFetcher.get_list_items(db, list_id)


@app.put("/list-items/{list_item_id}", response_model=ListItemResponse)
def update_list_item(list_item_id: int, list_item: ListItemUpdate, db: Session = Depends(get_db)):
    db_list_item = DataFetcher.get_list_item(db, list_item_id)
    if db_list_item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="List item not found")
    for field, value in list_item.model_dump(exclude_unset=True).items():
        setattr(db_list_item, field, value)
    db.commit()
    db.refresh(db_list_item)
    return db_list_item


@app.delete("/list-items/{list_item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_list_item(list_item_id: int, db: Session = Depends(get_db)):
    db_list_item = DataFetcher.get_list_item(db, list_item_id)
    if db_list_item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="List item not found")
    db.delete(db_list_item)
    db.commit()


## CLOUDFLARE WORKERS CONFIGURATION
# `workers`/`asgi` only exist inside the Pyodide Workers runtime (via
# `uv run pywrangler dev`/`deploy`) - guarded so a plain `uvicorn main:app`
# run still boots and uses the local-fallback DB path in models.py.
try:
    from workers import WorkerEntrypoint
    import asgi

    class Default(WorkerEntrypoint):
        async def fetch(self, request):
            return await asgi.fetch(app, request.js_object, self.env)
except ImportError:
    pass