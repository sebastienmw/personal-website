FROM node:24-slim AS build

WORKDIR /src

COPY package.json package-lock.json ./

RUN npm ci

# remember to .dockerignore node modules or they'll overwrite the above
COPY . .

RUN npm run build

FROM gcr.io/distroless/nodejs24-debian12 AS runtime

COPY --from=build /src/.output /app

USER 65532:65532

ENV PORT=3000

EXPOSE 3000

CMD [ "/app/server/index.mjs" ]