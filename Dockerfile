FROM node:22-bookworm-slim

WORKDIR /app

RUN corepack enable

COPY package.json ./

RUN pnpm install

COPY . .

RUN mkdir -p uploads

EXPOSE 3000

CMD ["pnpm", "start"]

