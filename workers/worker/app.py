"""Celery 진입점. 지금은 작업 프로세스가 떠 있는지 확인하는 작업만 있다."""

import os

from celery import Celery

app = Celery(
    "axcore",
    broker=os.environ["CELERY_BROKER_URL"],
    backend=os.environ["CELERY_RESULT_BACKEND"],
)


@app.task(name="worker.ping")
def ping() -> str:
    """작업 큐와 작업 프로세스가 이어져 있는지 확인한다."""
    return "pong"
