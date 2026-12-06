# Sambhram Universiteti sayti — production image (Next.js standalone + Payload)
# Qurish:  docker build -t sambhram-web .
FROM node:24-alpine AS base
RUN apk add --no-cache libc6-compat
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# Build paytida bazaga ulanish shart emas: sahifalar so'rov paytida (ISR) yaratiladi.
# Payload konfiguratsiyasi yuklanishi uchun vaqtinchalik qiymatlar beriladi — image ichida saqlanmaydi.
ARG NEXT_PUBLIC_SERVER_URL=https://sambhram.uz
ENV NEXT_PUBLIC_SERVER_URL=$NEXT_PUBLIC_SERVER_URL
RUN PAYLOAD_SECRET=build-only DATABASE_URL=postgres://build:build@127.0.0.1:1/build npm run build

FROM base AS runner
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    MEDIA_DIR=/app/media
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
RUN mkdir -p /app/media && chown nextjs:nodejs /app/media
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
