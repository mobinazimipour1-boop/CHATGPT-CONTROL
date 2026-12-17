FROM node:24-alpine

ENV NODE_ENV=production
WORKDIR /app

COPY --chown=node:node server/index.js ./index.js

USER node

EXPOSE 10000

CMD ["node", "index.js"]
