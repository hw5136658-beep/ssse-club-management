FROM node:22-slim

WORKDIR /app

# Copy package manifests first for layer caching
COPY package.json ./
COPY server/package*.json ./server/
COPY client/package*.json ./client/

# Install dependencies
RUN npm install --prefix server && npm install --prefix client

# Copy source code
COPY . .

# Build React frontend
RUN npm run --prefix client build

ENV NODE_ENV=production
ENV PORT=8000

EXPOSE 8000

CMD ["node", "server/src/index.js"]
