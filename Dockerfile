FROM node:22-alpine
WORKDIR /app
ENV PORT=3000 DATA_DIR=/data

COPY package.json server.js storage.js portal.js script.js index.html style.css ./
COPY tests ./tests

RUN mkdir /data && chown node:node /data
USER node

EXPOSE 3000
CMD ["node", "server.js"]
