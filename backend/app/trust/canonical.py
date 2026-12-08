import json
import math
from typing import Any


def _number(value: Any) -> str:
    number = float(value)
    if not math.isfinite(number):
        raise ValueError("non-finite number")
    text = f"{number:.6f}"
    if text == "-0.000000":
        text = "0.000000"
    return text


def _encode(value: Any) -> str:
    if value is None:
        return "null"
    if value is True:
        return "true"
    if value is False:
        return "false"
    if isinstance(value, (int, float)):
        return _number(value)
    if isinstance(value, str):
        return json.dumps(value, ensure_ascii=False)
    if isinstance(value, (list, tuple)):
        return "[" + ",".join(_encode(item) for item in value) + "]"
    if isinstance(value, dict):
        parts = [
            json.dumps(str(key), ensure_ascii=False) + ":" + _encode(value[key])
            for key in sorted(value.keys(), key=str)
        ]
        return "{" + ",".join(parts) + "}"
    raise TypeError("unsupported type: " + type(value).__name__)


def canonical_bytes(message: dict[str, Any]) -> bytes:
    body = {key: value for key, value in message.items() if key != "signature"}
    return _encode(body).encode("utf-8")
