# ---- Builder ----
FROM node:24-alpine AS builder

WORKDIR /app

# Compile SQLite when a prebuilt binary is unavailable for this platform.
RUN apk add --no-cache python3 make g++

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

COPY . ./
RUN npm run build && npm prune --omit=dev

# ---- Release ----
FROM node:24-alpine AS release

WORKDIR /app

COPY --from=builder /app/package.json ./
COPY --from=builder /app/build ./build
COPY --from=builder /app/node_modules ./node_modules

ENV NODE_ENV=production

EXPOSE 3000
ENTRYPOINT ["node", "build/index.js"]
