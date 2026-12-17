
# ==========================================
# ETAPA 1: COMPILAR EL FRONTEND
# ==========================================
FROM node:24-alpine AS build

# Directorio de trabajo
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias
RUN npm ci

# Copiar el código fuente
COPY . .

# Generar la compilación de producción
RUN npm run build


# ==========================================
# ETAPA 2: SERVIR CON NGINX
# ==========================================
FROM nginx:alpine

# Copiar archivos compilados de React
COPY --from=build /app/dist /usr/share/nginx/html

# Copiar configuración personalizada de Nginx
COPY nginx/default.conf /etc/nginx/conf.d/default.conf

# Exponer puerto HTTP
EXPOSE 80

# Iniciar Nginx
CMD ["nginx", "-g", "daemon off;"]
