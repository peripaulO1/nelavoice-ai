FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install --omit=dev

COPY server.js ./
COPY public ./public

RUN mkdir -p /app/data

ENV PORT=3000
ENV HOST=0.0.0.0
ENV HISTORY_FILE=/app/data/history.json

EXPOSE 3000

CMD ["node", "server.js"]
