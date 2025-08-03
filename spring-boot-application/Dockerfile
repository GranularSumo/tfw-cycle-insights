# Stage 1: build the application using the Gradle Wrapper
FROM openjdk:21-jdk-slim AS builder
WORKDIR /app

# Copy wrapper and project files to download the correct Gradle version
COPY gradlew settings.gradle build.gradle ./
COPY gradle/wrapper/gradle-wrapper.properties gradle/wrapper/gradle-wrapper.jar gradle/wrapper/

# Copy application source
COPY src/ src/

RUN chmod +x gradlew \
    && ./gradlew bootJar --no-daemon --warning-mode=fail

# Stage 2: extract the layers from the Spring Boot layered JAR
FROM eclipse-temurin:21-jre AS extractor
WORKDIR /app
COPY --from=builder /app/build/libs/*.jar app.jar
RUN java -Djarmode=layertools -jar app.jar extract --destination=dependency && mkdir -p dependency

# Stage 3: runtime image with cached dependencies and application classes
FROM eclipse-temurin:21-jre
WORKDIR /app

# Copy the layered jar and extracted dependencies
COPY --from=builder /app/build/libs/*.jar app.jar
COPY --from=extractor /app/dependency/ /app/dependency/

# Launch with Spring Boot's JarLauncher
ENTRYPOINT ["java","-cp","app.jar:dependency/*","org.springframework.boot.loader.JarLauncher"]

# Application listens on port 8080
EXPOSE 8080
