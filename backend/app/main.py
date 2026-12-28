"""API 진입점. 지금은 서버가 떠 있는지 확인하는 주소만 있다."""

from fastapi import FastAPI

app = FastAPI(title="AXCore API")


@app.get("/api/v1/health")
def health() -> dict[str, str]:
    """서버가 요청을 받을 수 있는지 알려 준다. 로그인 없이 호출한다."""
    return {"status": "ok"}
