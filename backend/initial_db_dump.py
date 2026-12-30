from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, Session
from sqlalchemy.exc import IntegrityError
from schema import MasterList, Base
import json

# Connect to your local Docker sqld (libSQL) server
DATABASE_URL = "sqlite+libsql://localhost:8080?secure=false"
engine = create_engine(DATABASE_URL)

# Create tables and insert rows
def load_all_data():
    with open("initial_data.json") as f:
        master_lists = json.load(f)

    Base.metadata.create_all(bind=engine)

    with Session(engine) as session:
        for master_list in master_lists:
            session.add(MasterList(title=master_list["title"], description=master_list["description"]))
            try:
                session.commit()
            except IntegrityError:
                print(f"Master list : {master_list['title']} already exists")
                session.rollback()

        print("Operation complete")

if __name__ == "__main__":
    load_all_data()
