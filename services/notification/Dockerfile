# syntax=docker/dockerfile:1.7
# Build context = racine du depot (le POM parent est necessaire) :
#   docker build -f services/notification/Dockerfile -t omnipay/notification-service .

# ---------- Stage 1 : build ----------
FROM maven:3.9-eclipse-temurin-21-alpine AS builder
WORKDIR /build

# POM d'abord : les dependances restent en cache tant que les pom.xml ne changent pas
COPY pom.xml ./
COPY services/auth/pom.xml services/auth/pom.xml
COPY services/transaction/pom.xml services/transaction/pom.xml
COPY services/notification/pom.xml services/notification/pom.xml
RUN --mount=type=cache,target=/root/.m2 \
    mvn -B -q -pl services/notification -am dependency:resolve dependency:resolve-plugins

COPY services/notification/src services/notification/src
RUN --mount=type=cache,target=/root/.m2 \
    mvn -B -q -pl services/notification -am package -DskipTests \
    && cp services/notification/target/notification-service-*-SNAPSHOT.jar /build/app.jar

# ---------- Stage 2 : runtime ----------
FROM eclipse-temurin:21-jre-alpine
RUN (apk upgrade --no-cache || (sleep 2 && apk upgrade --no-cache) || (sleep 4 && apk upgrade --no-cache)) \
    && addgroup -g 10001 -S omnigroup \
    && adduser -u 10001 -S omniuser -G omnigroup
WORKDIR /app
COPY --from=builder --chown=omniuser:omnigroup /build/app.jar app.jar

USER 10001:10001
EXPOSE 8083

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
    CMD ["wget", "-qO-", "http://localhost:8083/api/notifications/health"]

ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
