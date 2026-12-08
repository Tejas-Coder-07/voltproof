import hmac

from fastapi import Request

from .errors import ApiError
from .runtime import Runtime


def get_rt(request: Request) -> Runtime:
    return request.app.state.rt


def require_sim_token(request: Request) -> None:
    rt: Runtime = request.app.state.rt
    expected = rt.settings.sim_token
    if not expected:
        raise ApiError("SIM_DISABLED", "simulator token is not configured", 503)
    supplied = request.headers.get("x-sim-token", "")
    if not hmac.compare_digest(supplied.encode(), expected.encode()):
        raise ApiError("BAD_SIM_TOKEN", "invalid simulator token", 401)
