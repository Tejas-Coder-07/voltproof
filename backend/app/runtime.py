import base64
import logging
import secrets
from collections import deque
from contextlib import contextmanager
from dataclasses import dataclass, field
from typing import Any, Iterator, Optional

from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, sessionmaker

from .config import Settings
from .engines import Engines
from .events.bus import EventBus
from .trust.clock import SimClock
from .trust.rate_limiter import RateLimiter
from .trust.signing import generate_keypair, public_from_seed

log = logging.getLogger("voltproof.runtime")


@dataclass
class BackendKey:
    seed: str
    public: str


def load_backend_key(settings: Settings) -> BackendKey:
    if settings.backend_signing_key:
        return BackendKey(
            seed=settings.backend_signing_key, public=public_from_seed(settings.backend_signing_key)
        )
    log.warning("BACKEND_SIGNING_KEY not set, generating an ephemeral key for this process")
    seed, public = generate_keypair()
    return BackendKey(seed=seed, public=public)


def load_salt(settings: Settings) -> str:
    if settings.device_hash_salt:
        return settings.device_hash_salt
    log.warning("DEVICE_HASH_SALT not set, generating an ephemeral salt for this process")
    return base64.b64encode(secrets.token_bytes(16)).decode("ascii")


@dataclass
class Runtime:
    settings: Settings
    engine: Engine
    session_factory: sessionmaker[Session]
    bus: EventBus
    clock: SimClock
    limiter: RateLimiter
    engines: Engines
    backend_key: BackendKey
    device_salt: str
    scenarios: deque[dict[str, Any]] = field(default_factory=lambda: deque(maxlen=100))
    orchestrator: Optional[Any] = None

    @contextmanager
    def session(self) -> Iterator[Session]:
        session = self.session_factory()
        try:
            yield session
        finally:
            session.close()
