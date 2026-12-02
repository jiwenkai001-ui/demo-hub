FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server.js platform.js logic.js withdrawals.js ./
COPY public ./public
ENV HOST=0.0.0.0 PORT=4317 XIAOQI_DATA_DIR=/data
VOLUME /data
EXPOSE 4317
CMD ["node","server.js"]
