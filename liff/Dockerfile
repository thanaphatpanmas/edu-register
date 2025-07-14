FROM node:20 AS base
WORKDIR /app

# Install pnpm globally
RUN npm i -g pnpm

# Copy package.json and lock file
COPY package.json pnpm-lock.yaml ./

# Install dependencies
RUN pnpm install

# Build args
ARG NODE_ENV
ARG NEXT_PUBLIC_SHOW_LOGGER
ARG NEXT_PUBLIC_LIFF_URL
ARG NEXT_PUBLIC_SERVER_URL
ARG NEXT_PUBLIC_LIFF_ID

# Write env to .env.production file
RUN echo "NODE_ENV=$NODE_ENV" > .env.production && \
  echo "NEXT_PUBLIC_SHOW_LOGGER=$NEXT_PUBLIC_SHOW_LOGGER" >> .env.production && \
  echo "NEXT_PUBLIC_LIFF_URL=$NEXT_PUBLIC_LIFF_URL" >> .env.production && \
  echo "NEXT_PUBLIC_SERVER_URL=$NEXT_PUBLIC_SERVER_URL" >> .env.production && \
  echo "NEXT_PUBLIC_LIFF_ID=$NEXT_PUBLIC_LIFF_ID" >> .env.production

# Copy the rest of the application files
COPY . .

# Copy fonts if they are stored in a folder
COPY ./public/fonts ./public/fonts

# Build the app
RUN pnpm build

# Debug step: check contents of /app directory
RUN ls -al /app

# Production image setup
FROM node:20-alpine3.19 as release
WORKDIR /app

# Install pnpm globally
RUN npm i -g pnpm

# Copy necessary files from the base image
COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/package.json ./package.json
COPY --from=base /app/.next ./.next
COPY --from=base /app/next.config.js ./next.config.js
COPY --from=base /app/public/fonts ./public/fonts
COPY --from=base /app ./app

# Expose the port
EXPOSE 4000

# Run the app in production mode
CMD ["pnpm", "start:prod"]
