from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select

from ..db.models import Device, Proof, Reading
from ..deps import get_rt
from ..errors import ApiError
from ..proof.hashing import proof_hash, reading_leaf
from ..proof.merkle import merkle_root
from ..runtime import Runtime
from ..services.queries import readings_between
from ..services.serializers import proof_dict
from ..timeutil import as_utc

router = APIRouter(tags=["proofs"])


@router.get("/proofs")
def list_proofs(
    event_id: Optional[str] = None,
    status: Optional[str] = None,
    device_id: Optional[str] = None,
    rt: Runtime = Depends(get_rt),
) -> list[dict]:
    with rt.session() as s:
        stmt = select(Proof).order_by(Proof.created_at.desc())
        if event_id:
            stmt = stmt.where(Proof.event_id == event_id)
        if status:
            stmt = stmt.where(Proof.status == status)
        if device_id:
            stmt = stmt.where(Proof.device_id == device_id)
        return [proof_dict(p) for p in s.scalars(stmt).all()]


@router.get("/proofs/on-chain")
def list_on_chain_proofs(
    limit: int = Query(default=50, ge=1, le=200),
    rt: Runtime = Depends(get_rt),
) -> list[dict]:
    with rt.session() as s:
        stmt = (
            select(Proof)
            .where(
                Proof.status == "confirmed",
                Proof.tx_hash.is_not(None),
                Proof.chain_stub.is_(False),
            )
            .order_by(Proof.created_at.desc())
            .limit(limit)
        )
        return [proof_dict(proof) for proof in s.scalars(stmt).all()]


@router.get("/proofs/{proof_id}")
def get_proof(proof_id: str, rt: Runtime = Depends(get_rt)) -> dict:
    with rt.session() as s:
        proof = s.get(Proof, proof_id)
        if proof is None:
            raise ApiError("NOT_FOUND", "proof not found", 404)
        return proof_dict(proof, include_payload=True)


@router.get("/proofs/{proof_id}/verify")
def verify_proof(proof_id: str, rt: Runtime = Depends(get_rt)) -> dict:
    with rt.session() as s:
        proof = s.get(Proof, proof_id)
        if proof is None:
            raise ApiError("NOT_FOUND", "proof not found", 404)
        recomputed = proof_hash(proof.payload_json)
        start = as_utc(datetime.fromisoformat(proof.payload_json["window_start"].replace("Z", "+00:00")))
        end = as_utc(datetime.fromisoformat(proof.payload_json["window_end"].replace("Z", "+00:00")))
        rows: list[Reading] = readings_between(s, proof.device_id, start, end)
        root_ok = False
        if rows:
            root_ok = merkle_root([reading_leaf(r.raw_json) for r in rows]) == proof.readings_root
        return {
            "proof_id": proof.id,
            "stored_hash": proof.proof_hash,
            "recomputed_hash": recomputed,
            "hash_matches": recomputed == proof.proof_hash,
            "readings_root_matches": root_ok,
            "valid": recomputed == proof.proof_hash and root_ok,
            "tx_hash": proof.tx_hash,
            "chain_checked": False,
            "chain_stub": proof.chain_stub,
        }


@router.get("/credits/{owner_id}")
def credits(owner_id: str, rt: Runtime = Depends(get_rt)) -> dict:
    with rt.session() as s:
        device_ids = [d.id for d in s.scalars(select(Device).where(Device.owner_id == owner_id)).all()]
        proofs = []
        if device_ids:
            proofs = list(
                s.scalars(
                    select(Proof)
                    .where(Proof.device_id.in_(device_ids), Proof.status == "confirmed")
                    .order_by(Proof.created_at)
                ).all()
            )
        return {
            "owner_id": owner_id,
            "balance": round(sum(p.credits_minted for p in proofs), 6),
            "history": [proof_dict(p) for p in proofs],
        }
