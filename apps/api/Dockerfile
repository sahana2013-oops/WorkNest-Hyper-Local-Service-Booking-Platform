FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY packages/shared ./packages/shared
COPY apps/api ./apps/api

RUN npm install --workspace=@worknest/shared --workspace=@worknest/api

WORKDIR /app/apps/api
EXPOSE 4000
CMD ["node", "src/index.js"]
