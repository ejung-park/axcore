# 프론트엔드 개발용 이미지.
# 소스는 이미지에 넣지 않고 compose에서 frontend/ 폴더를 /app 에 연결한다.
# node_modules 와 pnpm 저장소는 컨테이너 볼륨에만 두어 호스트에 설치되지 않게 한다.
FROM node:24.24.0-bookworm-slim

ARG PNPM_VERSION=12.30.1

ENV PNPM_HOME=/pnpm \
    CI=false

RUN npm install -g pnpm@${PNPM_VERSION} \
    && mkdir -p /app/node_modules /pnpm/store \
    && chown -R node:node /app /pnpm

USER node
WORKDIR /app

RUN pnpm config set store-dir /pnpm/store

EXPOSE 5173
