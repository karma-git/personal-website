FROM node:20-alpine
RUN npm install -g pnpm@9
WORKDIR /home/app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY sites/tech/package.json sites/tech/package.json
RUN pnpm install --frozen-lockfile
COPY . .
EXPOSE 3000
CMD ["pnpm", "--filter", "tech", "start", "--host", "0.0.0.0", "--no-open"]
