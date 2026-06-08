FROM node:20-alpine

WORKDIR /app

# Copy package manifests first for layer caching
COPY package.json package-lock.json ./

RUN npm ci

# Copy the rest of the source code
COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev"]
