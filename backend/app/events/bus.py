import asyncio
import threading
from collections import deque
from typing import Any


class EventBus:
    def __init__(self, history_size: int = 500) -> None:
        self._subs: list[tuple[asyncio.Queue, asyncio.AbstractEventLoop]] = []
        self._lock = threading.Lock()
        self.history: deque[dict[str, Any]] = deque(maxlen=history_size)

    def subscribe(self) -> asyncio.Queue:
        queue: asyncio.Queue = asyncio.Queue(maxsize=1000)
        loop = asyncio.get_running_loop()
        with self._lock:
            self._subs.append((queue, loop))
        return queue

    def unsubscribe(self, queue: asyncio.Queue) -> None:
        with self._lock:
            self._subs = [(q, loop) for q, loop in self._subs if q is not queue]

    @staticmethod
    def _put(queue: asyncio.Queue, message: dict[str, Any]) -> None:
        if queue.full():
            try:
                queue.get_nowait()
            except asyncio.QueueEmpty:
                pass
        queue.put_nowait(message)

    def publish(self, event_type: str, payload: dict[str, Any]) -> None:
        message = {"type": event_type, "payload": payload}
        self.history.append(message)
        with self._lock:
            subs = list(self._subs)
        for queue, loop in subs:
            try:
                loop.call_soon_threadsafe(self._put, queue, message)
            except RuntimeError:
                continue
