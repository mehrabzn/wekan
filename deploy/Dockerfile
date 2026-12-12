# Source image for this repository. The upstream Dockerfile packages a prebuilt
# WeKan release and does not contain the enterprise modules added here.
# Build: docker compose -f deploy/docker-compose.yml build

FROM node:22-bookworm

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    curl ca-certificates python3 make g++ git \
    chromium \
    libreoffice-writer libreoffice-calc \
    clamav clamav-daemon \
  && rm -rf /var/lib/apt/lists/* \
  && freshclam \
  && curl -fsSL "https://install.meteor.com/?release=3.6.2" | sh

WORKDIR /src
COPY . .
ENV METEOR_ALLOW_SUPERUSER=1
RUN test -f rspack.config.js \
 && meteor npm install --no-audit --no-fund \
 && meteor build --directory /build --server-only --architecture os.linux.x86_64 \
  && cd /build/bundle/programs/server \
  && npm install --omit=dev \
  && rm -rf /src /root/.meteor

COPY deploy/docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod 755 /docker-entrypoint.sh

ENV PORT=3000
WORKDIR /build/bundle
EXPOSE 3000
ENTRYPOINT ["/docker-entrypoint.sh"]
CMD ["node", "main.js"]
