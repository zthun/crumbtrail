FROM node:lts-alpine
ARG USER=crumbtrail
ARG GROUP=breadbox
ARG UID=10001
ARG GID=10002
ARG VERSION=latest
RUN addgroup -g ${GID} -S ${GROUP} && \
    adduser -u ${UID} -S -G ${GROUP} -h /home/${USER} ${USER} && \
    mkdir -p /home/${USER} && \
    chown -R ${USER}:${GROUP} /home/${USER} && \
    npm install -g @zthun/crumbtrail-cli@${VERSION} && \
    npm cache clean --force
USER ${USER}
WORKDIR /home/${USER}
CMD ["crumbtrail-cli"]
