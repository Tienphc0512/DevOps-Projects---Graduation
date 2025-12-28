# ----- Build stage -----
FROM node:20 AS build
WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npx prisma generate

# ----- Runtime stage -----
FROM node:20 AS prod
WORKDIR /app

ENV NODE_ENV=production

COPY --from=build /app ./

EXPOSE 3000
CMD ["node", "src/app.js"]
