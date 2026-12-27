FROM node:24-bookworm-slim AS frontend
WORKDIR /app/client
COPY client/package*.json ./
RUN --mount=type=secret,id=ca if [ -f /run/secrets/ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/ca; fi; \
    npm ci --no-audit --no-fund --fetch-retries=1
COPY client/ ./
RUN npm run build

FROM node:24-bookworm-slim
WORKDIR /app/server
COPY server/package*.json ./
RUN --mount=type=secret,id=ca if [ -f /run/secrets/ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/ca; fi; \
    npm ci --no-audit --no-fund --fetch-retries=1 --omit=dev && mkdir -p uploads && chown node:node uploads
COPY --chown=node:node server/ ./
COPY --from=frontend --chown=node:node /app/client/dist ../client/dist
ENV NODE_ENV=production PORT=5000
USER node
EXPOSE 5000
CMD ["node", "server.js"]
