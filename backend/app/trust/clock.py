import threading
from datetime import datetime
from typing import Optional

from ..timeutil import as_utc, utcnow


class SimClock:
    def __init__(self, mode: str) -> None:
        self.mode = mode
        self._latest: Optional[datetime] = None
        self._lock = threading.Lock()

    def reference(self) -> Optional[datetime]:
        if self.mode == "wall":
            return utcnow()
        with self._lock:
            return self._latest

    def observe(self, ts: datetime) -> None:
        value = as_utc(ts)
        with self._lock:
            if self._latest is None or value > self._latest:
                self._latest = value

    def reset(self) -> None:
        with self._lock:
            self._latest = None
