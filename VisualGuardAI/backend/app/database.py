"""
VisualGuard AI - Database Configuration and Session Management
=============================================================

This module configures SQLAlchemy connectivity for PostgreSQL, providing:
- Database engine with connection pooling and pre-ping verification.
- SessionLocal factory for scoped database sessions.
- Declarative Base for upcoming Phase 2 models.
- Database session dependency (get_db) for FastAPI endpoints.
- Diagnostic connection checker for health reporting.
"""

import logging
from typing import Generator, Tuple
from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from app.config import BASE_DIR, settings

logger = logging.getLogger(__name__)

# Resolve database engine: PostgreSQL if available, otherwise local SQLite
def _create_app_engine():
    url = settings.DATABASE_URL
    if url.startswith("postgresql"):
        try:
            pg_engine = create_engine(
                url,
                pool_pre_ping=True,
                echo=False,
                connect_args={"connect_timeout": 2},
            )
            with pg_engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            logger.info("Connected successfully to PostgreSQL: %s", url.split('@')[-1] if '@' in url else url)
            return pg_engine
        except Exception as exc:
            logger.warning(
                "PostgreSQL service is not reachable (%s). Falling back to local SQLite database.",
                exc,
            )
            sqlite_path = BASE_DIR / "visualguard.db"
            return create_engine(
                f"sqlite:///{sqlite_path.as_posix()}",
                connect_args={"check_same_thread": False},
                echo=False,
            )
    elif url.startswith("sqlite"):
        return create_engine(
            url,
            connect_args={"check_same_thread": False},
            echo=False,
        )
    return create_engine(url, pool_pre_ping=True, echo=False)

engine = _create_app_engine()

# Thread-local database session factory
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)

# Declarative Base for SQLAlchemy models
Base = declarative_base()


def init_db() -> None:
    """Create all tables and seed default user."""
    import app.models  # noqa: F401 - register models with Base
    Base.metadata.create_all(bind=engine)
    ensure_default_user()


def get_db() -> Generator[Session, None, None]:
    """
    FastAPI dependency that provides an isolated SQLAlchemy session per request
    and guarantees it is closed when the request lifecycle ends.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def check_db_connection() -> Tuple[bool, str]:
    """
    Tests live database connectivity by executing 'SELECT 1'.

    Returns:
        Tuple[bool, str]: (is_connected, details_message)
    """
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        db_type = "SQLite" if "sqlite" in str(engine.url) else "PostgreSQL"
        return True, f"{db_type} connection successful"
    except Exception as exc:
        return False, f"Database connection failed: {str(exc)}"


def ensure_default_user() -> None:
    """
    Ensure at least one default user (user_id=1) exists in the User table
    for linking media uploads prior to user registration/authentication.
    """
    try:
        from app.models.user import User

        with SessionLocal() as db:
            user = db.query(User).filter(User.user_id == 1).first()
            if not user:
                db.add(User(user_id=1))
                db.commit()
    except Exception as exc:
        logger.warning("ensure_default_user warning: %s", exc)


