FROM public.ecr.aws/f2g8j8i0/node:16.13.2-alpine3.15 as build

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY tsconfig.json ./

COPY src/client/ src/client/

ARG REACT_APP_API_HOST
ARG REACT_APP_SHORTENER_HOST
ARG REACT_APP_ENDPOINT_HOST
ARG REACT_APP_SENTRY_DNS
ARG REACT_APP_RECAPTCHA

ENV REACT_APP_API_HOST $REACT_APP_API_HOST
ENV REACT_APP_SHORTENER_HOST $REACT_APP_SHORTENER_HOST
ENV REACT_APP_ENDPOINT_HOST $REACT_APP_ENDPOINT_HOST
ENV REACT_APP_SENTRY_DNS $REACT_APP_SENTRY_DNS
ENV REACT_APP_RECAPTCHA $REACT_APP_RECAPTCHA

RUN npm run client:build


# nginx state for serving content
FROM public.ecr.aws/f2g8j8i0/nginx:1.20.2
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80

