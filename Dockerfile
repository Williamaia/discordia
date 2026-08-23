# Single container for EasyPanel "Aplicativo" (avoids Compose domain routing issues).
# Builds frontend + backend, serves via nginx on :80, Spring Boot on :8080 (localhost).

FROM node:22-alpine AS frontend-build
WORKDIR /frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM maven:3.9.9-eclipse-temurin-21-alpine AS backend-build
WORKDIR /backend
COPY backend/pom.xml .
COPY backend/src ./src
RUN mvn -q -DskipTests package

FROM eclipse-temurin:21-jre-alpine
RUN apk add --no-cache nginx \
  && mkdir -p /run/nginx /usr/share/nginx/html /app /app/uploads/avatars

COPY --from=frontend-build /frontend/dist /usr/share/nginx/html
COPY --from=backend-build /backend/target/*.jar /app/app.jar
COPY nginx/nginx.allinone.conf /etc/nginx/http.d/default.conf
COPY scripts/allinone-start.sh /app/start.sh
RUN chmod +x /app/start.sh \
  && rm -f /etc/nginx/http.d/default.conf.bak 2>/dev/null || true

ENV SERVER_PORT=8080
ENV UPLOADS_DIR=/app/uploads
EXPOSE 80
CMD ["/app/start.sh"]
