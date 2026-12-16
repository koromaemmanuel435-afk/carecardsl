import os
from contextlib import contextmanager
import psycopg2
from psycopg2.extras import RealDictCursor


class DatabaseConfig:
    """Holds connection settings for the Carecard SL PostgreSQL database."""

    def __init__(
        self, 
        dbname: str = "carecard_sl",
        user: str = "postgres",
        password: str = "emmanuel2008",
        host: str = "localhost",
        port: int = 5432,
    ) -> None:
        self.dbname = os.getenv("CARE_DB_NAME", dbname)
        self.user = os.getenv("CARE_DB_USER", user)
        self.password = os.getenv("CARE_DB_PASSWORD", password)
        self.host = os.getenv("CARE_DB_HOST", host)
        self.port = int(os.getenv("CARE_DB_PORT", str(port)))


class DatabaseConnection:
    """Manages connections and transactions for Carecard SL."""

    def __init__(self, config: DatabaseConfig | None = None) -> None:
        self.config = config or DatabaseConfig()

    def connect(self):
        """Returns a new PostgreSQL database connection."""
        return psycopg2.connect(
            dbname=self.config.dbname,
            user=self.config.user,
            password=self.config.password,
            host=self.config.host,
            port=self.config.port,
        )

    @contextmanager
    def get_cursor(self, dict_cursor: bool = True):
        """Yields a cursor, commits on success, and rolls back on error."""
        conn = self.connect()
        cursor_factory = RealDictCursor if dict_cursor else None
        cursor = conn.cursor(cursor_factory=cursor_factory)
        try:
            yield cursor
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            cursor.close()
            conn.close()