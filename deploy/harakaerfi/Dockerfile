# Image untuk harakaerfi.com (folder "WEBSITE HARAKA"), dipakai Coolify.
# Build context = root repo, karena Coolify tidak menerima base directory yang mengandung spasi.
# Dipakai dengan: build pack Dockerfile, base directory "/", Dockerfile location "/deploy/harakaerfi/Dockerfile".

FROM node:20-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY ["WEBSITE HARAKA/package.json", "WEBSITE HARAKA/package-lock.json", "./"]
# npm install (bukan npm ci): package-lock.json di repo belum sinkron dengan package.json.
RUN npm install --no-audit --no-fund
COPY ["WEBSITE HARAKA/", "./"]
RUN npm run build

FROM node:20-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/next.config.ts ./next.config.ts
EXPOSE 3000
USER node
CMD ["node_modules/.bin/next", "start", "-p", "3000", "-H", "0.0.0.0"]
