"""Background tasks, run by the Taskiq worker (`vf worker`).

The broker uses Valkey streams: a task is acknowledged only after it finishes,
so a worker that crashes mid-task doesn't lose it.
"""

import taskiq_fastapi
from taskiq_redis import RedisAsyncResultBackend, RedisStreamBroker

from vfsb.config import get_settings

_settings = get_settings()

broker = RedisStreamBroker(url=_settings.valkey_url).with_result_backend(
    RedisAsyncResultBackend(redis_url=_settings.valkey_url, result_ex_time=3600),
)

# Lets tasks use the same FastAPI dependencies as the API (sessions, settings).
taskiq_fastapi.init(broker, "vfsb.main:app")


@broker.task
async def ping() -> str:
    """Round trip check for the worker, used by `vf worker-ping`."""
    return "pong"
