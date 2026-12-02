FROM node:24-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3001 DATABASE_PATH=/data/baisal.sqlite
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/build ./build
COPY --from=builder /app/dist/client ./public
COPY --from=builder /app/drizzle ./drizzle
EXPOSE 3001
VOLUME /data
CMD ["node", "build/server/main.js"]
