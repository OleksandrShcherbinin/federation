"""Developer commands, run through the justfile.

python -m vfsb.devtools openapi       print the API's OpenAPI schema (`vf openapi`)
python -m vfsb.devtools ping-worker   send the ping task and wait (`vf worker-ping`)
"""

import asyncio
import json
import sys

from taskiq.exceptions import TaskiqResultTimeoutError

WORKER_TIMEOUT_SECONDS = 10


def openapi() -> int:
    from vfsb.main import app  # imported here: importing it reads the settings

    print(json.dumps(app.openapi(), indent=2, ensure_ascii=False))
    return 0


async def ping_worker() -> int:
    from vfsb.tasks import broker, ping  # imported here: importing it reads the settings

    await broker.startup()
    try:
        task = await ping.kiq()
        result = await task.wait_result(timeout=WORKER_TIMEOUT_SECONDS)
    except TaskiqResultTimeoutError:
        print(
            f"No answer within {WORKER_TIMEOUT_SECONDS} s. Is the worker running (vf worker)?",
            file=sys.stderr,
        )
        return 1
    finally:
        await broker.shutdown()
    if result.is_err:
        print(f"The task failed: {result.error}", file=sys.stderr)
        return 1
    print(f"Worker answered {result.return_value!r} in {result.execution_time:.3f} s")
    return 0


def main(argv: list[str]) -> int:
    match argv:
        case ["openapi"]:
            return openapi()
        case ["ping-worker"]:
            return asyncio.run(ping_worker())
        case _:
            print(__doc__, file=sys.stderr)
            return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
