FROM node:20-alpine AS runner

WORKDIR /app

RUN apk --no-cache add dumb-init

ENV NODE_ENV=production
ENV PORT=5000

LABEL org.opencontainers.image.title="RentLink Backend" \
      org.opencontainers.image.description="RentLink rental housing platform API" \
      org.opencontainers.image.authors="Faheem Karim"

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY src/ ./src/

USER node

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:5000/health || exit 1

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "src/server.js"]
