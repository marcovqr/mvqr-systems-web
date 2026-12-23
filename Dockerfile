
# ==========================================
# ETAPA 1: COMPILAR EL FRONTEND
# ==========================================
FROM node:24-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build


# ==========================================
# ETAPA 2: SERVIR CON NGINX
# ==========================================
FROM nginx:alpine

# Copiar archivos compilados de React
COPY --from=build /app/dist /usr/share/nginx/html

# Copiar plantilla de Nginx
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template

# Sustituir exclusivamente API_PROXY_URL
ENV NGINX_ENVSUBST_FILTER=^API_PROXY_URL$

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
