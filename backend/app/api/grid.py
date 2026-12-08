from fastapi import APIRouter, Depends

from ..db.models import FeederMeter
from ..deps import get_rt, require_sim_token
from ..runtime import Runtime
from ..schemas import MeterTick
from ..timeutil import as_utc, iso_z

router = APIRouter(tags=["grid"])


@router.post("/grid/meter", status_code=202, dependencies=[Depends(require_sim_token)])
def post_meter(body: MeterTick, rt: Runtime = Depends(get_rt)) -> dict:
    feeder_id = body.feeder_id or rt.settings.feeder_id
    gap = body.demand_kw - body.clean_supply_kw
    with rt.session() as s:
        s.add(
            FeederMeter(
                feeder_id=feeder_id,
                ts=as_utc(body.ts),
                demand_kw=body.demand_kw,
                clean_supply_kw=body.clean_supply_kw,
                max_import_kw=body.max_import_kw,
                gap_kw=gap,
            )
        )
        s.commit()
    return {"status": "accepted", "feeder_id": feeder_id, "ts": iso_z(body.ts), "gap_kw": gap}
