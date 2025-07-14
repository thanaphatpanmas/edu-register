# Use official Node.js image
FROM node:20

# Set working directory
WORKDIR /usr/src/app

# Install pnpm (as specified in package.json)
RUN corepack enable && corepack prepare pnpm@10.6.5 --activate

# Copy package.json and pnpm-lock.yaml
COPY package*.json ./

# Install dependencies with pnpm
RUN pnpm install

# Copy all project files
COPY . .

# Build code with NestJS
RUN pnpm run build

# Check if files were built correctly
RUN ls -alh dist/
RUN echo "Listing /usr/src/app before mount:" && ls -alh /usr/src/app

# Expose the port to be used (in this case port 3000)
EXPOSE 3000

# Run the application (verify dist/main.js is used)
CMD ["node", "dist/src/main.js"]
