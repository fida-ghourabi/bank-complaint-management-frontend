# ================================
# Étape 1 : Build Angular
# ================================
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build -- --configuration production


# ================================
# Étape 2 : Serveur Nginx
# ================================
FROM nginx:alpine

COPY --from=build /app/dist/bank-app/browser /usr/share/nginx/html

# Health check
RUN echo "healthy" > /usr/share/nginx/html/health

# Nginx doit écouter sur un port > 1024 pour fonctionner en non-root
RUN sed -i 's/listen       80;/listen       8080;/' /etc/nginx/conf.d/default.conf \
    && sed -i 's/listen  \[::\]:80;/listen  [::]:8080;/' /etc/nginx/conf.d/default.conf

# Donner les permissions nécessaires à l'utilisateur nginx
RUN chown -R nginx:nginx /usr/share/nginx/html \
    /var/cache/nginx \
    /var/log/nginx \
    /etc/nginx/conf.d \
    /run

USER nginx


EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
