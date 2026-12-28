# 백엔드와 작업 프로세스가 함께 쓰는 개발용 Python 이미지.
# 소스는 이미지에 넣지 않고 compose에서 폴더를 /app 에 연결한다.
# 가상 환경은 /venv 볼륨에 두어 호스트에 설치되지 않게 한다.
FROM python:3.14.11-slim-bookworm

ARG UV_VERSION=0.14.0

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_PROJECT_ENVIRONMENT=/venv \
    UV_LINK_MODE=copy \
    UV_CACHE_DIR=/uv-cache

RUN pip install --no-cache-dir uv==${UV_VERSION} \
    && useradd --create-home --uid 1000 app \
    && mkdir -p /app /venv /uv-cache \
    && chown -R app:app /app /venv /uv-cache

USER app
WORKDIR /app
