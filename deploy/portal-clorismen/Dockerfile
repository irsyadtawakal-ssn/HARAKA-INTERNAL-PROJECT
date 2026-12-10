# Image untuk portal.clorismen.co.id (folder "PORTAL CLORISMEN"), dipakai Coolify.
# Build context = root repo, karena Coolify tidak menerima base directory yang mengandung spasi.
# Dipakai dengan: build pack Dockerfile, base directory "/", Dockerfile location "/deploy/portal-clorismen/Dockerfile".

FROM node:20-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY ["PORTAL CLORISMEN/package.json", "PORTAL CLORISMEN/package-lock.json", "./"]
RUN npm ci --no-audit --no-fund
COPY ["PORTAL CLORISMEN/", "./"]
RUN npm run build

FROM node:20-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
EXPOSE 3000
USER node
CMD ["node", "server.js"]
