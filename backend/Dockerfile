FROM node:20-alpine

# pg needs python/make/g++ for native bindings on Alpine
RUN apk add --no-cache python3 make g++

WORKDIR /app

COPY package.json ./
RUN npm install --omit=dev

COPY index.js db.js migrate.js entrypoint.sh ./
COPY migrations/ ./migrations/

RUN chmod +x entrypoint.sh && mkdir -p /app/uploads

EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:4000/health || exit 1

CMD ["sh", "entrypoint.sh"]
