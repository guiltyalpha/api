FROM node:20-alpine

RUN apk add --no-cache g++ make py3-pip

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

RUN npm i typescript -g

COPY . .

RUN tsc

EXPOSE 3030 3040

CMD ["node", "dist/server/index.js"]
