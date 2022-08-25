FROM public.ecr.aws/f2g8j8i0/node:16.13.2-alpine3.15-cured as builder

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm ci

COPY tsconfig.json ./
COPY src/analytics/ src/analytics/
COPY src/db/ src/db/
COPY src/shared src/shared

RUN npm run build

CMD npm run analytics:start

