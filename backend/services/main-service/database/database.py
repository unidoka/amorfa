import os
from sqlalchemy import URL, create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

DATABASE_URL = URL.create(
    "postgresql+psycopg2",
    username=os.getenv("MAIN_DB_USER"),
    password=os.getenv("MAIN_DB_PASSWORD"),
    host=os.getenv("MAIN_DB_HOST"),
    port=int(os.getenv("MAIN_DB_PORT") or 5432),
    database=os.getenv("MAIN_DB_NAME"),
)

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
