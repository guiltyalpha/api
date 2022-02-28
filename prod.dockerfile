FROM public.ecr.aws/f2g8j8i0/node:16.13.2-alpine3.15 as build

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY tsconfig.json ./

COPY src/client/ src/client/

ARG REACT_APP_API_HOST

ENV REACT_APP_API_HOST $REACT_APP_API_HOST

RUN npm run client:build


# nginx state for serving content
FROM nginx:stable
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80

