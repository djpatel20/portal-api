FROM node:18-alpine
WORKDIR /user/src/app
COPY package.json ./
COPY . ./
RUN yarn install
RUN yarn build
EXPOSE 3030
CMD [ "yarn", "start" ]