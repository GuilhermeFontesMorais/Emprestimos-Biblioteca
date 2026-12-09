FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci
RUN npm install --global typescript@5.9.3

COPY . .

CMD ["npm", "run", "dev"]
