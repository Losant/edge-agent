FROM node:26.14.0-trixie AS builder
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME/bin:$PATH"

RUN apt-get update \
  && apt-get install -yq --no-install-recommends build-essential libxml2-utils

RUN mkdir -p /var/build && mkdir -p /var/output
WORKDIR /var/build

COPY ./ ./
COPY LICENSE ./packages/losant-edge
ARG TARGETARCH
RUN npx get-pnpm
ENV PNPM_CONFIG_PYTHON_EXECUTABLE=/usr/bin/python3
RUN pnpm deploy \
  --trust-lockfile \
  --filter-prod=losant-edge \
  --os=linux \
  --cpu=$([ "$TARGETARCH" = "arm64" ] && echo arm64 || echo x64) \
  --libc=glibc \
  --prod --frozen-lockfile /deploy

# install modules needed for post-build scripts and run them
WORKDIR /var/build/scripts
RUN pnpm install --prod --frozen-lockfile
RUN node third-party-licenses.js /deploy

WORKDIR /deploy
RUN pnpm rebuild --trust-lockfile classic-level
RUN rm -rf pnpm-lock.yaml pnpm-workspace.yaml scripts

# ok, now that things are built and installed, lets make the actual docker image
FROM node:26.14.0-trixie
ARG ROLLBAR_KEY
VOLUME /data
EXPOSE $WEBSERVER_PORT_DEFAULT
ENTRYPOINT ["tini", "-g", "--"]
CMD ["/opt/losant/losant-edge-agent"]

HEALTHCHECK CMD curl --no-progress-meter --fail-with-body http://127.0.0.1:$HEALTH_CHECK_PORT_DEFAULT/ || exit 1

ENV CONF_PATH_DEFAULT="/etc/losant/losant-edge-agent-config.toml" \
  STORE_PATH_DEFAULT="/data/losant-edge-agent-store.db" \
  WORKFLOW_DIRECTORY_DEFAULT="/data/workflows" \
  WEBSERVER_PORT_DEFAULT="8080" \
  HEALTH_CHECK_PORT_DEFAULT="8010" \
  NODE_NO_WARNINGS="1" \
  NODE_OPTIONS="--no-network-family-autoselection --openssl-legacy-provider --dns-result-order=ipv4first" \
  NODE_EXTRA_CA_CERTS="/etc/ssl/certs/ca-certificates.crt" \
  NODEOPCUA_LOG_LEVEL="0" \
  NODE_OPCUA_AUTO_ACCEPT_CERTS="true" \
  SNOWFLAKE_DISABLE_PLATFORM_DETECTION="true" \
  AWS_EC2_METADATA_DISABLED="true" \
  PATH="/home/losant/.config/npm/bin:${PATH}" \
  NODE_PATH="/home/losant/.config/yarn/global/node_modules:/home/losant/.config/npm/lib/node_modules" \
  ROLLBAR_KEY="${ROLLBAR_KEY}"

# http://label-schema.org/rc1/
LABEL maintainer="support@losant.com" \
  org.label-schema.schema-version="2.8.0" \
  org.label-schema.name="Losant Gateway Edge Agent" \
  org.label-schema.url="https://www.losant.com" \
  org.label-schema.vendor="SUSE" \
  org.label-schema.description="The Losant Gateway Edge Agent is a service that’s installed on every Losant Edge Compute device to manage the deployment and execution of edge workflows."

RUN apt-get update \
  && apt-get upgrade -yq --no-install-recommends \
  && apt-get install -yq --no-install-recommends tini curl \
  && npm install -g npm \
  && groupadd -r losant \
  && useradd -u 999 -r -m -g losant losant \
  && update-ca-certificates \
  && mkdir -p /etc/losant \
  && mkdir -p /data \
  && chown -R losant:losant /data

COPY --from=builder --chown=losant:losant /deploy /opt/losant

RUN mv /opt/losant/losant-edge-agent-config.example.toml $CONF_PATH_DEFAULT \
  && sed -i 's@./losant-edge-agent-store.db@'$STORE_PATH_DEFAULT'@' $CONF_PATH_DEFAULT

USER losant
RUN npm config set prefix /home/losant/.config/npm
