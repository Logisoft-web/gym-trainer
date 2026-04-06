FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production --legacy-peer-deps

COPY src/ ./src/
COPY scripts/ ./scripts/

EXPOSE 5007

CMD ["node", "src/server.js"]
