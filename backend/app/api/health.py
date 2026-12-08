from fastapi import APIRouter, Depends
from sqlalchemy import text

from ..deps import get_rt
from ..errors import ApiError
from ..runtime import Runtime

router = APIRouter(prefix="/health", tags=["health"])


@router.get("/live")
def live() -> dict:
    return {"status": "ok"}


@router.get("/ready")
def ready(rt: Runtime = Depends(get_rt)) -> dict:
    try:
        with rt.session() as s:
            s.execute(text("SELECT 1"))
    except Exception:
        raise ApiError("DB_UNAVAILABLE", "database is not reachable", 503) from None
    return {"status": "ok", "engines": rt.engines.sources, "clock_mode": rt.settings.clock_mode}
