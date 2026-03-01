-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: jpi_campus
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `attendance`
--

DROP TABLE IF EXISTS `attendance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `attendance` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `date` date NOT NULL,
  `subject_id` int(11) DEFAULT NULL,
  `subject_name` varchar(150) DEFAULT NULL,
  `user_id` int(11) DEFAULT NULL,
  `department` varchar(100) DEFAULT NULL,
  `shift` varchar(50) DEFAULT NULL,
  `semester` varchar(20) DEFAULT NULL,
  `status` enum('present','absent') NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=63 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendance`
--

LOCK TABLES `attendance` WRITE;
/*!40000 ALTER TABLE `attendance` DISABLE KEYS */;
INSERT INTO `attendance` VALUES (43,'2026-03-01',NULL,'Mathematics',3,'Computer','1st Shift','1st','present'),(44,'2026-03-01',12,'Software Engineering',18,'Computer','2nd Shift','7th','present'),(45,'2026-03-01',12,'Software Engineering',19,'Computer','2nd Shift','7th','present'),(46,'2026-03-01',12,'Software Engineering',20,'Computer','2nd Shift','7th','present'),(47,'2026-03-01',12,'Software Engineering',21,'Computer','2nd Shift','7th','present'),(48,'2026-03-01',12,'Software Engineering',22,'Computer','2nd Shift','7th','present'),(49,'2026-03-01',12,'Software Engineering',23,'Computer','2nd Shift','7th','present'),(50,'2026-03-01',12,'Software Engineering',24,'Computer','2nd Shift','7th','present'),(51,'2026-03-01',12,'Software Engineering',25,'Computer','2nd Shift','7th','present'),(52,'2026-03-01',12,'Software Engineering',26,'Computer','2nd Shift','7th','present'),(53,'2026-03-01',12,'Software Engineering',27,'Computer','2nd Shift','7th','present'),(54,'2026-03-01',12,'Software Engineering',28,'Computer','2nd Shift','7th','present'),(55,'2026-03-01',12,'Software Engineering',29,'Computer','2nd Shift','7th','present'),(56,'2026-03-01',12,'Software Engineering',30,'Computer','2nd Shift','7th','present'),(57,'2026-03-01',12,'Software Engineering',31,'Computer','2nd Shift','7th','present'),(58,'2026-03-01',12,'Software Engineering',32,'Computer','2nd Shift','7th','present'),(59,'2026-03-01',12,'Software Engineering',33,'Computer','2nd Shift','7th','present'),(60,'2026-03-01',12,'Software Engineering',34,'Computer','2nd Shift','7th','present'),(61,'2026-03-01',12,'Software Engineering',35,'Computer','2nd Shift','7th','present'),(62,'2026-03-01',12,'Software Engineering',36,'Computer','2nd Shift','7th','present');
/*!40000 ALTER TABLE `attendance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `departments`
--

DROP TABLE IF EXISTS `departments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `departments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `departments`
--

LOCK TABLES `departments` WRITE;
/*!40000 ALTER TABLE `departments` DISABLE KEYS */;
INSERT INTO `departments` VALUES (5,'Administration'),(3,'Civil'),(1,'Computer'),(2,'Electrical'),(4,'Mechanical');
/*!40000 ALTER TABLE `departments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `exams`
--

DROP TABLE IF EXISTS `exams`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `exams` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `date` date NOT NULL,
  `semester` varchar(50) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `exams`
--

LOCK TABLES `exams` WRITE;
/*!40000 ALTER TABLE `exams` DISABLE KEYS */;
/*!40000 ALTER TABLE `exams` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `fees`
--

DROP TABLE IF EXISTS `fees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `fees` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `student_id` int(11) NOT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `paid_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `due_amount` decimal(10,2) NOT NULL,
  `date` date NOT NULL,
  PRIMARY KEY (`id`),
  KEY `student_id` (`student_id`),
  CONSTRAINT `fees_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `fees`
--

LOCK TABLES `fees` WRITE;
/*!40000 ALTER TABLE `fees` DISABLE KEYS */;
/*!40000 ALTER TABLE `fees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `marks`
--

DROP TABLE IF EXISTS `marks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `marks` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `student_id` int(11) NOT NULL,
  `exam_id` int(11) NOT NULL,
  `subject` varchar(255) NOT NULL,
  `marks` decimal(5,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `student_id` (`student_id`),
  KEY `exam_id` (`exam_id`),
  CONSTRAINT `marks_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE,
  CONSTRAINT `marks_ibfk_2` FOREIGN KEY (`exam_id`) REFERENCES `exams` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `marks`
--

LOCK TABLES `marks` WRITE;
/*!40000 ALTER TABLE `marks` DISABLE KEYS */;
/*!40000 ALTER TABLE `marks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notices`
--

DROP TABLE IF EXISTS `notices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `notices` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notices`
--

LOCK TABLES `notices` WRITE;
/*!40000 ALTER TABLE `notices` DISABLE KEYS */;
INSERT INTO `notices` VALUES (1,'romjan er moddhe exam jibon bedona','amader 1 tar beshi practical nicche na dine ei jala ki sir ra bojhe na je khalar ranna kora khabar diye roja thaka mushkil\n','2026-03-01 15:27:43');
/*!40000 ALTER TABLE `notices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `students`
--

DROP TABLE IF EXISTS `students`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `students` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `address` text DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `students_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `students`
--

LOCK TABLES `students` WRITE;
/*!40000 ALTER TABLE `students` DISABLE KEYS */;
INSERT INTO `students` VALUES (1,3,'01800000000','Jashore'),(2,18,NULL,NULL),(3,19,NULL,NULL),(4,20,NULL,NULL),(5,21,NULL,NULL),(6,22,NULL,NULL),(7,23,NULL,NULL),(8,24,NULL,NULL),(9,25,NULL,NULL),(10,26,NULL,NULL),(11,27,NULL,NULL),(12,28,NULL,NULL),(13,29,NULL,NULL),(14,30,NULL,NULL),(15,31,NULL,NULL),(16,32,NULL,NULL),(17,33,NULL,NULL),(18,34,NULL,NULL),(19,35,NULL,NULL),(20,36,NULL,NULL);
/*!40000 ALTER TABLE `students` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `subjects`
--

DROP TABLE IF EXISTS `subjects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `subjects` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `code` varchar(50) DEFAULT NULL,
  `department` varchar(100) NOT NULL,
  `semester` varchar(20) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_subject` (`name`,`department`,`semester`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `subjects`
--

LOCK TABLES `subjects` WRITE;
/*!40000 ALTER TABLE `subjects` DISABLE KEYS */;
INSERT INTO `subjects` VALUES (1,'Mathematics','MATH-1','Computer','1st','2026-03-01 15:17:50'),(2,'Physics','PHY-1','Computer','1st','2026-03-01 15:17:50'),(3,'Drawing','DRAW-1','Computer','1st','2026-03-01 15:17:50'),(4,'English','ENG-1','Computer','1st','2026-03-01 15:17:50'),(5,'Data Structures','CST-201','Computer','3rd','2026-03-01 15:17:50'),(6,'Database','CST-202','Computer','3rd','2026-03-01 15:17:50'),(7,'Programming','CST-203','Computer','3rd','2026-03-01 15:17:50'),(8,'Networking','CST-401','Computer','5th','2026-03-01 15:17:50'),(9,'Web Technology','CST-402','Computer','5th','2026-03-01 15:17:50'),(10,'Project Work','CST-601','Computer','7th','2026-03-01 15:17:50'),(11,'Computer Architecture','CST-602','Computer','7th','2026-03-01 15:17:50'),(12,'Software Engineering','CST-603','Computer','7th','2026-03-01 15:17:50');
/*!40000 ALTER TABLE `subjects` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `teachers`
--

DROP TABLE IF EXISTS `teachers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `teachers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `subject` varchar(255) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `teachers_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `teachers`
--

LOCK TABLES `teachers` WRITE;
/*!40000 ALTER TABLE `teachers` DISABLE KEYS */;
INSERT INTO `teachers` VALUES (1,2,'Web Development','01700000000'),(2,4,'Educational Administration',NULL),(3,5,'Computer Science and Technology',NULL),(4,6,'Python Programming',NULL),(5,7,'Computer Science',NULL),(6,8,'Networking',NULL),(7,9,'Web Design and Database Management system',NULL),(8,10,'Microcontroller ',NULL),(9,11,'survlillance system',NULL),(10,12,'Graphic design',NULL),(11,13,'IT',NULL),(12,14,'History',NULL),(13,15,'History',NULL),(14,16,'History',NULL),(15,17,'Clener',NULL);
/*!40000 ALTER TABLE `teachers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `roll` varchar(100) DEFAULT NULL,
  `department` varchar(100) DEFAULT NULL,
  `shift` varchar(50) DEFAULT NULL,
  `semester` varchar(50) DEFAULT NULL,
  `role` enum('admin','teacher','student') NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `phone` varchar(20) DEFAULT NULL,
  `address` text DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `roll` (`roll`)
) ENGINE=InnoDB AUTO_INCREMENT=38 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Admin User',NULL,NULL,NULL,NULL,'admin','$2b$10$PATDnSy53AtwUndd9PQQQ.0UAcL0gFrywOM4eSJRZRRfsqhIEsMma','2026-02-27 21:13:29',NULL,NULL),(2,'Teacher John',NULL,'Computer',NULL,NULL,'teacher','$2b$10$PATDnSy53AtwUndd9PQQQ.0UAcL0gFrywOM4eSJRZRRfsqhIEsMma','2026-02-27 21:13:29',NULL,NULL),(3,'Student Doe','101010','Computer','1st Shift','6th','student','$2b$10$PATDnSy53AtwUndd9PQQQ.0UAcL0gFrywOM4eSJRZRRfsqhIEsMma','2026-02-27 21:13:29',NULL,NULL),(4,'Babu Saha',NULL,'Administration',NULL,NULL,'admin','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(5,'Bithi Biswas',NULL,'Computer',NULL,NULL,'teacher','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(6,'Md. Mehedi Hasan',NULL,'Computer',NULL,NULL,'teacher','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(7,'Joydev Samudera',NULL,'Computer',NULL,NULL,'teacher','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(8,'Kamal saudagar',NULL,'Computer',NULL,NULL,'teacher','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(9,'Shamanando paul',NULL,'Computer',NULL,NULL,'teacher','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(10,' Shajib Kumar paul',NULL,'Computer',NULL,NULL,'teacher','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(11,'Mita Rani Nath',NULL,'Computer',NULL,NULL,'teacher','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(12,'Tamanna Halim shanta',NULL,'Computer',NULL,NULL,'teacher','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(13,'All-Amin',NULL,'Computer',NULL,NULL,'teacher','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(14,'Md.Hasibul Islam',NULL,'Computer',NULL,NULL,'teacher','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(15,' Joyshri sarkar',NULL,'Computer',NULL,NULL,'teacher','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(16,' Sonjoy Mondal',NULL,'Computer',NULL,NULL,'teacher','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(17,' Sharmin Akter',NULL,'Computer',NULL,NULL,'teacher','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(18,'SK Asaduzzaman','734466','Computer','2nd Shift','7th','student','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(19,'Hossain Habib Sayem','734474','Computer','2nd Shift','7th','student','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(20,'MD. Nafi Khan','734479','Computer','2nd Shift','7th','student','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(21,'MD Ashik Siddike','734489','Computer','2nd Shift','7th','student','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(22,'MD. Azhar Uddin','734499','Computer','2nd Shift','7th','student','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(23,'Mahamudur Rahman Rafi','734503','Computer','2nd Shift','7th','student','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(24,'MD Mirajul Islam','734509','Computer','2nd Shift','7th','student','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(25,'Jannatul Ferdosh Apon','734512','Computer','2nd Shift','7th','student','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(26,'MD. Mursalin','734513','Computer','2nd Shift','7th','student','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(27,'Mujjamil Hossain','734516','Computer','2nd Shift','7th','student','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(28,'Shakib Hossen','734526','Computer','2nd Shift','7th','student','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(29,'MD. Abdullah Saikot','734527','Computer','2nd Shift','7th','student','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(30,'MD Sohel Rana','734532','Computer','2nd Shift','7th','student','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(31,'Turna Paul a','734535','Computer','2nd Shift','7th','student','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(32,'MD Sajib Hossain','734549','Computer','2nd Shift','7th','student','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(33,'Hamidur Rahman','734551','Computer','2nd Shift','7th','student','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(34,'MD Rasel Rana Raju','734561','Computer','2nd Shift','7th','student','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(35,'Sujon Kumar','745202','Computer','2nd Shift','7th','student','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL),(36,'Shariare Rahaman (Shafi)','634589','Computer','2nd Shift','7th','student','$2b$10$h4yf.AT2Is9I7qiCwnz7suQvWzA0nS8QnlTQuJq2Dkv3CqC4BLL2a','2026-02-27 21:55:14',NULL,NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-03-01 21:51:22
