import time
from typing import Generator
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base, Session

BASE_DIR = Path(__file__).resolve().parent
DATABASE_URL = f"sqlite:///{BASE_DIR / 'database.db'}"


def _wait_for_db(url: str, retries: int = 20, delay: float = 1.0) -> None:
    from sqlalchemy import create_engine as _create_engine

    for _ in range(retries):
        try:
            conn = _create_engine(url).connect()
            conn.close()
            return
        except Exception:
            time.sleep(delay)


# create engine
if DATABASE_URL.startswith("sqlite"):
    engine = create_engine(DATABASE_URL, echo=False, connect_args={"check_same_thread": False})
else:
    # wait for Postgres to be ready when running in containers
    _wait_for_db(DATABASE_URL)
    engine = create_engine(DATABASE_URL, echo=False)


# SQLAlchemy ORM base and session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_session() -> Generator[Session, None, None]:
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()


def init_db() -> None:
    Base.metadata.create_all(engine)
