FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
COPY server.js ./
COPY src ./src
ENV NODE_ENV=production
USER node
EXPOSE 3333
CMD ["node", "server.js"]
