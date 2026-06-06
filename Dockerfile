FROM node:20-alpine

# Install pnpm 9
RUN npm install -g pnpm@9

WORKDIR /home/app

# Install dependencies first (layer cache)
COPY package.json pnpm-lock.yaml* ./
RUN pnpm install

# Copy source (will be overridden by volume mount in dev)
COPY . .

EXPOSE 3000

CMD ["pnpm", "start"]
