import asyncio
import logging
import uuid
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .api import commands, devices, events, grid, health, proofs, readings, scenarios, security, ws
from .config import Settings
from .db.base import Base
from .db.session import make_engine, make_session_factory
from .engines import load_engines
from .errors import ApiError
from .events.bus import EventBus
from .orchestrator.loop import Orchestrator
from .runtime import Runtime, load_backend_key, load_salt
from .trust.clock import SimClock
from .trust.rate_limiter import RateLimiter


def error_body(code: str, message: str, request: Request) -> dict:
    return {
        "error": {"code": code, "message": message, "request_id": getattr(request.state, "request_id", "")}
    }


def create_app(settings: Optional[Settings] = None, use_real_engines: bool = True) -> FastAPI:
    settings = settings or Settings()
    logging.basicConfig(
        level=logging.INFO,
        format='{"time":"%(asctime)s","level":"%(levelname)s","logger":"%(name)s","msg":"%(message)s"}',
    )
    engine = make_engine(settings.database_url)
    Base.metadata.create_all(engine)
    rt = Runtime(
        settings=settings,
        engine=engine,
        session_factory=make_session_factory(engine),
        bus=EventBus(),
        clock=SimClock(settings.clock_mode),
        limiter=RateLimiter(settings.rate_limit_per_device_per_min),
        engines=load_engines(settings, use_real=use_real_engines),
        backend_key=load_backend_key(settings),
        device_salt=load_salt(settings),
    )
    rt.orchestrator = Orchestrator(rt)

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        task = None
        if settings.orchestrator_enabled:
            task = asyncio.create_task(rt.orchestrator.run_forever())
        try:
            yield
        finally:
            if task is not None:
                task.cancel()

    app = FastAPI(title="VoltProof Backend", version="0.1.0", lifespan=lifespan)
    app.state.rt = rt
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_list,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.middleware("http")
    async def request_id(request: Request, call_next):
        request.state.request_id = uuid.uuid4().hex[:16]
        response = await call_next(request)
        response.headers["X-Request-ID"] = request.state.request_id
        return response

    @app.exception_handler(ApiError)
    async def api_error_handler(request: Request, exc: ApiError):
        return JSONResponse(status_code=exc.status_code, content=error_body(exc.code, exc.message, request))

    @app.exception_handler(RequestValidationError)
    async def validation_handler(request: Request, exc: RequestValidationError):
        return JSONResponse(
            status_code=422, content=error_body("BAD_SCHEMA", "request does not match the schema", request)
        )

    for module in (health, devices, readings, grid, commands, events, proofs, security, scenarios):
        app.include_router(module.router, prefix="/v1")
    app.include_router(ws.router, prefix="/v1")
    return app
