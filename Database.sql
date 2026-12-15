-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: cultura_scz
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `administradores`
--

DROP TABLE IF EXISTS `administradores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `administradores` (
  `id_admin` int NOT NULL AUTO_INCREMENT,
  `usuario` varchar(50) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `creado_en` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_admin`),
  UNIQUE KEY `usuario` (`usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `administradores`
--

LOCK TABLES `administradores` WRITE;
/*!40000 ALTER TABLE `administradores` DISABLE KEYS */;
INSERT INTO `administradores` VALUES (1,'admin','$2y$10$aQM9XPnbxSLEANSdtBT03e2XbFtR2YYyt9pZuVx07w2kr.yQ4/fMK','2026-12-02 21:15:15');
/*!40000 ALTER TABLE `administradores` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categorias`
--

DROP TABLE IF EXISTS `categorias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categorias` (
  `id_categoria` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  `color` varchar(7) NOT NULL,
  PRIMARY KEY (`id_categoria`),
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categorias`
--

LOCK TABLES `categorias` WRITE;
/*!40000 ALTER TABLE `categorias` DISABLE KEYS */;
INSERT INTO `categorias` VALUES (1,'Música','Eventos musicales y conciertos','#E74C3C'),(2,'Arte','Exposiciones y actividades artísticas','#9B59B6'),(3,'Cultural','Patrimonio, turismo y actividades culturales','#2ECC71'),(4,'Deportes','Actividades y competiciones deportivas','#3498DB'),(5,'Gastronomía','Ferias y experiencias gastronómicas','#E67E22'),(6,'Negocios','Ferias y encuentros empresariales','#34495E'),(7,'Educación','Cursos, talleres y actividades educativas','#F1C40F'),(8,'Tecnología','Eventos tecnológicos e innovación','#1ABC9C'),(9,'Familiares','Actividades para toda la familia','#FF69B4'),(10,'Fiestas','Celebraciones y festividades','#8E44AD'),(11,'Comunidad','Actividades y encuentros comunitarios','#95A5A6'),(12,'Otros','Eventos que no pertenecen a otras categorías','#7F8C8D');
/*!40000 ALTER TABLE `categorias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `comentarios`
--

DROP TABLE IF EXISTS `comentarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `comentarios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `usuario_id` int NOT NULL,
  `evento_id` int NOT NULL,
  `comentario` text NOT NULL,
  `comentario_padre_id` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `usuario_id` (`usuario_id`),
  KEY `evento_id` (`evento_id`),
  KEY `comentario_padre_id` (`comentario_padre_id`),
  CONSTRAINT `comentarios_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `comentarios_ibfk_2` FOREIGN KEY (`evento_id`) REFERENCES `eventos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `comentarios_ibfk_3` FOREIGN KEY (`comentario_padre_id`) REFERENCES `comentarios` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=60 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `comentarios`
--

LOCK TABLES `comentarios` WRITE;
/*!40000 ALTER TABLE `comentarios` DISABLE KEYS */;
INSERT INTO `comentarios` VALUES (59,1,87,'Amo este evento!',NULL,'2026-12-09 20:58:32');
/*!40000 ALTER TABLE `comentarios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `etiquetas_categoria`
--

DROP TABLE IF EXISTS `etiquetas_categoria`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `etiquetas_categoria` (
  `id_etiqueta` int NOT NULL AUTO_INCREMENT,
  `id_categoria` int NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `nombre_normalizado` varchar(100) NOT NULL,
  PRIMARY KEY (`id_etiqueta`),
  UNIQUE KEY `unique_tag_category` (`id_categoria`,`nombre_normalizado`),
  CONSTRAINT `etiquetas_categoria_ibfk_1` FOREIGN KEY (`id_categoria`) REFERENCES `categorias` (`id_categoria`)
) ENGINE=InnoDB AUTO_INCREMENT=73 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `etiquetas_categoria`
--

LOCK TABLES `etiquetas_categoria` WRITE;
/*!40000 ALTER TABLE `etiquetas_categoria` DISABLE KEYS */;
INSERT INTO `etiquetas_categoria` VALUES (1,1,'Acústico','acústico'),(2,1,'Bandas locales','bandas locales'),(3,1,'Jazz','jazz'),(4,1,'Electrónica','electrónica'),(5,1,'Folklore','folklore'),(6,1,'Coros','coros'),(7,1,'Música en vivo','música en vivo'),(8,2,'Acuarela','acuarela'),(9,2,'Arte independiente','arte independiente'),(10,2,'Cerámica','cerámica'),(11,2,'Fotografía','fotografía'),(12,2,'Ilustración','ilustración'),(13,2,'Muralismo','muralismo'),(14,2,'Exposición','exposición'),(15,3,'Patrimonio','patrimonio'),(16,3,'Folklore','folklore'),(17,3,'Cine boliviano','cine boliviano'),(18,3,'Historia regional','historia regional'),(19,3,'Danzas tradicionales','danzas tradicionales'),(20,3,'Turismo cultural','turismo cultural'),(21,4,'Running','running'),(22,4,'Fútbol','fútbol'),(23,4,'Ciclismo','ciclismo'),(24,4,'Zumba','zumba'),(25,4,'Voleibol','voleibol'),(26,4,'Yoga','yoga'),(27,4,'Ajedrez','ajedrez'),(28,5,'Café','café'),(29,5,'Comida típica','comida típica'),(30,5,'Postres','postres'),(31,5,'Cocina en vivo','cocina en vivo'),(32,5,'Comida saludable','comida saludable'),(33,5,'Sabores regionales','sabores regionales'),(34,6,'Empleo','empleo'),(35,6,'Emprendimiento','emprendimiento'),(36,6,'Networking','networking'),(37,6,'Finanzas','finanzas'),(38,6,'Innovación comercial','innovación comercial'),(39,7,'Lectura','lectura'),(40,7,'Escritura','escritura'),(41,7,'Fotografía','fotografía'),(42,7,'Idiomas','idiomas'),(43,7,'Historia','historia'),(44,7,'Manualidades','manualidades'),(45,7,'Educación ambiental','educación ambiental'),(46,8,'Desarrollo de software','desarrollo de software'),(47,8,'Inteligencia artificial','inteligencia artificial'),(48,8,'Programación','programación'),(49,8,'Robótica','robótica'),(50,8,'UX/UI','ux/ui'),(51,8,'Innovación','innovación'),(52,9,'Juegos','juegos'),(53,9,'Cuentacuentos','cuentacuentos'),(54,9,'Teatro infantil','teatro infantil'),(55,9,'Ciencia para niños','ciencia para niños'),(56,9,'Manualidades','manualidades'),(57,10,'Navideño','navideño'),(58,10,'Desfile','desfile'),(59,10,'Villancicos','villancicos'),(60,10,'Carnaval','carnaval'),(61,10,'Celebración','celebración'),(62,11,'Voluntariado','voluntariado'),(63,11,'Mascotas','mascotas'),(64,11,'Reciclaje','reciclaje'),(65,11,'Solidaridad','solidaridad'),(66,11,'Bienestar','bienestar'),(67,11,'Huertos urbanos','huertos urbanos'),(68,12,'Juegos de mesa','juegos de mesa'),(69,12,'Audiovisual','audiovisual'),(70,12,'Cultura pop','cultura pop'),(71,12,'Fotografía','fotografía'),(72,12,'Talento local','talento local');
/*!40000 ALTER TABLE `etiquetas_categoria` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `etiquetas_generales`
--

DROP TABLE IF EXISTS `etiquetas_generales`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `etiquetas_generales` (
  `id_etiqueta` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `nombre_normalizado` varchar(100) NOT NULL,
  PRIMARY KEY (`id_etiqueta`),
  UNIQUE KEY `nombre_normalizado` (`nombre_normalizado`)
) ENGINE=InnoDB AUTO_INCREMENT=29 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `etiquetas_generales`
--

LOCK TABLES `etiquetas_generales` WRITE;
/*!40000 ALTER TABLE `etiquetas_generales` DISABLE KEYS */;
INSERT INTO `etiquetas_generales` VALUES (1,'Actividad física','actividad física'),(2,'Aire libre','aire libre'),(3,'Aprendizaje','aprendizaje'),(4,'Celebración','celebración'),(5,'Comunidad','comunidad'),(6,'Creatividad','creatividad'),(7,'En vivo','en vivo'),(8,'Exposición','exposición'),(9,'Familiar','familiar'),(10,'Feria','feria'),(11,'Gastronomía','gastronomía'),(12,'Hecho a mano','hecho a mano'),(13,'Historia','historia'),(14,'Innovación','innovación'),(15,'Música','música'),(16,'Música local','música local'),(17,'Naturaleza','naturaleza'),(18,'Networking','networking'),(19,'Para niños','para niños'),(20,'Patrimonio','patrimonio'),(21,'Taller','taller'),(22,'Tecnología','tecnología'),(23,'Voluntariado','voluntariado'),(24,'Sostenible','sostenible'),(25,'Emprendedores','emprendedores'),(26,'Cultura local','cultura local'),(27,'Participativo','participativo'),(28,'Entrada libre','entrada libre');
/*!40000 ALTER TABLE `etiquetas_generales` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `evento_etiqueta_categoria`
--

DROP TABLE IF EXISTS `evento_etiqueta_categoria`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `evento_etiqueta_categoria` (
  `id_evento` int NOT NULL,
  `id_etiqueta` int NOT NULL,
  PRIMARY KEY (`id_evento`),
  KEY `id_etiqueta` (`id_etiqueta`),
  CONSTRAINT `evento_etiqueta_categoria_ibfk_1` FOREIGN KEY (`id_evento`) REFERENCES `eventos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `evento_etiqueta_categoria_ibfk_2` FOREIGN KEY (`id_etiqueta`) REFERENCES `etiquetas_categoria` (`id_etiqueta`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `evento_etiqueta_categoria`
--

LOCK TABLES `evento_etiqueta_categoria` WRITE;
/*!40000 ALTER TABLE `evento_etiqueta_categoria` DISABLE KEYS */;
INSERT INTO `evento_etiqueta_categoria` VALUES (8,2),(5,3),(97,3),(2,4),(7,4),(1,5),(3,6),(4,6),(6,7),(9,8),(10,8),(11,8),(14,9),(16,9),(12,10),(15,10),(98,12),(13,13),(17,16),(19,17),(22,17),(23,17),(18,18),(20,18),(24,18),(99,18),(21,20),(27,21),(31,21),(32,22),(25,23),(100,25),(26,26),(28,27),(29,27),(30,27),(33,28),(35,28),(36,28),(40,28),(34,29),(39,29),(38,30),(37,32),(43,34),(46,34),(41,36),(44,36),(45,36),(48,36),(42,38),(47,38),(51,39),(52,40),(49,41),(50,41),(55,41),(56,42),(53,43),(54,44),(57,46),(62,47),(63,47),(58,48),(61,48),(59,49),(60,49),(64,50),(65,52),(66,54),(67,55),(68,55),(69,55),(70,55),(72,55),(71,56),(75,57),(79,57),(80,57),(74,58),(76,58),(77,58),(73,59),(78,59),(85,62),(86,62),(81,63),(87,63),(83,64),(88,65),(82,66),(84,66),(89,68),(95,68),(91,70),(94,70),(93,71),(96,71),(90,72),(92,72);
/*!40000 ALTER TABLE `evento_etiqueta_categoria` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `evento_etiqueta_general`
--

DROP TABLE IF EXISTS `evento_etiqueta_general`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `evento_etiqueta_general` (
  `id_evento` int NOT NULL,
  `id_etiqueta` int NOT NULL,
  PRIMARY KEY (`id_evento`,`id_etiqueta`),
  KEY `id_etiqueta` (`id_etiqueta`),
  CONSTRAINT `evento_etiqueta_general_ibfk_1` FOREIGN KEY (`id_evento`) REFERENCES `eventos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `evento_etiqueta_general_ibfk_2` FOREIGN KEY (`id_etiqueta`) REFERENCES `etiquetas_generales` (`id_etiqueta`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `evento_etiqueta_general`
--

LOCK TABLES `evento_etiqueta_general` WRITE;
/*!40000 ALTER TABLE `evento_etiqueta_general` DISABLE KEYS */;
INSERT INTO `evento_etiqueta_general` VALUES (3,1),(10,1),(15,1),(25,1),(26,1),(27,1),(28,1),(29,1),(30,1),(31,1),(32,1),(35,1),(58,1),(74,1),(77,1),(85,1),(87,1),(100,1),(10,2),(12,2),(16,2),(25,2),(26,2),(27,2),(28,2),(29,2),(30,2),(31,2),(32,2),(39,2),(44,2),(57,2),(97,2),(100,2),(1,3),(12,3),(20,3),(28,3),(29,3),(33,3),(42,3),(45,3),(46,3),(49,3),(50,3),(51,3),(52,3),(53,3),(54,3),(55,3),(56,3),(68,3),(75,3),(5,4),(7,4),(39,4),(45,4),(49,4),(55,4),(57,4),(69,4),(73,4),(74,4),(75,4),(76,4),(77,4),(78,4),(79,4),(80,4),(86,4),(89,4),(96,4),(2,5),(4,5),(5,5),(6,5),(13,5),(14,5),(29,5),(54,5),(61,5),(73,5),(74,5),(75,5),(76,5),(77,5),(78,5),(79,5),(80,5),(94,5),(9,6),(10,6),(11,6),(12,6),(13,6),(14,6),(15,6),(16,6),(17,6),(27,6),(52,6),(53,6),(56,6),(89,6),(90,6),(91,6),(92,6),(93,6),(94,6),(95,6),(96,6),(98,6),(100,6),(1,7),(2,7),(3,7),(4,7),(5,7),(6,7),(7,7),(8,7),(21,7),(40,7),(46,7),(52,7),(60,7),(97,7),(1,8),(6,8),(9,8),(10,8),(11,8),(12,8),(13,8),(14,8),(15,8),(16,8),(38,8),(57,8),(59,8),(81,8),(83,8),(93,8),(98,8),(99,8),(11,9),(19,9),(20,9),(37,9),(41,9),(51,9),(65,9),(66,9),(67,9),(68,9),(69,9),(70,9),(71,9),(72,9),(80,9),(90,9),(95,9),(98,9),(5,10),(7,10),(8,10),(25,10),(32,10),(33,10),(34,10),(35,10),(36,10),(37,10),(38,10),(39,10),(40,10),(41,10),(43,10),(51,10),(61,10),(62,10),(72,10),(73,10),(74,10),(78,10),(95,10),(20,11),(33,11),(34,11),(35,11),(36,11),(37,11),(38,11),(39,11),(40,11),(53,11),(67,11),(70,11),(72,11),(79,11),(86,11),(100,11),(9,12),(10,12),(11,12),(12,12),(13,12),(14,12),(15,12),(16,12),(22,12),(31,12),(32,12),(33,12),(54,12),(74,12),(83,12),(85,12),(91,12),(92,12),(98,12),(1,13),(3,13),(13,13),(14,13),(17,13),(18,13),(19,13),(20,13),(21,13),(22,13),(23,13),(24,13),(35,13),(38,13),(40,13),(50,13),(56,13),(60,13),(64,13),(81,13),(94,13),(99,13),(14,14),(22,14),(30,14),(31,14),(39,14),(45,14),(48,14),(55,14),(57,14),(58,14),(59,14),(60,14),(61,14),(62,14),(63,14),(64,14),(95,14),(1,15),(2,15),(3,15),(4,15),(5,15),(6,15),(7,15),(8,15),(10,15),(18,15),(19,15),(47,15),(70,15),(83,15),(94,15),(97,15),(98,15),(1,16),(2,16),(3,16),(4,16),(5,16),(6,16),(7,16),(8,16),(25,16),(28,16),(62,16),(80,16),(82,16),(88,16),(89,16),(97,16),(9,17),(22,17),(24,17),(42,17),(67,17),(81,17),(82,17),(83,17),(84,17),(85,17),(86,17),(87,17),(88,17),(93,17),(99,17),(100,17),(2,18),(21,18),(23,18),(27,18),(30,18),(41,18),(42,18),(43,18),(44,18),(45,18),(46,18),(47,18),(48,18),(65,18),(76,18),(77,18),(88,18),(93,18),(9,19),(19,19),(34,19),(44,19),(50,19),(58,19),(59,19),(65,19),(66,19),(67,19),(68,19),(69,19),(70,19),(71,19),(72,19),(75,19),(97,19),(98,19),(17,20),(18,20),(19,20),(20,20),(21,20),(22,20),(23,20),(24,20),(54,20),(72,20),(73,20),(99,20),(8,21),(9,21),(42,21),(43,21),(44,21),(49,21),(50,21),(51,21),(52,21),(53,21),(54,21),(55,21),(56,21),(61,21),(65,21),(66,21),(67,21),(68,21),(76,21),(80,21),(82,21),(88,21),(92,21),(25,22),(32,22),(34,22),(36,22),(51,22),(56,22),(57,22),(58,22),(59,22),(60,22),(61,22),(62,22),(63,22),(64,22),(66,22),(71,22),(81,22),(87,22),(96,22),(11,23),(15,23),(33,23),(41,23),(50,23),(53,23),(63,23),(69,23),(78,23),(81,23),(82,23),(83,23),(84,23),(85,23),(86,23),(87,23),(88,23),(91,23),(97,23),(2,24),(6,24),(13,24),(17,24),(24,24),(27,24),(28,24),(37,24),(43,24),(48,24),(49,24),(63,24),(78,24),(86,24),(90,24),(4,25),(8,25),(23,25),(26,25),(34,25),(38,25),(41,25),(42,25),(43,25),(44,25),(45,25),(46,25),(47,25),(48,25),(49,25),(63,25),(64,25),(70,25),(84,25),(90,25),(17,26),(18,26),(19,26),(20,26),(21,26),(22,26),(23,26),(24,26),(26,26),(30,26),(36,26),(55,26),(58,26),(59,26),(62,26),(64,26),(73,26),(76,26),(85,26),(89,26),(91,26),(99,26),(12,27),(15,27),(17,27),(18,27),(23,27),(40,27),(46,27),(68,27),(71,27),(75,27),(84,27),(89,27),(90,27),(91,27),(92,27),(93,27),(94,27),(95,27),(96,27),(3,28),(16,28),(21,28),(31,28),(36,28),(47,28),(52,28),(69,28),(71,28),(79,28),(82,28),(84,28),(87,28),(96,28);
/*!40000 ALTER TABLE `evento_etiqueta_general` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `eventos`
--

DROP TABLE IF EXISTS `eventos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `eventos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `titulo` varchar(255) NOT NULL,
  `fecha` date NOT NULL,
  `hora` varchar(50) NOT NULL,
  `lugar` varchar(255) NOT NULL,
  `descripcion` text NOT NULL,
  `imagen_url` varchar(500) NOT NULL,
  `entrada` varchar(100) DEFAULT 'Gratuita',
  `creado_en` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `id_categoria` int DEFAULT NULL,
  `latitud` decimal(10,7) DEFAULT NULL,
  `longitud` decimal(10,7) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_eventos_categorias` (`id_categoria`),
  CONSTRAINT `fk_eventos_categorias` FOREIGN KEY (`id_categoria`) REFERENCES `categorias` (`id_categoria`)
) ENGINE=InnoDB AUTO_INCREMENT=101 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `eventos`
--

LOCK TABLES `eventos` WRITE;
/*!40000 ALTER TABLE `eventos` DISABLE KEYS */;
INSERT INTO `eventos` VALUES (1,'Noche de música cruceña','2027-01-09','16:00','Cambódromo','Noche de música cruceña. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1514523457785-8b1e7f6a1a9b?auto=format&fit=crop&w=1200&q=80','Bs. 20','2026-12-09 13:05:50',1,-17.7558000,-63.1650000),(2,'Festival de bandas emergentes','2026-11-01','16:00','UAGRM, campus central','Festival de bandas emergentes. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80','Bs. 30','2026-12-09 13:05:50',1,-17.7830000,-63.1970000),(3,'Concierto acústico','2026-12-12','11:00','Biblioteca Municipal','Concierto acústico. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1200&q=80','Aporte voluntario','2026-12-09 13:05:50',1,-17.7836000,-63.1814000),(4,'Jam session de jazz','2027-03-21','10:00','Mercado Nuevo Los Pozos','Jam session de jazz. Una experiencia cultural y recreativa para Santa Cruz de la Sierra. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',1,-17.7900000,-63.1780000),(5,'Coros navideños','2027-01-15','19:00','Museo de Historia Regional','Coros navideños. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80','Gratuita','2026-12-09 13:05:50',1,-17.7830000,-63.1808000),(6,'Ritmos latinos en vivo','2027-03-12','19:00','Cine Center Santa Cruz','Ritmos latinos en vivo. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1200&q=80','Aporte voluntario','2026-12-09 13:05:50',1,-17.7830000,-63.1800000),(7,'Festival de música electrónica','2026-11-21','19:30','Parque Urbano Central','Festival de música electrónica. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',1,-17.7896000,-63.1869000),(8,'Serenata a Santa Cruz','2027-02-12','20:00','Parque Los Mangales','Serenata a Santa Cruz. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=1200&q=80','Aporte voluntario','2026-12-09 13:05:50',1,-17.7590000,-63.1920000),(9,'Exposición de arte local','2026-10-09','17:00','Plaza 24 de Septiembre','Exposición de arte local. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80','Aporte voluntario','2026-12-09 13:05:50',2,-17.7833000,-63.1821000),(10,'Taller de acuarela urbana','2027-03-05','19:00','Centro de Convenciones','Taller de acuarela urbana. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',2,-17.7896000,-63.1869000),(11,'Feria de ilustración independiente','2026-12-17','15:00','Centro Cultural La Casona','Feria de ilustración independiente. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',2,-17.7891000,-63.1817000),(12,'Muestra de fotografía','2027-03-06','10:00','Fexpocruz','Muestra de fotografía. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=1200&q=80','Aporte voluntario','2026-12-09 13:05:50',2,-17.7682000,-63.1820000),(13,'Laboratorio de cerámica','2026-10-18','17:00','Casa de la Cultura Raúl Otero Reiche','Laboratorio de cerámica. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80','Bs. 30','2026-12-09 13:05:50',2,-17.7838000,-63.1821000),(14,'Noche de galerías abiertas','2027-02-13','19:00','Jardín Botánico Municipal','Noche de galerías abiertas. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80','Entrada libre','2026-12-09 13:05:50',2,-17.7648000,-63.0707000),(15,'Taller de muralismo','2026-10-10','11:00','Manzana 1 Espacio de Arte','Taller de muralismo. Una experiencia cultural y recreativa para Santa Cruz de la Sierra. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80','Entrada libre','2026-12-09 13:05:50',2,-17.7875000,-63.1845000),(16,'Exposición de arte reciclado','2027-01-22','11:00','Cambódromo','Exposición de arte reciclado. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=1200&q=80','Bs. 20','2026-12-09 13:05:50',2,-17.7558000,-63.1650000),(17,'Ruta de patrimonio cruceño','2027-03-11','19:30','UAGRM, campus central','Ruta de patrimonio cruceño. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1200&q=80','Aporte voluntario','2026-12-09 13:05:50',3,-17.7830000,-63.1970000),(18,'Encuentro de tradiciones cambas','2027-04-02','15:00','Biblioteca Municipal','Encuentro de tradiciones cambas. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',3,-17.7836000,-63.1814000),(19,'Ciclo de cine boliviano','2027-04-16','15:00','Mercado Nuevo Los Pozos','Ciclo de cine boliviano. Una experiencia cultural y recreativa para Santa Cruz de la Sierra. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1200&q=80','Gratuita','2026-12-09 13:05:50',3,-17.7900000,-63.1780000),(20,'Feria de libros regionales','2027-03-14','19:30','Museo de Historia Regional','Feria de libros regionales. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80','Gratuita','2026-12-09 13:05:50',3,-17.7830000,-63.1808000),(21,'Visita interpretativa al museo','2026-12-18','17:00','Cine Center Santa Cruz','Visita interpretativa al museo. Una experiencia cultural y recreativa para Santa Cruz de la Sierra. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1514523457785-8b1e7f6a1a9b?auto=format&fit=crop&w=1200&q=80','Bs. 30','2026-12-09 13:05:50',3,-17.7830000,-63.1800000),(22,'Festival de danzas folklóricas','2027-02-27','15:00','Parque Urbano Central','Festival de danzas folklóricas. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',3,-17.7896000,-63.1869000),(23,'Cuentos y leyendas cruceñas','2027-03-26','18:00','Parque Los Mangales','Cuentos y leyendas cruceñas. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1200&q=80','Bs. 20','2026-12-09 13:05:50',3,-17.7590000,-63.1920000),(24,'Recorrido cultural por el centro','2027-04-11','19:30','Plaza 24 de Septiembre','Recorrido cultural por el centro. Una experiencia cultural y recreativa para Santa Cruz de la Sierra. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',3,-17.7833000,-63.1821000),(25,'Carrera urbana 5K','2027-02-26','10:00','Centro de Convenciones','Carrera urbana 5K. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80','Gratuita','2026-12-09 13:05:50',4,-17.7896000,-63.1869000),(26,'Torneo de fútbol 7','2027-02-05','16:00','Centro Cultural La Casona','Torneo de fútbol 7. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1200&q=80','Aporte voluntario','2026-12-09 13:05:50',4,-17.7891000,-63.1817000),(27,'Rodada ciclista familiar','2027-04-17','11:00','Fexpocruz','Rodada ciclista familiar. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1200&q=80','Bs. 30','2026-12-09 13:05:50',4,-17.7682000,-63.1820000),(28,'Clase abierta de zumba','2027-02-14','19:00','Casa de la Cultura Raúl Otero Reiche','Clase abierta de zumba. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=1200&q=80','Bs. 20','2026-12-09 13:05:50',4,-17.7838000,-63.1821000),(29,'Encuentro de voleibol','2027-02-07','20:00','Jardín Botánico Municipal','Encuentro de voleibol. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80','Bs. 20','2026-12-09 13:05:50',4,-17.7648000,-63.0707000),(30,'Jornada de yoga al aire libre','2027-04-09','19:00','Manzana 1 Espacio de Arte','Jornada de yoga al aire libre. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80','Bs. 30','2026-12-09 13:05:50',4,-17.7875000,-63.1845000),(31,'Torneo de ajedrez','2027-01-24','11:00','Cambódromo','Torneo de ajedrez. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',4,-17.7558000,-63.1650000),(32,'Caminata ecológica guiada','2027-01-21','10:00','UAGRM, campus central','Caminata ecológica guiada. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',4,-17.7830000,-63.1970000),(33,'Feria de sabores cruceños','2026-10-30','16:00','Biblioteca Municipal','Feria de sabores cruceños. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80','Bs. 20','2026-12-09 13:05:50',5,-17.7836000,-63.1814000),(34,'Festival de café de especialidad','2027-01-30','15:00','Mercado Nuevo Los Pozos','Festival de café de especialidad. Una experiencia cultural y recreativa para Santa Cruz de la Sierra. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',5,-17.7900000,-63.1780000),(35,'Taller de horneado de masitas','2027-03-20','10:00','Museo de Historia Regional','Taller de horneado de masitas. Una experiencia cultural y recreativa para Santa Cruz de la Sierra. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80','Bs. 30','2026-12-09 13:05:50',5,-17.7830000,-63.1808000),(36,'Mercado gastronómico','2027-01-08','20:00','Cine Center Santa Cruz','Mercado gastronómico. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=1200&q=80','Entrada libre','2026-12-09 13:05:50',5,-17.7830000,-63.1800000),(37,'Ruta de postres artesanales','2027-01-02','16:00','Parque Urbano Central','Ruta de postres artesanales. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1200&q=80','Gratuita','2026-12-09 13:05:50',5,-17.7896000,-63.1869000),(38,'Cocina en vivo regional','2026-12-27','18:00','Parque Los Mangales','Cocina en vivo regional. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',5,-17.7590000,-63.1920000),(39,'Feria de comida vegetariana','2026-12-26','11:00','Plaza 24 de Septiembre','Feria de comida vegetariana. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',5,-17.7833000,-63.1821000),(40,'Encuentro de helados artesanales','2026-12-11','19:30','Centro de Convenciones','Encuentro de helados artesanales. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80','Gratuita','2026-12-09 13:05:50',5,-17.7896000,-63.1869000),(41,'Rueda de negocios emprendedores','2027-02-06','19:30','Centro Cultural La Casona','Rueda de negocios emprendedores. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1514523457785-8b1e7f6a1a9b?auto=format&fit=crop&w=1200&q=80','Gratuita','2026-12-09 13:05:50',6,-17.7891000,-63.1817000),(42,'Charla de marcas y emprendimiento','2027-04-03','16:00','Fexpocruz','Charla de marcas y emprendimiento. Una experiencia cultural y recreativa para Santa Cruz de la Sierra. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',6,-17.7682000,-63.1820000),(43,'Feria de productos cruceños','2027-02-04','19:00','Casa de la Cultura Raúl Otero Reiche','Feria de productos cruceños. Una experiencia cultural y recreativa para Santa Cruz de la Sierra. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1200&q=80','Bs. 20','2026-12-09 13:05:50',6,-17.7838000,-63.1821000),(44,'Networking creativo','2026-11-27','19:00','Jardín Botánico Municipal','Networking creativo. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',6,-17.7648000,-63.0707000),(45,'Seminario de economía digital','2026-10-02','18:00','Manzana 1 Espacio de Arte','Seminario de economía digital. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80','Aporte voluntario','2026-12-09 13:05:50',6,-17.7875000,-63.1845000),(46,'Encuentro de emprendedoras','2027-01-23','16:00','Cambódromo','Encuentro de emprendedoras. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1200&q=80','Entrada libre','2026-12-09 13:05:50',6,-17.7558000,-63.1650000),(47,'Expo innovación de negocios','2026-10-23','19:00','UAGRM, campus central','Expo innovación de negocios. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1200&q=80','Bs. 30','2026-12-09 13:05:50',6,-17.7830000,-63.1970000),(48,'Taller de finanzas emprendedoras','2026-10-25','18:00','Biblioteca Municipal','Taller de finanzas emprendedoras. Una experiencia cultural y recreativa para Santa Cruz de la Sierra. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=1200&q=80','Gratuita','2026-12-09 13:05:50',6,-17.7836000,-63.1814000),(49,'Taller de escritura creativa','2026-10-16','16:00','Mercado Nuevo Los Pozos','Taller de escritura creativa. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80','Bs. 20','2026-12-09 13:05:50',7,-17.7900000,-63.1780000),(50,'Club de lectura abierto','2027-01-28','20:00','Museo de Historia Regional','Club de lectura abierto. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80','Gratuita','2026-12-09 13:05:50',7,-17.7830000,-63.1808000),(51,'Curso de fotografía','2026-11-06','17:00','Cine Center Santa Cruz','Curso de fotografía. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80','Bs. 30','2026-12-09 13:05:50',7,-17.7830000,-63.1800000),(52,'Taller de cultura guaraní','2026-10-04','16:00','Parque Urbano Central','Taller de cultura guaraní. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',7,-17.7896000,-63.1869000),(53,'Clase de dibujo para principiantes','2026-10-17','19:30','Parque Los Mangales','Clase de dibujo para principiantes. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80','Bs. 30','2026-12-09 13:05:50',7,-17.7590000,-63.1920000),(54,'Seminario de historia boliviana','2027-01-17','19:30','Plaza 24 de Septiembre','Seminario de historia boliviana. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80','Bs. 20','2026-12-09 13:05:50',7,-17.7833000,-63.1821000),(55,'Taller de reciclaje y compostaje','2027-01-16','10:00','Centro de Convenciones','Taller de reciclaje y compostaje. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80','Gratuita','2026-12-09 13:05:50',7,-17.7896000,-63.1869000),(56,'Jornada de orientación vocacional','2026-12-24','18:00','Centro Cultural La Casona','Jornada de orientación vocacional. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',7,-17.7891000,-63.1817000),(57,'Encuentro de videojuegos','2026-12-13','11:00','Fexpocruz','Encuentro de videojuegos. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1200&q=80','Bs. 30','2026-12-09 13:05:50',8,-17.7682000,-63.1820000),(58,'Taller de programación','2026-11-20','15:00','Casa de la Cultura Raúl Otero Reiche','Taller de programación. Una experiencia cultural y recreativa para Santa Cruz de la Sierra. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=80','Entrada libre','2026-12-09 13:05:50',8,-17.7838000,-63.1821000),(59,'Charla de IA responsable','2026-12-19','19:30','Jardín Botánico Municipal','Charla de IA responsable. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1200&q=80','Bs. 30','2026-12-09 13:05:50',8,-17.7648000,-63.0707000),(60,'Feria de robótica educativa','2027-04-04','20:00','Manzana 1 Espacio de Arte','Feria de robótica educativa. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80','Gratuita','2026-12-09 13:05:50',8,-17.7875000,-63.1845000),(61,'Hackathon cívico estudiantil','2026-10-11','10:00','Cambódromo','Hackathon cívico estudiantil. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1514523457785-8b1e7f6a1a9b?auto=format&fit=crop&w=1200&q=80','Entrada libre','2026-12-09 13:05:50',8,-17.7558000,-63.1650000),(62,'Meetup de diseño UX/UI','2027-03-13','10:00','UAGRM, campus central','Meetup de diseño UX/UI. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80','Entrada libre','2026-12-09 13:05:50',8,-17.7830000,-63.1970000),(63,'Expo tecnología e innovación','2027-01-07','15:00','Biblioteca Municipal','Expo tecnología e innovación. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1200&q=80','Gratuita','2026-12-09 13:05:50',8,-17.7836000,-63.1814000),(64,'Taller de seguridad digital','2027-01-14','16:00','Mercado Nuevo Los Pozos','Taller de seguridad digital. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80','Aporte voluntario','2026-12-09 13:05:50',8,-17.7900000,-63.1780000),(65,'Festival de juegos tradicionales','2026-11-13','19:00','Museo de Historia Regional','Festival de juegos tradicionales. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80','Entrada libre','2026-12-09 13:05:50',9,-17.7830000,-63.1808000),(66,'Tarde de ciencia divertida','2027-02-25','18:00','Cine Center Santa Cruz','Tarde de ciencia divertida. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1200&q=80','Bs. 30','2026-12-09 13:05:50',9,-17.7830000,-63.1800000),(67,'Cuentacuentos para pequeños lectores','2026-10-03','11:00','Parque Urbano Central','Cuentacuentos para pequeños lectores. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1200&q=80','Aporte voluntario','2026-12-09 13:05:50',9,-17.7896000,-63.1869000),(68,'Feria de juguetes y creatividad','2026-12-31','17:00','Parque Los Mangales','Feria de juguetes y creatividad. Una experiencia cultural y recreativa para Santa Cruz de la Sierra. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',9,-17.7590000,-63.1920000),(69,'Picnic familiar','2027-04-01','19:00','Plaza 24 de Septiembre','Picnic familiar. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80','Aporte voluntario','2026-12-09 13:05:50',9,-17.7833000,-63.1821000),(70,'Taller de origami infantil','2027-04-10','20:00','Centro de Convenciones','Taller de origami infantil. Una experiencia cultural y recreativa para Santa Cruz de la Sierra. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80','Bs. 30','2026-12-09 13:05:50',9,-17.7896000,-63.1869000),(71,'Teatro infantil','2027-02-20','16:00','Centro Cultural La Casona','Teatro infantil. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80','Gratuita','2026-12-09 13:05:50',9,-17.7891000,-63.1817000),(72,'Búsqueda del tesoro cultural','2026-11-08','19:30','Fexpocruz','Búsqueda del tesoro cultural. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=1200&q=80','Gratuita','2026-12-09 13:05:50',9,-17.7682000,-63.1820000),(73,'Festival de luces de temporada','2027-03-07','19:30','Casa de la Cultura Raúl Otero Reiche','Festival de luces de temporada. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80','Entrada libre','2026-12-09 13:05:50',10,-17.7838000,-63.1821000),(74,'Celebración comunitaria de fin de año','2027-03-18','19:30','Jardín Botánico Municipal','Celebración comunitaria de fin de año. Una experiencia cultural y recreativa para Santa Cruz de la Sierra. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80','Entrada libre','2026-12-09 13:05:50',10,-17.7648000,-63.0707000),(75,'Desfile de comparsas','2026-11-22','18:00','Manzana 1 Espacio de Arte','Desfile de comparsas. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80','Bs. 20','2026-12-09 13:05:50',10,-17.7875000,-63.1845000),(76,'Feria navideña de artesanías','2027-01-29','15:00','Cambódromo','Feria navideña de artesanías. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',10,-17.7558000,-63.1650000),(77,'Noche de tradición y folklore','2026-11-14','11:00','UAGRM, campus central','Noche de tradición y folklore. Una experiencia cultural y recreativa para Santa Cruz de la Sierra. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',10,-17.7830000,-63.1970000),(78,'Fiesta de verano en la plaza','2027-03-19','11:00','Biblioteca Municipal','Fiesta de verano en la plaza. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=80','Aporte voluntario','2026-12-09 13:05:50',10,-17.7836000,-63.1814000),(79,'Encuentro de villancicos','2027-03-28','19:30','Mercado Nuevo Los Pozos','Encuentro de villancicos. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',10,-17.7900000,-63.1780000),(80,'Carnavalito cultural de barrio','2027-02-18','18:00','Museo de Historia Regional','Carnavalito cultural de barrio. Una experiencia cultural y recreativa para Santa Cruz de la Sierra. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80','Aporte voluntario','2026-12-09 13:05:50',10,-17.7830000,-63.1808000),(81,'Limpieza de espacios verdes','2027-03-25','15:00','Cine Center Santa Cruz','Limpieza de espacios verdes. Una experiencia cultural y recreativa para Santa Cruz de la Sierra. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1514523457785-8b1e7f6a1a9b?auto=format&fit=crop&w=1200&q=80','Bs. 30','2026-12-09 13:05:50',11,-17.7830000,-63.1800000),(82,'Feria de adopción de mascotas','2026-10-31','17:00','Parque Urbano Central','Feria de adopción de mascotas. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80','Bs. 20','2026-12-09 13:05:50',11,-17.7896000,-63.1869000),(83,'Huerto urbano comunitario','2026-11-15','10:00','Parque Los Mangales','Huerto urbano comunitario. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',11,-17.7590000,-63.1920000),(84,'Campaña solidaria de donación','2026-12-10','11:00','Plaza 24 de Septiembre','Campaña solidaria de donación. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80','Entrada libre','2026-12-09 13:05:50',11,-17.7833000,-63.1821000),(85,'Taller de bienestar y autocuidado','2027-02-28','19:00','Centro de Convenciones','Taller de bienestar y autocuidado. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80','Entrada libre','2026-12-09 13:05:50',11,-17.7896000,-63.1869000),(86,'Encuentro vecinal de ideas','2027-04-08','11:00','Centro Cultural La Casona','Encuentro vecinal de ideas. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1200&q=80','Aporte voluntario','2026-12-09 13:05:50',11,-17.7891000,-63.1817000),(87,'Mercadito de intercambio sostenible','2027-01-03','16:00','Fexpocruz','Mercadito de intercambio sostenible. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1200&q=80','Aporte voluntario','2026-12-09 13:05:50',11,-17.7682000,-63.1820000),(88,'Jornada de reforestación urbana','2027-04-15','15:00','Casa de la Cultura Raúl Otero Reiche','Jornada de reforestación urbana. Actividad participativa con artistas, vecinos y visitantes. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=1200&q=80','Aporte voluntario','2026-12-09 13:05:50',11,-17.7838000,-63.1821000),(89,'Noche de juegos de mesa','2027-01-10','19:30','Jardín Botánico Municipal','Noche de juegos de mesa. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80','Bs. 20','2026-12-09 13:05:50',12,-17.7648000,-63.0707000),(90,'Encuentro de talentos locales','2027-02-21','10:00','Manzana 1 Espacio de Arte','Encuentro de talentos locales. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',12,-17.7875000,-63.1845000),(91,'Feria de hobbies y coleccionismo','2027-03-27','15:00','Cambódromo','Feria de hobbies y coleccionismo. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80','Aporte voluntario','2026-12-09 13:05:50',12,-17.7558000,-63.1650000),(92,'Proyección al aire libre','2027-01-01','16:00','UAGRM, campus central','Proyección al aire libre. Una experiencia cultural y recreativa para Santa Cruz de la Sierra. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=1200&q=80','Entrada libre','2026-12-09 13:05:50',12,-17.7830000,-63.1970000),(93,'Taller audiovisual','2027-01-31','20:00','Biblioteca Municipal','Taller audiovisual. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80','Entrada libre','2026-12-09 13:05:50',12,-17.7836000,-63.1814000),(94,'Concurso de fotografía urbana','2027-03-04','18:00','Mercado Nuevo Los Pozos','Concurso de fotografía urbana. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',12,-17.7900000,-63.1780000),(95,'Encuentro de cultura pop','2026-10-24','20:00','Museo de Historia Regional','Encuentro de cultura pop. Una experiencia cultural y recreativa para Santa Cruz de la Sierra. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80','Gratuita','2026-12-09 13:05:50',12,-17.7830000,-63.1808000),(96,'Festival de creatividad ciudadana','2027-02-11','15:00','Cine Center Santa Cruz','Festival de creatividad ciudadana. Espacio para aprender, compartir y descubrir propuestas locales. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=1200&q=80','Bs. 20','2026-12-09 13:05:50',12,-17.7830000,-63.1800000),(97,'Festival de creatividad ciudadana','2027-02-19','15:00','Parque Urbano Central','Festival de creatividad ciudadana. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1200&q=80','Bs. 50','2026-12-09 13:05:50',1,-17.7896000,-63.1869000),(98,'Muestra de cultura local','2026-12-20','20:00','Parque Los Mangales','Muestra de cultura local. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=80','Bs. 20','2026-12-09 13:05:50',2,-17.7590000,-63.1920000),(99,'Encuentro de comunidad','2026-11-07','19:30','Plaza 24 de Septiembre','Encuentro de comunidad. Una propuesta para disfrutar y conectar con la comunidad cruceña. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1200&q=80','Entrada libre','2026-12-09 13:05:50',3,-17.7833000,-63.1821000),(100,'Feria de experiencias','2026-12-25','18:00','Centro de Convenciones','Feria de experiencias. Una experiencia cultural y recreativa para Santa Cruz de la Sierra. Evento de demostración para Que Plan.','https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80','Entrada libre','2026-12-09 13:05:50',4,-17.7896000,-63.1869000);
/*!40000 ALTER TABLE `eventos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `likes`
--

DROP TABLE IF EXISTS `likes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `likes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `usuario_id` int NOT NULL,
  `evento_id` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `usuario_id` (`usuario_id`,`evento_id`),
  KEY `evento_id` (`evento_id`),
  CONSTRAINT `likes_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `likes_ibfk_2` FOREIGN KEY (`evento_id`) REFERENCES `eventos` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=36 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `likes`
--

LOCK TABLES `likes` WRITE;
/*!40000 ALTER TABLE `likes` DISABLE KEYS */;
INSERT INTO `likes` VALUES (35,1,84,'2026-12-09 20:52:39');
/*!40000 ALTER TABLE `likes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `propuestas_eventos`
--

DROP TABLE IF EXISTS `propuestas_eventos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `propuestas_eventos` (
  `id_propuesta` int NOT NULL AUTO_INCREMENT,
  `titulo` varchar(255) NOT NULL,
  `categoria` varchar(100) NOT NULL,
  `descripcion` text NOT NULL,
  `fecha` date NOT NULL,
  `hora` varchar(50) NOT NULL,
  `lugar` varchar(255) NOT NULL,
  `imagen_url` varchar(500) DEFAULT NULL,
  `entrada` varchar(100) DEFAULT 'Gratuita',
  `etiquetas_generales` json DEFAULT NULL,
  `etiqueta_categoria` varchar(100) DEFAULT NULL,
  `estado` enum('pendiente','aprobado','rechazado') DEFAULT 'pendiente',
  `enviado_en` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `revisado_en` timestamp NULL DEFAULT NULL,
  `revisado_por` int DEFAULT NULL,
  `motivo_rechazo` text,
  `latitud` decimal(10,7) DEFAULT NULL,
  `longitud` decimal(10,7) DEFAULT NULL,
  PRIMARY KEY (`id_propuesta`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `propuestas_eventos`
--

LOCK TABLES `propuestas_eventos` WRITE;
/*!40000 ALTER TABLE `propuestas_eventos` DISABLE KEYS */;
INSERT INTO `propuestas_eventos` VALUES (4,'Entrevista de trabajo','Gastronomía','asasasasasas','2026-12-16','22:17','Mapa ','https://www.c-and-a.com/image/upload/q_auto:good,ar_4:3,c_fill,g_auto:face,w_342/s/editorial/fotografie/fotografieren-kategorie-text-media-header.jpg','12','[\"Creatividad\", \"Aire libre\", \"En vivo\"]','Comida urbana','aprobado','2026-12-03 02:17:41','2026-12-03 02:18:02',1,NULL,NULL,NULL),(5,'Desfile club beagle ','Cultural','Este sábado tendremos un desfile navideño del club beagle ','2026-12-05','15:51','Cambodromo ',NULL,'Gratis','[\"En vivo\", \"Perro\", \"Desfile\"]',NULL,'aprobado','2026-12-03 19:51:51','2026-12-03 19:58:35',1,NULL,NULL,NULL),(6,'Tributo a IXEL','Otros','Ejemplo','2027-04-01','18:54','condominio villadoria','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQAdpOplqKy1r3Nag0de3SE3dGSq8NYZFfL6ILX6jrFSA&s=10','Gratis ','[\"Actividad física\", \"Aire libre\", \"En vivo\"]','Videos','aprobado','2026-12-03 20:55:46','2026-12-03 20:56:28',1,NULL,NULL,NULL),(7,'evento unifranz','Música','eventos de la unifranz ','2026-12-04','12:33','instituto unifranz Santa cruz',NULL,'Gratis','[\"En vivo\"]','Baile latino','rechazado','2026-12-04 13:34:13','2026-12-04 13:39:42',1,NULL,NULL,NULL),(8,'Evento try #1','Otros','try','2026-12-16','20:45','none','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRws9Z_xwQIZLpqATOftgDXEuvCdavb4sHm-0-rNbVonkcUxH0Er84rE3o&s=10','Gratis','[]',NULL,'rechazado','2026-12-06 22:45:58','2026-12-07 00:24:22',1,NULL,NULL,NULL),(9,'Feria De 1er Semestre ','Tecnología','El jueves se organizará la feria de tecnología más grande de la Unifranz ?','2026-12-10','10:00','Unifranz ',NULL,'Gratis','[\"Tecnología\"]',NULL,'aprobado','2026-12-07 12:56:07','2026-12-07 13:17:47',1,NULL,NULL,NULL),(10,'Festival De Música ','Música','Evento de música al aire libre','2026-12-13','20:30','Estadio Real Santa Cruz','https://media.istockphoto.com/id/1480294765/es/foto/tres-j%C3%B3venes-amigos-en-concierto-de-m%C3%BAsica.jpg?s=612x612&w=0&k=20&c=t2bWjF2B1Lp9g9s6kRaWaEyUeWumBkaoBSIWC4jMR9E=','Bs. 100','[\"En vivo\", \"Música\", \"Aire libre\"]','Baile latino','aprobado','2026-12-07 13:34:53','2026-12-07 15:23:52',1,NULL,NULL,NULL),(11,'Que Plan Evento','Cultural','Esto es incredible','2026-12-17','10:57','Unifranz','uploads/propuestas/f5750bbe6e0ddf8d73810a99337d535a.png','Gratis','[\"Aprendizaje\"]','Naturaleza','rechazado','2026-12-08 13:59:36','2026-12-08 14:00:29',1,NULL,-17.7296986,-63.1502984);
/*!40000 ALTER TABLE `propuestas_eventos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reportes_comentarios`
--

DROP TABLE IF EXISTS `reportes_comentarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reportes_comentarios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `comentario_id` int NOT NULL,
  `usuario_id` int NOT NULL,
  `motivo` varchar(100) NOT NULL,
  `descripcion` text,
  `estado` enum('pendiente','revisado','descartado') NOT NULL DEFAULT 'pendiente',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `comentario_id` (`comentario_id`,`usuario_id`),
  KEY `usuario_id` (`usuario_id`),
  CONSTRAINT `reportes_comentarios_ibfk_1` FOREIGN KEY (`comentario_id`) REFERENCES `comentarios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `reportes_comentarios_ibfk_2` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=42 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reportes_comentarios`
--

LOCK TABLES `reportes_comentarios` WRITE;
/*!40000 ALTER TABLE `reportes_comentarios` DISABLE KEYS */;
/*!40000 ALTER TABLE `reportes_comentarios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nickname` varchar(20) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `avatar_id` int NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `failed_login_attempts` int NOT NULL DEFAULT '0',
  `locked_until` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nickname` (`nickname`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (1,'Lux107Test','$2y$10$UBOpZaXDUsQLTjRS..FZD.OXLY75elUkdvdS1d4O3aAFE1tHgrcse',6,'2026-12-05 20:10:40',0,NULL),(2,'Pepper_stg','$2y$10$ja1itqLhwqsIdROEWOMHJu5.h1vhh2OC35QDmyvjuhR8TNGH51UVy',5,'2026-12-05 20:46:50',0,NULL),(3,'lucasphone','$2y$10$Zw7Azg2mFthSFrmNJ7lFx.YcHUPZ.g/9gNve2UjNt2j1hbabSyKoO',4,'2026-12-07 00:51:37',0,NULL),(4,'leonardo037','$2y$10$9kViLmtjmHrQeadIM2ZyAuv4JByoR6IP7MF92nKMuT8wE8x93qSa6',4,'2026-12-07 12:40:06',0,NULL),(5,'camilagalvis','$2y$10$9T1u2WIgzBORzlyjiKuX8O4M.ufCvWCVI7OwO3xDV9KDtMj/iI8xi',10,'2026-12-07 13:31:47',5,'2026-12-07 14:04:53');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `vista_eventos`
--

DROP TABLE IF EXISTS `vista_eventos`;
/*!50001 DROP VIEW IF EXISTS `vista_eventos`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vista_eventos` AS SELECT 
 1 AS `id`,
 1 AS `titulo`,
 1 AS `fecha`,
 1 AS `hora`,
 1 AS `lugar`,
 1 AS `descripcion`,
 1 AS `imagen_url`,
 1 AS `entrada`,
 1 AS `creado_en`,
 1 AS `id_categoria`,
 1 AS `latitud`,
 1 AS `longitud`*/;
SET character_set_client = @saved_cs_client;

--
-- Final view structure for view `vista_eventos`
--

/*!50001 DROP VIEW IF EXISTS `vista_eventos`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`scz_user`@`%` SQL SECURITY DEFINER */
/*!50001 VIEW `vista_eventos` AS select `eventos`.`id` AS `id`,`eventos`.`titulo` AS `titulo`,`eventos`.`fecha` AS `fecha`,`eventos`.`hora` AS `hora`,`eventos`.`lugar` AS `lugar`,`eventos`.`descripcion` AS `descripcion`,`eventos`.`imagen_url` AS `imagen_url`,`eventos`.`entrada` AS `entrada`,`eventos`.`creado_en` AS `creado_en`,`eventos`.`id_categoria` AS `id_categoria`,`eventos`.`latitud` AS `latitud`,`eventos`.`longitud` AS `longitud` from `eventos` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-14 17:01:56
