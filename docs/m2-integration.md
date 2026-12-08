# M2 Backend: integration notes for M1 (simulator, dashboard) and M3 (engines, chain)

Base URL: http://localhost:8000/v1   WebSocket: ws://localhost:8000/v1/ws

## Signing rule (everyone must match)
1. Take the JSON object, remove the field `signature`.
2. Sort keys alphabetically at every level, no whitespace, UTF-8.
3. Every number (int or float) is written with exactly 6 decimals: 7.2 -> 7.200000, 1 -> 1.000000.
4. Strings use normal JSON escaping, true/false/null as usual.
5. Sign those bytes with Ed25519. Keys and signatures are base64.
6. Reference code: backend/app/trust/canonical.py (no dependencies). Test vectors: backend/tests/vectors/signing_vectors.json. Your code must reproduce the `canonical` string and `signature` for every vector.

## M1: what the simulator must call
1. POST /devices/register  body: device_id, type (ev|inverter|ac|plug), owner_id, rated_kw, public_key (base64), enrollment_token, optional feeder_id, opt_in, comfort_floor. Safe to call again with the same key.
2. POST /readings  the SignedReading JSON from the PDF. 202 on success. Timestamps use the simulated clock.
3. POST /grid/meter  header X-Sim-Token. body: ts, demand_kw (true total feeder demand), clean_supply_kw, optional max_import_kw, feeder_id. NEW endpoint, not in the PDF. Needed for the gap and for fake-flex detection. Send it once per tick, after the device readings.
4. GET /commands/pending?device_id=  poll every tick. Returns signed commands. Verify with the key from GET /backend-key.
5. POST /commands/{command_id}/ack  body: command_id, device_id, accepted, reason, applied_kw, ts, nonce, signature.
6. GET /scenarios/pending  header X-Sim-Token. Returns buttons pressed in the dashboard, then clears them.
7. Command field target_kw means the REDUCTION in kW for that device (not the new power level). M1 and M3 must agree on this.

## Error shape and codes
{"error": {"code": "...", "message": "...", "request_id": "..."}}
BAD_SCHEMA 422, UNKNOWN_DEVICE 403, DEVICE_BLOCKED 403, STALE_KEY 401, BAD_SIGNATURE 401, CLOCK_SKEW 400, REPLAY 409, RATE_LIMITED 429, OUT_OF_RANGE 422.
A tampered payload and a forged signature both return BAD_SIGNATURE.

## M1: dashboard
1. WebSocket messages: {"type": ..., "payload": ...}. Types: tick, forecast, dip_detected, plan_created, command_sent, command_acked, event_status, proof_built, proof_confirmed, attack_blocked, anomaly, reading_accepted, reading_rejected, device_quarantined, device_released, scenario_requested, reset.
2. attack_blocked scenarios: spoofed_device, forged_signature, replay_reading, rate_flood, tamper_payload, fake_flex.
3. REST for tables: GET /devices (has state: idle, shifting, refused, quarantined, revoked), /events, /events/{id}, /proofs, /proofs/{id}/verify, /credits/{owner_id}, /security/anomalies, /security/summary, /feeders/{id}/state, POST /scenarios/{name}/start, POST /scenarios/reset.
4. proof_confirmed has "stub": true while the chain client is the stub.

## M3: what the backend calls
1. get_forecast(history) where history is a list of {ts, gap_kw, demand_kw, clean_supply_kw}, oldest first. Expects {"points": [{"horizon_min", "predicted_gap_kw"}]}.
2. optimize_dispatch(target_reduction_kw, devices) where devices is a list of {device_id, type, kw, flex_capacity_kw, rated_kw, trust_score, hours_since_last_flex}. Expects [{"device_id", "action", "target_kw"}].
3. apply_blast_cap(commands, feeder_max_kw=...) returns the trimmed list.
4. check_fake_flex(reported_flex, actual_drop) both in kW. True means fake.
5. submit_proof(event_id, device_hash, proof_hash, flex_wh, readings_root) returns tx hash.
6. The backend looks for these under backend.forecast.predict, backend.optimizer.solve, backend.security.blast_limiter, backend.security.anomaly, chain_client.client, and the same paths under app.core_engines. It falls back to stubs and says so in /health/ready.

## Update: M3 wiring and hashing
1. Install both requirement files: pip install -r backend/requirements.txt -r backend/requirements-m2.txt (M3's file stays as is).
2. The backend now sends M3 the fields they need: devices carry max_flex_kw and cost, history rows carry solar_kw, wind_kw, base_load_kw. M3 must confirm: clean supply is sent as solar_kw with wind_kw 0, and demand as base_load_kw.
3. proof_hash and device_hash are Keccak-256. M3's chain client hashes the 0x text again before sending, so the value on-chain is keccak(text of our hash). Anyone auditing must do the same.
4. Chain submit needs the Hardhat node running and chain_client/.env filled in. If submit fails, the proof stays status "built" and no credits are shown.
