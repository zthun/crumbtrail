FROM node:lts AS setup
RUN npm install --global corepack && corepack enable
WORKDIR /usr/dev
COPY . .
RUN yarn install

FROM setup AS analyze
RUN yarn lint

FROM setup AS check
RUN yarn check

FROM setup AS test
RUN yarn test

FROM setup AS build
RUN yarn build

FROM build AS release
USER root 
RUN git config --global credential.helper store && \
    git config --global user.name "Circle CI" && \
    git config --global user.email "circle-ci@zthunworks.com"
RUN --mount=type=secret,id=GIT_CREDENTIALS,dst=/root/.git-credentials,required=true \
    --mount=type=secret,id=NPM_ID_TOKEN,env=NPM_ID_TOKEN,required=true \
    --mount=type=secret,id=GH_TOKEN,env=GH_TOKEN,required=true \
    CIRCLECI=true yarn release

FROM node:lts-alpine AS crumbtrail-cli
ARG USER=crumbtrail
ARG GROUP=breadbox
ARG UID=10001
ARG GID=10002
RUN addgroup -g ${GID} -S ${GROUP} && \
    adduser -u ${UID} -S -G ${GROUP} -h /home/${USER} ${USER} && \
    mkdir -p /home/${USER} && \
    chown -R ${USER}:${GROUP} /home/${USER} && \
    npm install -g @zthun/crumbtrail-cli && \
    npm cache clean --force
USER ${USER}
WORKDIR /home/${USER}
CMD ["crumbtrail-cli"]
