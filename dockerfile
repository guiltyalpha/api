FROM public.ecr.aws/f2g8j8i0/node:16.13.2-alpine3.15 as builder

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm ci

COPY tsconfig.json ./
# 1) src/shared-components/
# 2) src/db/
# 3) src/cache/
# 4) <other stuff>
COPY src/server/ src/server/
COPY src/client/ src/client/
RUN npm run build

CMD npm run start
