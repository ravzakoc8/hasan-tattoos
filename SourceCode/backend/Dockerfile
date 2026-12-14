# =====================================================================
# DOCKERFILE — Backend'i internette (Render) çalıştırmak için tarif
# ---------------------------------------------------------------------
# Render Java'yı doğrudan tanımadığı için uygulamayı bir "Docker imajı"
# olarak paketliyoruz. İki aşama var:
#   1) build: Maven ile kodu derleyip tek bir .jar dosyası üretir
#   2) run  : sadece Java'yı ve o .jar dosyasını içeren küçük bir imaj
# =====================================================================

# ---------- 1) Derleme aşaması ----------
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
# Önce sadece pom.xml: kütüphaneler bir kez indirilir, kod değişince tekrar indirilmez
COPY pom.xml .
RUN mvn -q dependency:go-offline
COPY src ./src
RUN mvn -q -DskipTests package

# ---------- 2) Çalıştırma aşaması ----------
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
# Ücretsiz sunucuda 512 MB bellek var; Java'ya en fazla 300 MB kullanmasını söylüyoruz
CMD ["java", "-Xmx300m", "-jar", "app.jar"]
