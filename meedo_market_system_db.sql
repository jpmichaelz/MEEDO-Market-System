-- phpMyAdmin SQL Dump
-- version 5.2.2
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Mar 26, 2026 at 09:07 AM
-- Server version: 8.4.3
-- PHP Version: 8.5.0

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `meedo_market_system_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `activity_logs`
--

CREATE TABLE `activity_logs` (
  `id` bigint UNSIGNED NOT NULL,
  `user_id` bigint UNSIGNED DEFAULT NULL,
  `action` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subject_type` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `subject_id` bigint UNSIGNED DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `user_agent` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `activity_logs`
--

INSERT INTO `activity_logs` (`id`, `user_id`, `action`, `subject_type`, `subject_id`, `description`, `user_agent`, `created_at`, `updated_at`) VALUES
(1, NULL, 'update', 'App\\Models\\User', 24, 'Updated User: maricarbahala (changed: remember_token)', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36', '2026-03-25 18:54:31', '2026-03-25 18:54:31'),
(2, NULL, 'update', 'App\\Models\\User', 24, 'Updated User: maricarbahala (changed: remember_token)', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36', '2026-03-25 19:02:04', '2026-03-25 19:02:04'),
(3, NULL, 'login', NULL, NULL, 'Market Supervisor logged in: maricarbahala', 'Symfony', '2026-03-25 19:03:37', '2026-03-25 19:03:37'),
(4, 24, 'login', NULL, NULL, 'Test login for Market Supervisor: maricarbahala', 'Symfony', '2026-03-25 19:04:03', '2026-03-25 19:04:03'),
(5, 24, 'update', 'App\\Models\\User', 24, 'Updated User: maricarbahala (changed: remember_token)', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36', '2026-03-25 19:04:41', '2026-03-25 19:04:41'),
(6, 24, 'login', NULL, NULL, 'User maricarbahala logged in', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36', '2026-03-25 19:04:46', '2026-03-25 19:04:46'),
(7, 24, 'update', 'App\\Models\\User', 24, 'Updated User: maricarbahala (changed: remember_token)', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36', '2026-03-25 19:05:54', '2026-03-25 19:05:54'),
(8, 24, 'login', NULL, NULL, 'User maricarbahala logged in', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36', '2026-03-25 19:06:00', '2026-03-25 19:06:00'),
(9, 24, 'update', 'App\\Models\\User', 24, 'Updated User: maricarbahala (changed: remember_token)', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36', '2026-03-25 19:21:41', '2026-03-25 19:21:41'),
(10, 53, 'login', NULL, NULL, 'User head_supervisor logged in', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36', '2026-03-25 19:21:48', '2026-03-25 19:21:48'),
(11, 24, 'login', NULL, NULL, 'User maricarbahala logged in', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36', '2026-03-25 19:33:29', '2026-03-25 19:33:29'),
(12, 51, 'login', NULL, NULL, 'User danreb logged in', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36', '2026-03-25 19:33:44', '2026-03-25 19:33:44'),
(13, 24, 'create', 'App\\Models\\StallRental', 11, 'Created new StallRental: #11', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36', '2026-03-25 20:58:31', '2026-03-25 20:58:31'),
(14, 24, 'create', 'App\\Models\\StallRental', 12, 'Created new StallRental: #12', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36', '2026-03-25 21:00:04', '2026-03-25 21:00:04'),
(15, 24, 'create', 'App\\Models\\StallRental', 13, 'Created new StallRental: #13', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36', '2026-03-25 21:05:39', '2026-03-25 21:05:39'),
(16, 24, 'create', 'App\\Models\\StallRental', 14, 'Created new StallRental: #14', 'Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Mobile Safari/537.36', '2026-03-25 21:07:57', '2026-03-25 21:07:57'),
(17, 24, 'create', 'App\\Models\\StallRental', 15, 'Created new StallRental: #15', 'Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Mobile Safari/537.36', '2026-03-25 21:11:29', '2026-03-25 21:11:29'),
(18, 24, 'create', 'App\\Models\\StallRental', 16, 'Created new StallRental: #16', 'Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Mobile Safari/537.36', '2026-03-25 21:14:04', '2026-03-25 21:14:04'),
(19, 24, 'create', 'App\\Models\\StallRental', 17, 'Created new StallRental: #17', 'Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Mobile Safari/537.36', '2026-03-25 21:19:21', '2026-03-25 21:19:21'),
(20, 24, 'update', 'App\\Models\\User', 24, 'Updated User: maricarbahala (changed: remember_token)', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36', '2026-03-25 21:42:21', '2026-03-25 21:42:21'),
(21, 51, 'login', NULL, NULL, 'User danreb logged in', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36', '2026-03-25 21:42:31', '2026-03-25 21:42:31'),
(22, 56, 'login', NULL, NULL, 'User jmacut23 logged in', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36', '2026-03-26 00:19:35', '2026-03-26 00:19:35');

-- --------------------------------------------------------

--
-- Table structure for table `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint UNSIGNED NOT NULL,
  `uuid` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint UNSIGNED NOT NULL,
  `queue` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` tinyint UNSIGNED NOT NULL,
  `reserved_at` int UNSIGNED DEFAULT NULL,
  `available_at` int UNSIGNED NOT NULL,
  `created_at` int UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_jobs` int NOT NULL,
  `pending_jobs` int NOT NULL,
  `failed_jobs` int NOT NULL,
  `failed_job_ids` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `options` mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `cancelled_at` int DEFAULT NULL,
  `created_at` int NOT NULL,
  `finished_at` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `letter_of_intent`
--

CREATE TABLE `letter_of_intent` (
  `loi_id` bigint UNSIGNED NOT NULL,
  `vendor_id` bigint UNSIGNED NOT NULL,
  `file_path` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_size` int NOT NULL,
  `reviewed_by` bigint UNSIGNED DEFAULT NULL,
  `review_date` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `letter_of_intent`
--

INSERT INTO `letter_of_intent` (`loi_id`, `vendor_id`, `file_path`, `file_name`, `file_size`, `reviewed_by`, `review_date`, `created_at`, `updated_at`) VALUES
(6, 13, 'letter-of-intent/642749058_1245606641048416_5758254876650583116_n.jpg', '642749058_1245606641048416_5758254876650583116_n.jpg', 262025, 10, '2026-03-16 19:35:34', '2026-03-07 02:36:33', '2026-03-25 07:52:25'),
(9, 15, 'letter-of-intent/642749058_1245606641048416_5758254876650583116_n.jpg', '642749058_1245606641048416_5758254876650583116_n.jpg', 262025, 10, '2026-03-17 01:35:11', '2026-03-12 05:59:17', '2026-03-25 07:55:57'),
(10, 16, 'letter-of-intent/642749058_1245606641048416_5758254876650583116_n.jpg', '642749058_1245606641048416_5758254876650583116_n.jpg', 262025, 10, '2026-03-16 02:31:17', '2026-03-13 22:41:51', '2026-03-25 07:55:57');

-- --------------------------------------------------------

--
-- Table structure for table `migrations`
--

CREATE TABLE `migrations` (
  `id` int UNSIGNED NOT NULL,
  `migration` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '2024_03_07_000003_complete_username_migration', 1),
(2, '2024_03_07_000004_make_vendor_email_nullable', 2),
(3, '2024_03_07_000005_update_vendor_emails_and_make_required', 3),
(4, '2024_03_07_000006_add_name_columns_to_vendors', 4),
(6, '2024_03_07_000005_create_sections_table', 5),
(7, '2024_03_07_000006_create_stalls_table', 6),
(8, '2024_03_07_000008_create_rental_payments_table', 7),
(10, '0001_01_01_000000_create_users_table', 1),
(11, '0001_01_01_000001_create_cache_table', 1),
(12, '0001_01_01_000002_create_jobs_table', 1),
(13, '2024_03_07_000007_create_stall_rentals_table', 1),
(14, '2024_03_07_000009_create_water_billing_table', 8),
(15, '2025_08_26_100418_add_two_factor_columns_to_users_table', 1),
(16, '2026_02_12_141729_create_vendors_table', 1),
(17, '2026_02_12_144405_modify_users_table', 1),
(18, '2026_02_12_145631_rename_id_to_user_id_in_users_table', 1),
(19, '2026_02_20_092021_add_user_fields_to_users_table', 1),
(20, '2026_02_20_180000_add_supervisor_id_to_vendors_table', 1),
(21, '2026_02_21_133519_add_approval_status_column_in_vendor', 1),
(22, '2026_03_01_140238_create_letter_of_intent_table', 1),
(23, '2026_03_01_140238_create_staff_table', 1),
(24, '2026_03_02_024917_alter_staff_position_default', 9),
(25, '2026_03_02_110000_add_revenue_clerk_collector_to_users_role', 9),
(26, '2026_03_03_094636_add_supervisor_to_vendors_table', 1),
(27, '2026_03_06_134500_add_rejection_reason_to_vendors_table', 1),
(28, '2026_03_06_163554_add_personal_info_to_vendors_table', 1),
(29, '2026_03_06_163617_add_personal_info_to_staff_table', 1),
(30, '2026_03_06_163653_migrate_personal_info_from_users_to_vendor_staff', 1),
(31, '2026_03_06_163721_remove_personal_info_from_users_table', 1),
(34, '2026_03_09_160910_create_notifications_table', 10),
(35, '2026_03_12_000001_create_rental_applications_table', 11),
(36, '2026_03_13_035524_remove_duplicate_status_field_from_rental_applications', 12),
(37, '2026_03_22_150345_create_activity_logs_table', 13);

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `notifiable_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `notifiable_id` bigint UNSIGNED NOT NULL,
  `data` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `read_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `type`, `notifiable_type`, `notifiable_id`, `data`, `read_at`, `created_at`, `updated_at`) VALUES
('0de0a247-d469-4cde-ad60-f612c7e9df12', 'App\\Notifications\\SystemAlertNotification', 'App\\Models\\User', 51, '{\"type\":\"application_approved\",\"title\":\"Application Approved!\",\"message\":\"Your rental application for stall GYM-10 has been approved!\",\"icon\":\"check-circle\",\"priority\":\"high\",\"url\":\"\\/vendor\\/rental-applications\"}', NULL, '2026-03-25 21:18:24', '2026-03-25 21:18:24'),
('5525c160-0a1a-4678-ab4d-893d89419037', 'App\\Notifications\\SystemAlertNotification', 'App\\Models\\User', 49, '{\"type\":\"application_approved\",\"title\":\"Application Approved!\",\"message\":\"Your rental application for stall T-01 has been approved!\",\"icon\":\"check-circle\",\"priority\":\"high\",\"url\":\"\\/vendor\\/rental-applications\"}', NULL, '2026-03-25 21:16:51', '2026-03-25 21:16:51'),
('ca4a25bf-c736-45f1-812a-76cdb0693f5b', 'App\\Notifications\\SystemAlertNotification', 'App\\Models\\User', 49, '{\"type\":\"application_approved\",\"title\":\"Application Approved!\",\"message\":\"Your rental application for stall T-01 has been approved!\",\"icon\":\"check-circle\",\"priority\":\"high\",\"url\":\"\\/vendor\\/rental-applications\"}', NULL, '2026-03-25 21:16:43', '2026-03-25 21:16:43');

-- --------------------------------------------------------

--
-- Table structure for table `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `password_reset_tokens`
--

INSERT INTO `password_reset_tokens` (`email`, `token`, `created_at`) VALUES
('delacerajanpaul08@gmail.com', '$2y$12$9aW01tV1PuJxmQMzBazYDuLyW6z4MSCIROEP9Faqkk0UBLqgQ//Ma', '2026-02-22 04:12:47');

-- --------------------------------------------------------

--
-- Table structure for table `rental_applications`
--

CREATE TABLE `rental_applications` (
  `application_id` bigint UNSIGNED NOT NULL,
  `vendor_id` bigint UNSIGNED NOT NULL,
  `stall_id` bigint UNSIGNED NOT NULL,
  `application_status` enum('draft','under_review','approved','pending') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `submitted_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `reviewed_at` timestamp NULL DEFAULT NULL,
  `reviewed_by` bigint UNSIGNED DEFAULT NULL,
  `rejection_reason` text COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `rental_applications`
--

INSERT INTO `rental_applications` (`application_id`, `vendor_id`, `stall_id`, `application_status`, `submitted_at`, `reviewed_at`, `reviewed_by`, `rejection_reason`, `notes`, `created_at`, `updated_at`) VALUES
(10, 15, 464, 'approved', '2026-03-12 21:17:19', '2026-03-21 23:25:16', 24, NULL, '{\"name\":\"Danreb Salvacion\",\"address\":\"barangay maniso, balingasag, misamis, orinetal\",\"birthdate\":\"2004-11-12\",\"sex\":\"male\",\"residence\":\"Misamis Oriental\",\"civilStatus\":\"single\",\"occupation\":\"student\",\"annualGrossIncome\":10000,\"contact_number\":\"09392516664\",\"submitted_by\":\"danreb\",\"submitted_at\":\"2026-03-13 05:17:19\"}', '2026-03-12 21:17:19', '2026-03-21 23:25:16'),
(12, 15, 462, 'pending', '2026-03-23 02:01:36', NULL, NULL, NULL, '{\"name\":\"Danreb Salvacion\",\"address\":\"barangay maniso, balingasag, misamis, orinetal\",\"birthdate\":\"2004-11-12\",\"sex\":\"male\",\"residence\":\"Misamis Oriental\",\"civilStatus\":\"single\",\"occupation\":\"student\",\"annualGrossIncome\":10000,\"contact_number\":\"09392516664\",\"submitted_by\":\"danreb\",\"submitted_at\":\"2026-03-23 10:01:36\"}', '2026-03-23 02:01:36', '2026-03-23 02:01:36'),
(13, 15, 459, 'approved', '2026-03-23 06:07:21', '2026-03-23 06:08:16', 24, NULL, '{\"name\":\"Danreb Salvacion\",\"address\":\"barangay maniso, balingasag, misamis, orinetal\",\"birthdate\":\"2004-11-12\",\"sex\":\"male\",\"residence\":\"Misamis Oriental\",\"civilStatus\":\"single\",\"occupation\":\"student\",\"annualGrossIncome\":10000,\"contact_number\":\"09392516664\",\"submitted_by\":\"danreb\",\"submitted_at\":\"2026-03-23 14:07:21\"}', '2026-03-23 06:07:21', '2026-03-23 06:08:16'),
(14, 15, 461, 'pending', '2026-03-24 04:31:59', NULL, NULL, NULL, '{\"name\":\"Danreb Salvacion\",\"address\":\"barangay maniso, balingasag, misamis, orinetal\",\"birthdate\":\"2004-11-12\",\"sex\":\"male\",\"residence\":\"Misamis Oriental\",\"civilStatus\":\"single\",\"occupation\":\"student\",\"annualGrossIncome\":10000,\"contact_number\":\"09392516664\",\"submitted_by\":\"danreb\",\"submitted_at\":\"2026-03-24 12:31:59\"}', '2026-03-24 04:31:59', '2026-03-24 04:31:59'),
(15, 15, 453, 'pending', '2026-03-24 05:20:45', NULL, NULL, NULL, '{\"name\":\"Danreb Salvacion\",\"address\":\"barangay maniso, balingasag, misamis, orinetal\",\"birthdate\":\"2004-11-12\",\"sex\":\"male\",\"residence\":\"Misamis Oriental\",\"civilStatus\":\"single\",\"occupation\":\"student\",\"annualGrossIncome\":10000,\"contact_number\":\"09392516664\",\"submitted_by\":\"danreb\",\"submitted_at\":\"2026-03-24 13:20:45\"}', '2026-03-24 05:20:45', '2026-03-24 05:20:45'),
(16, 15, 458, 'approved', '2026-03-25 06:33:47', '2026-03-25 21:19:21', 24, NULL, '{\"name\":\"Danreb Salvacion\",\"address\":\"barangay maniso, balingasag, misamis, orinetal\",\"birthdate\":\"2004-11-12\",\"sex\":\"male\",\"residence\":\"Misamis Oriental\",\"civilStatus\":\"single\",\"occupation\":\"student\",\"annualGrossIncome\":10000,\"contact_number\":\"09392516664\",\"submitted_by\":\"danreb\",\"submitted_at\":\"2026-03-25 14:33:47\"}', '2026-03-25 06:33:47', '2026-03-25 21:19:21');

-- --------------------------------------------------------

--
-- Table structure for table `rental_payments`
--

CREATE TABLE `rental_payments` (
  `payment_id` bigint UNSIGNED NOT NULL,
  `rental_id` bigint UNSIGNED NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `payment_date` date DEFAULT NULL,
  `payment_method` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `recorded_by` bigint UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `rental_payments`
--

INSERT INTO `rental_payments` (`payment_id`, `rental_id`, `amount`, `payment_date`, `payment_method`, `recorded_by`, `created_at`, `updated_at`, `notes`) VALUES
(4, 7, 2000.00, '2026-03-21', 'cash', NULL, NULL, NULL, NULL),
(10, 8, 1240.00, '2026-03-21', 'cash', NULL, NULL, NULL, NULL),
(12, 9, 1200.00, '2026-03-20', 'cash', 1, '2026-03-23 07:46:21', '2026-03-23 07:46:21', NULL),
(13, 7, 760.00, '2026-03-25', 'credit', 1, NULL, NULL, 'Credit for next month rental'),
(14, 7, 760.00, '2026-03-25', 'credit', 1, NULL, NULL, 'Credit for next month rental');

-- --------------------------------------------------------

--
-- Table structure for table `sections`
--

CREATE TABLE `sections` (
  `section_id` bigint UNSIGNED NOT NULL,
  `section_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sections`
--

INSERT INTO `sections` (`section_id`, `section_name`, `description`, `created_at`, `updated_at`) VALUES
(1, 'Meat Section', 'Fresh meat and poultry products', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(2, 'Fish Section', 'Fresh and processed seafood', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(3, 'Dried Fish Section', 'Dried and salted fish products', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(4, 'Grocery Section', 'Grocery items and household products', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(5, 'Vegetable Section', 'Fresh vegetables and produce', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(6, 'Fruit Section', 'Fresh fruits and seasonal produce', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(7, 'Gymnasium', 'Public Gymnasium Stalls', '2026-03-11 07:35:22', '2026-03-11 07:35:22'),
(9, 'Gym Section', 'Placeholder section for gym stalls', '2026-03-11 11:43:11', '2026-03-11 11:43:11'),
(10, 'Public Gymnasium', 'Public gymnasium rental stalls', '2026-03-12 05:24:18', '2026-03-12 05:24:18');

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_activity` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `staff`
--

CREATE TABLE `staff` (
  `staff_id` bigint UNSIGNED NOT NULL,
  `user_id` bigint UNSIGNED NOT NULL,
  `first_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `last_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `contact_number` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `position` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'market_supervisor',
  `employment_status` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `staff`
--

INSERT INTO `staff` (`staff_id`, `user_id`, `first_name`, `last_name`, `contact_number`, `email`, `position`, `employment_status`, `created_at`, `updated_at`) VALUES
(1, 37, 'Roberto', 'Santos', '09000000037', 'roberto.santos@meedo.gov', 'Market Supervisor', 'active', '2026-03-01 18:53:02', '2026-03-13 08:03:42'),
(4, 42, 'Linda', 'Garcia', '09000000042', 'linda.garcia@meedo.gov', 'Market Supervisor', 'active', '2026-03-06 01:50:27', '2026-03-13 08:03:42'),
(5, 52, 'Juan', 'Dela Cruz', '09123456789', 'juan.delacruz@meedo.gov', 'Market Head Administrator', 'active', '2026-03-13 00:09:19', '2026-03-13 00:09:19'),
(6, 53, 'Maria', 'Santos', '09987654321', 'maria.santos@meedo.gov', 'Head of Market Operations', 'active', '2026-03-13 00:09:19', '2026-03-13 00:09:19'),
(7, 54, 'Juan', 'Dela Cruz', '09123456789', 'juan.delacruz@meedo.gov', 'Market Head Administrator', 'active', '2026-03-13 00:10:58', '2026-03-13 00:10:58'),
(8, 55, 'Maria', 'Santos', '09987654321', 'maria.santos@meedo.gov', 'Head of Market Operations', 'active', '2026-03-13 00:10:58', '2026-03-13 00:10:58'),
(9, 11, 'Carlos', 'Reyes', '09000000011', 'carlos.reyes@meedo.gov', 'Market Supervisor', 'active', '2026-03-13 07:48:25', '2026-03-13 08:03:42'),
(10, 24, 'Maricar', 'Bahala', '09392518886', 'maricarbahala@gmail.com', 'Market Supervisor', 'active', '2026-03-13 07:48:25', '2026-03-13 08:03:42'),
(11, 56, 'John Michael', 'Acut', '093735235553', 'johnmichaelacut@gmail.com', 'Revenue Clerk Collector', 'active', '2026-03-13 08:36:59', '2026-03-13 08:36:59');

-- --------------------------------------------------------

--
-- Table structure for table `stalls`
--

CREATE TABLE `stalls` (
  `stall_id` bigint UNSIGNED NOT NULL,
  `section_id` bigint UNSIGNED NOT NULL,
  `stall_number` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `rental_rate` decimal(12,2) NOT NULL DEFAULT '0.00',
  `status` enum('available','occupied','maintenance','reserved') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'available',
  `water_meter_id` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `establishment` enum('public_market','public_gymnasium','lambago_cafe','bus_terminal') COLLATE utf8mb4_unicode_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `stalls`
--

INSERT INTO `stalls` (`stall_id`, `section_id`, `stall_number`, `rental_rate`, `status`, `water_meter_id`, `created_at`, `updated_at`, `establishment`) VALUES
(450, 9, 'GYM-15', 1500.00, 'available', NULL, '2026-03-11 11:43:11', '2026-03-12 06:01:11', 'public_gymnasium'),
(453, 10, 'GYM-1', 1200.00, 'reserved', NULL, '2026-03-12 05:24:18', '2026-03-24 05:20:45', 'public_gymnasium'),
(454, 10, 'GYM-2', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 05:32:00', 'public_gymnasium'),
(455, 10, 'GYM-3', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 20:25:11', 'public_gymnasium'),
(456, 10, 'GYM-4', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 20:31:44', 'public_gymnasium'),
(457, 10, 'GYM-5', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 20:37:46', 'public_gymnasium'),
(458, 10, 'GYM-6', 1200.00, 'occupied', NULL, '2026-03-12 05:24:18', '2026-03-25 21:19:21', 'public_gymnasium'),
(459, 10, 'GYM-7', 1200.00, 'reserved', NULL, '2026-03-12 05:24:18', '2026-03-23 06:07:21', 'public_gymnasium'),
(460, 10, 'GYM-8', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 21:02:54', 'public_gymnasium'),
(461, 10, 'GYM-9', 1200.00, 'reserved', NULL, '2026-03-12 05:24:18', '2026-03-24 04:31:59', 'public_gymnasium'),
(462, 10, 'GYM-10', 1200.00, 'reserved', NULL, '2026-03-12 05:24:18', '2026-03-23 02:01:36', 'public_gymnasium'),
(463, 10, 'GYM-11', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 05:24:18', 'public_gymnasium'),
(464, 10, 'GYM-12', 1200.00, 'occupied', NULL, '2026-03-12 05:24:18', '2026-03-12 21:17:19', 'public_gymnasium'),
(465, 10, 'GYM-13', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 05:24:18', 'public_gymnasium'),
(466, 10, 'GYM-14', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 05:24:18', 'public_gymnasium'),
(467, 10, 'GYM-16', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 05:24:18', 'public_gymnasium'),
(468, 10, 'GYM-17', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 05:24:18', 'public_gymnasium'),
(469, 10, 'GYM-18', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 05:24:18', 'public_gymnasium'),
(470, 10, 'GYM-19', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 05:24:18', 'public_gymnasium'),
(471, 10, 'GYM-20', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 05:24:18', 'public_gymnasium'),
(472, 10, 'GYM-21', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 05:24:18', 'public_gymnasium'),
(473, 10, 'GYM-22', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 05:24:18', 'public_gymnasium'),
(474, 10, 'GYM-23', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 05:24:18', 'public_gymnasium'),
(475, 10, 'GYM-24', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 05:24:18', 'public_gymnasium'),
(476, 10, 'GYM-25', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 05:24:18', 'public_gymnasium'),
(477, 10, 'GYM-26', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 05:24:18', 'public_gymnasium'),
(478, 10, 'GYM-27', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 05:24:18', 'public_gymnasium'),
(479, 10, 'GYM-28', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 05:24:18', 'public_gymnasium'),
(480, 10, 'GYM-29', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 05:24:18', 'public_gymnasium'),
(481, 10, 'GYM-30', 1200.00, 'available', NULL, '2026-03-12 05:24:18', '2026-03-12 05:24:18', 'public_gymnasium');

-- --------------------------------------------------------

--
-- Table structure for table `stall_rentals`
--

CREATE TABLE `stall_rentals` (
  `rental_id` bigint UNSIGNED NOT NULL,
  `vendor_id` bigint UNSIGNED NOT NULL,
  `stall_id` bigint UNSIGNED NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `rental_status` enum('active','expired','terminated','pending') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `monthly_rent` decimal(12,2) NOT NULL DEFAULT '0.00',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `total_amount` decimal(12,2) NOT NULL,
  `payment_status` enum('unpaid','partial','paid') COLLATE utf8mb4_unicode_ci DEFAULT 'unpaid'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `stall_rentals`
--

INSERT INTO `stall_rentals` (`rental_id`, `vendor_id`, `stall_id`, `start_date`, `end_date`, `rental_status`, `monthly_rent`, `notes`, `created_at`, `updated_at`, `total_amount`, `payment_status`) VALUES
(7, 17, 459, '2026-03-01', '2026-04-01', 'active', 1200.00, NULL, NULL, NULL, 1240.00, 'paid'),
(8, 18, 460, '2026-03-01', '2026-04-01', 'active', 1200.00, NULL, NULL, NULL, 1240.00, 'partial'),
(9, 15, 464, '2026-03-17', '2026-04-17', 'active', 1200.00, NULL, '2026-03-22 06:07:51', '2026-03-22 06:07:51', 1200.00, 'paid'),
(11, 15, 458, '2026-03-26', '2026-04-26', 'active', 1200.00, NULL, '2026-03-25 20:58:31', '2026-03-25 20:58:31', 1200.00, 'unpaid'),
(12, 15, 458, '2026-03-26', '2026-04-26', 'active', 1200.00, NULL, '2026-03-25 21:00:04', '2026-03-25 21:00:04', 1200.00, 'unpaid'),
(13, 15, 458, '2026-03-26', '2026-04-26', 'active', 1200.00, NULL, '2026-03-25 21:05:39', '2026-03-25 21:05:39', 1200.00, 'unpaid'),
(14, 15, 458, '2026-03-26', '2026-04-26', 'active', 1200.00, NULL, '2026-03-25 21:07:57', '2026-03-25 21:07:57', 1200.00, 'unpaid'),
(15, 15, 458, '2026-03-26', '2026-04-26', 'active', 1200.00, NULL, '2026-03-25 21:11:29', '2026-03-25 21:11:29', 1200.00, 'unpaid'),
(16, 15, 458, '2026-03-26', '2026-04-26', 'active', 1200.00, NULL, '2026-03-25 21:14:04', '2026-03-25 21:14:04', 1200.00, 'unpaid'),
(17, 15, 458, '2026-03-26', '2026-04-26', 'active', 1200.00, NULL, '2026-03-25 21:19:21', '2026-03-25 21:19:21', 1200.00, 'unpaid');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` bigint UNSIGNED NOT NULL,
  `username` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('vendor','market_supervisor','head','accountant_officer','revenue_clerk_collector') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'vendor',
  `two_factor_secret` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `two_factor_recovery_codes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `two_factor_confirmed_at` timestamp NULL DEFAULT NULL,
  `remember_token` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`user_id`, `username`, `email_verified_at`, `password`, `role`, `two_factor_secret`, `two_factor_recovery_codes`, `two_factor_confirmed_at`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'delacerajanpaul08', NULL, '$2y$12$XJF9u.TZ7R3kV6VG/V/jWOSFmX6pkbXDB3xXqUUBEeumNc7mTq9X.', 'head', NULL, NULL, NULL, NULL, '2026-02-13 01:33:51', '2026-02-13 01:33:51'),
(11, 'carljohnedos', NULL, '$2y$12$5rf58Hxwtkmv5E02rKKzmOYHTyhZI8iyY8RkTjd7mr487/breH3e2', 'market_supervisor', NULL, NULL, NULL, NULL, '2026-02-27 07:48:58', '2026-02-27 07:48:58'),
(24, 'maricarbahala', NULL, '$2y$12$vfZzsswGOi9SstFZktPXguQ4W1TVdN4f.KNnYgfMsqJD3Pk28i0..', 'market_supervisor', NULL, NULL, NULL, 'ptgwBDxdYPnrP7gGrScnipG4VqljSvnD3FbJjfn39Pji7cNoH6CPAosr1PS2', '2026-02-27 20:41:40', '2026-02-27 20:41:40'),
(37, 'danrebsalvacion', NULL, '$2y$12$9hkBlZRtjeFoF0/CaYJhr.qzq9f/G6Dm6dWYIEl/ZfxnoPjMu54q2', 'market_supervisor', NULL, NULL, NULL, NULL, '2026-03-01 18:53:02', '2026-03-01 18:53:02'),
(42, 'mechaelaabecia', NULL, '$2y$12$c0UIiTug2v0i8xCHP1EV/.xaoQs7MJy0dDfsEWQpgl/28TXuk7jRC', 'market_supervisor', NULL, NULL, NULL, NULL, '2026-03-06 01:50:27', '2026-03-06 01:50:27'),
(49, 'blacks50', NULL, '$2y$12$e.EhSTyN7SSMun5S9V/m8.AhmshHDE7DDvoad0blSDY3zd2WUFk5C', 'vendor', NULL, NULL, NULL, NULL, '2026-03-06 22:15:52', '2026-03-06 22:15:52'),
(51, 'danreb', NULL, '$2y$12$6w1alRUdD71KP7q664TgJ.Wys0sImbbTMihl/UiZh2mOLvnUvry56', 'vendor', NULL, NULL, NULL, NULL, '2026-03-12 05:58:58', '2026-03-12 05:58:58'),
(52, 'head_admin', NULL, '$2y$12$gIOIQoz88S.qm129zmetse.ZK2tHZvrfggy45qQyh4daTEbUqqGbm', 'head', NULL, NULL, NULL, NULL, '2026-03-13 00:09:19', '2026-03-13 00:09:19'),
(53, 'head_supervisor', NULL, '$2y$12$T5wHhs4LJcmNBdHfKo/wo.cqBBM6ANwftCg59BhjX9OW28dBIDDX2', 'head', NULL, NULL, NULL, NULL, '2026-03-13 00:09:19', '2026-03-13 00:09:19'),
(54, 'head_admin', NULL, '$2y$12$eeewgQBhXNO.F77IXPZMXue7SOOd3xZM2UOlSSfpsJScnnrBp9z5W', 'head', NULL, NULL, NULL, NULL, '2026-03-13 00:10:58', '2026-03-13 00:10:58'),
(55, 'head_supervisor', NULL, '$2y$12$mJ4Wzr10FZ9kll4tAwa4W.FZJXi0RKEiUEirtqBQAetU1vQFjpMlq', 'head', NULL, NULL, NULL, NULL, '2026-03-13 00:10:58', '2026-03-13 00:10:58'),
(56, 'jmacut23', NULL, '$2y$12$olsFgmcSQ6Pu8POsEbsCN.id3AU3DjmaZtX9HMgC5A0QpDkMGeOta', 'revenue_clerk_collector', NULL, NULL, NULL, NULL, '2026-03-13 08:36:58', '2026-03-13 08:36:58'),
(57, 'rodeltams', NULL, '$2y$12$S.B2MFpIeODRDEJqC4XtmeTrINOrgwZx1dhj4PTXRHb6LUn7wPJt2', 'vendor', NULL, NULL, NULL, NULL, '2026-03-13 22:14:26', '2026-03-13 22:14:26'),
(58, 'jaymoorevirtudazo', NULL, '$2y$10$examplehashedpassword1234567890', 'vendor', NULL, NULL, NULL, NULL, '2026-03-21 04:12:11', NULL),
(59, 'carljhonedos', NULL, '$2y$10$dummyhashedpasswordxxxxxxxxxxxxxx', 'vendor', NULL, NULL, NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `vendors`
--

CREATE TABLE `vendors` (
  `vendor_id` bigint UNSIGNED NOT NULL,
  `user_id` bigint UNSIGNED NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `first_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `last_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `supervisor_id` bigint UNSIGNED DEFAULT NULL,
  `address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `birthdate` date DEFAULT NULL,
  `sex` enum('male','female') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `residence` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `civil_status` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `occupation` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `annual_gross_income` decimal(12,2) DEFAULT NULL,
  `contact_number` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `account_status` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `approval_status` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `rejection_reason` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `vendors`
--

INSERT INTO `vendors` (`vendor_id`, `user_id`, `email`, `first_name`, `last_name`, `supervisor_id`, `address`, `birthdate`, `sex`, `residence`, `civil_status`, `occupation`, `annual_gross_income`, `contact_number`, `account_status`, `approval_status`, `rejection_reason`, `created_at`, `updated_at`) VALUES
(13, 49, 'delacerajanpaul09@gmail.com', 'Jan Paul Michael', 'Dela Cera', NULL, 'barangay 6, Balingasag, Misamis Oriental', NULL, NULL, NULL, NULL, NULL, NULL, '09171234567', 'active', 'approved', NULL, '2026-03-06 22:15:52', '2026-03-16 19:35:33'),
(15, 51, 'danrebsalvacion@gmail.com', 'Danreb', 'Salvacion', NULL, 'barangay maniso, balingasag, misamis, orinetal', '2004-11-12', 'male', 'Misamis Oriental', 'single', 'student', 10000.00, '09392516664', 'active', 'approved', NULL, '2026-03-12 05:58:58', '2026-03-25 06:33:47'),
(16, 57, 'rodeltamayo@gmail.com', 'Rodel', 'Tamayo', NULL, 'Barangay Talusan, Balingasag', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'active', 'pending', NULL, '2026-03-13 22:14:26', '2026-03-16 02:31:17'),
(17, 58, 'jaymoore@gmail.com', 'Jaymoore', 'Virtudazo', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '09187654321', 'active', 'approved', NULL, NULL, NULL),
(18, 59, 'carl.jhon@gmail.com', 'Carl Jhon', 'Edos', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '09199876543', 'active', 'approved', NULL, NULL, NULL);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `activity_logs_user_id_foreign` (`user_id`);

--
-- Indexes for table `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_expiration_index` (`expiration`);

--
-- Indexes for table `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_locks_expiration_index` (`expiration`);

--
-- Indexes for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`);

--
-- Indexes for table `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Indexes for table `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `letter_of_intent`
--
ALTER TABLE `letter_of_intent`
  ADD PRIMARY KEY (`loi_id`),
  ADD KEY `letter_of_intent_vendor_id_foreign` (`vendor_id`),
  ADD KEY `vendor_id` (`vendor_id`),
  ADD KEY `reviewed_by` (`reviewed_by`);

--
-- Indexes for table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `notifications_notifiable_type_notifiable_id_index` (`notifiable_type`,`notifiable_id`);

--
-- Indexes for table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indexes for table `rental_applications`
--
ALTER TABLE `rental_applications`
  ADD PRIMARY KEY (`application_id`),
  ADD KEY `rental_applications_vendor_id_application_status_index` (`vendor_id`,`application_status`),
  ADD KEY `rental_applications_stall_id_application_status_index` (`stall_id`,`application_status`),
  ADD KEY `rental_applications_reviewed_by_index` (`reviewed_by`);

--
-- Indexes for table `rental_payments`
--
ALTER TABLE `rental_payments`
  ADD PRIMARY KEY (`payment_id`),
  ADD KEY `rental_payments_recorded_by_foreign` (`recorded_by`),
  ADD KEY `rental_payments_rental_id_payment_status_index` (`rental_id`),
  ADD KEY `rental_payments_payment_date_index` (`payment_date`);

--
-- Indexes for table `sections`
--
ALTER TABLE `sections`
  ADD PRIMARY KEY (`section_id`),
  ADD UNIQUE KEY `sections_section_name_unique` (`section_name`);

--
-- Indexes for table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Indexes for table `staff`
--
ALTER TABLE `staff`
  ADD PRIMARY KEY (`staff_id`),
  ADD KEY `staff_user_id_foreign` (`user_id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `staff_email_index` (`email`);

--
-- Indexes for table `stalls`
--
ALTER TABLE `stalls`
  ADD PRIMARY KEY (`stall_id`),
  ADD UNIQUE KEY `stalls_stall_number_unique` (`stall_number`),
  ADD KEY `stalls_status_index` (`status`),
  ADD KEY `stalls_section_id_index` (`section_id`);

--
-- Indexes for table `stall_rentals`
--
ALTER TABLE `stall_rentals`
  ADD PRIMARY KEY (`rental_id`),
  ADD KEY `stall_rentals_vendor_id_foreign` (`vendor_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`);

--
-- Indexes for table `vendors`
--
ALTER TABLE `vendors`
  ADD PRIMARY KEY (`vendor_id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `supervisor_id` (`supervisor_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `activity_logs`
--
ALTER TABLE `activity_logs`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- AUTO_INCREMENT for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `letter_of_intent`
--
ALTER TABLE `letter_of_intent`
  MODIFY `loi_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=38;

--
-- AUTO_INCREMENT for table `rental_applications`
--
ALTER TABLE `rental_applications`
  MODIFY `application_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `rental_payments`
--
ALTER TABLE `rental_payments`
  MODIFY `payment_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT for table `sections`
--
ALTER TABLE `sections`
  MODIFY `section_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `staff`
--
ALTER TABLE `staff`
  MODIFY `staff_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `stalls`
--
ALTER TABLE `stalls`
  MODIFY `stall_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=552;

--
-- AUTO_INCREMENT for table `stall_rentals`
--
ALTER TABLE `stall_rentals`
  MODIFY `rental_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `user_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=61;

--
-- AUTO_INCREMENT for table `vendors`
--
ALTER TABLE `vendors`
  MODIFY `vendor_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD CONSTRAINT `activity_logs_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE SET NULL;

--
-- Constraints for table `letter_of_intent`
--
ALTER TABLE `letter_of_intent`
  ADD CONSTRAINT `letter_of_intent_ibfk_1` FOREIGN KEY (`reviewed_by`) REFERENCES `staff` (`staff_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `letter_of_intent_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`vendor_id`) ON DELETE CASCADE;

--
-- Constraints for table `rental_applications`
--
ALTER TABLE `rental_applications`
  ADD CONSTRAINT `rental_applications_reviewed_by_foreign` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`user_id`),
  ADD CONSTRAINT `rental_applications_stall_id_foreign` FOREIGN KEY (`stall_id`) REFERENCES `stalls` (`stall_id`),
  ADD CONSTRAINT `rental_applications_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`vendor_id`) ON DELETE CASCADE;

--
-- Constraints for table `rental_payments`
--
ALTER TABLE `rental_payments`
  ADD CONSTRAINT `rental_payments_recorded_by_foreign` FOREIGN KEY (`recorded_by`) REFERENCES `users` (`user_id`),
  ADD CONSTRAINT `rental_payments_rental_id_foreign` FOREIGN KEY (`rental_id`) REFERENCES `stall_rentals` (`rental_id`) ON DELETE CASCADE;

--
-- Constraints for table `staff`
--
ALTER TABLE `staff`
  ADD CONSTRAINT `staff_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE;

--
-- Constraints for table `stalls`
--
ALTER TABLE `stalls`
  ADD CONSTRAINT `stalls_section_id_foreign` FOREIGN KEY (`section_id`) REFERENCES `sections` (`section_id`) ON DELETE CASCADE;

--
-- Constraints for table `stall_rentals`
--
ALTER TABLE `stall_rentals`
  ADD CONSTRAINT `stall_rentals_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`vendor_id`) ON DELETE CASCADE;

--
-- Constraints for table `vendors`
--
ALTER TABLE `vendors`
  ADD CONSTRAINT `vendors_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `vendors_supervisor_id_foreign` FOREIGN KEY (`supervisor_id`) REFERENCES `users` (`user_id`) ON DELETE SET NULL ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
