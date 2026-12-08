from fastapi import APIRouter, Depends, Request
from fastapi.concurrency import run_in_threadpool

from ..deps import get_rt
from ..runtime import Runtime
from ..services.commands import handle_ack, pending_commands

router = APIRouter(tags=["commands"])


@router.get("/commands/pending")
def pending(device_id: str, rt: Runtime = Depends(get_rt)) -> list[dict]:
    return pending_commands(rt, device_id)


@router.post("/commands/{command_id}/ack")
async def ack(command_id: str, request: Request, rt: Runtime = Depends(get_rt)) -> dict:
    try:
        raw = await request.json()
    except Exception:
        raw = None
    if isinstance(raw, dict) and raw.get("command_id") not in (None, command_id):
        raw = {**raw, "command_id": command_id, "_path_mismatch": True}
    return await run_in_threadpool(handle_ack, rt, raw)
