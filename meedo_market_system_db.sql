-- phpMyAdmin SQL Dump
-- version 5.2.2
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Mar 10, 2026 at 05:28 AM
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
(6, 13, 'letter-of-intent/4IyJcQScXCyMPPQEsohtEMBF2Y1pibJ8VSOgInaP.jpg', '642749058_1245606641048416_5758254876650583116_n.jpg', 262025, NULL, NULL, '2026-03-07 02:36:33', '2026-03-07 02:36:33'),
(8, 14, 'letter-of-intent/8mjfSYffBDUBwTXC4c2ofMTXaWiG38cjHWxB3BfU.jpg', '624398946_1281386070486468_6169309376490384838_n.jpg', 181835, NULL, NULL, '2026-03-09 08:37:33', '2026-03-09 08:37:33');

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
(33, '2026_03_09_160910_create_notifications_table', 10);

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
('0a6b99e2-4ebc-4b37-8283-19020246a5c8', 'App\\Notifications\\NewVendorAlert', 'App\\Models\\User', 42, '{\"title\":\"New Vendor Application\",\"message\":\"Bonjing Boang has submitted a rental application for a food stall.\",\"type\":\"new\"}', NULL, '2026-03-09 20:41:14', '2026-03-09 20:41:14'),
('2b0c047e-4e1a-4c0e-8527-b12e9bca1355', 'App\\Notifications\\NewVendorAlert', 'App\\Models\\User', 42, '{\"title\":\"New Vendor Application\",\"message\":\"  has submitted a rental application for a food stall.\",\"type\":\"new\"}', NULL, '2026-03-09 08:24:42', '2026-03-09 08:24:42'),
('376d95f9-23a7-4e76-85bf-43afdc97ab51', 'App\\Notifications\\VendorApprovedAlert', 'App\\Models\\User', 48, '{\"title\":\"Letter of Intent Approved!\",\"message\":\"Congratulations  ! Your letter of intent has been approved.\",\"type\":\"success\"}', NULL, '2026-03-09 20:56:31', '2026-03-09 20:56:31'),
('3cef601d-8e81-470b-8318-52c84c3b1239', 'App\\Notifications\\NewVendorAlert', 'App\\Models\\User', 37, '{\"title\":\"New Vendor Application\",\"message\":\"Bonjing Boang has submitted a rental application for a food stall.\",\"type\":\"new\"}', NULL, '2026-03-09 20:41:14', '2026-03-09 20:41:14'),
('48323355-5270-46d7-a4ab-ae40fa001c7f', 'App\\Notifications\\NewVendorAlert', 'App\\Models\\User', 37, '{\"title\":\"New Vendor Application\",\"message\":\"  has submitted a rental application for a food stall.\",\"type\":\"new\"}', NULL, '2026-03-09 08:24:42', '2026-03-09 08:24:42'),
('714ae3d0-0ec9-4cc9-a4ba-8fe8d97d310b', 'App\\Notifications\\NewVendorAlert', 'App\\Models\\User', 37, '{\"title\":\"New Vendor Application\",\"message\":\"  has submitted a rental application for a food stall.\",\"type\":\"new\"}', NULL, '2026-03-09 08:37:34', '2026-03-09 08:37:34'),
('87ccd967-c95f-4e5c-b314-36aa1ae421d6', 'App\\Notifications\\NewVendorAlert', 'App\\Models\\User', 11, '{\"title\":\"New Vendor Application\",\"message\":\"  has submitted a rental application for a food stall.\",\"type\":\"new\"}', NULL, '2026-03-09 08:37:34', '2026-03-09 08:37:34'),
('94807277-444e-46e9-9a6b-470c8d5c396b', 'App\\Notifications\\NewVendorAlert', 'App\\Models\\User', 11, '{\"title\":\"New Vendor Application\",\"message\":\"Bonjing Boang has submitted a rental application for a food stall.\",\"type\":\"new\"}', NULL, '2026-03-09 20:41:14', '2026-03-09 20:41:14'),
('ae89d513-ce6b-4b6d-bc03-d0877f9795fc', 'App\\Notifications\\NewVendorAlert', 'App\\Models\\User', 24, '{\"title\":\"New Vendor Application\",\"message\":\"  has submitted a rental application for a food stall.\",\"type\":\"new\"}', NULL, '2026-03-09 08:24:42', '2026-03-09 08:24:42'),
('c2af8788-a5b8-401b-abf6-098be29a5e04', 'App\\Notifications\\VendorApprovedAlert', 'App\\Models\\User', 50, '{\"title\":\"Letter of Intent Approved!\",\"message\":\"Congratulations  ! Your letter of intent has been approved.\",\"type\":\"success\"}', NULL, '2026-03-09 08:31:28', '2026-03-09 08:31:28'),
('d3993392-5095-46bd-983c-232ae5cf8bfa', 'App\\Notifications\\NewVendorAlert', 'App\\Models\\User', 11, '{\"title\":\"New Vendor Application\",\"message\":\"  has submitted a rental application for a food stall.\",\"type\":\"new\"}', NULL, '2026-03-09 08:24:42', '2026-03-09 08:24:42'),
('db7b0766-2121-4140-8d0b-49c59be4010f', 'App\\Notifications\\NewVendorAlert', 'App\\Models\\User', 24, '{\"title\":\"New Vendor Application\",\"message\":\"Bonjing Boang has submitted a rental application for a food stall.\",\"type\":\"new\"}', NULL, '2026-03-09 20:41:14', '2026-03-09 20:41:14'),
('e4675ed6-e800-4a8c-a05b-fccb843b4550', 'App\\Notifications\\VendorApprovedAlert', 'App\\Models\\User', 50, '{\"title\":\"Letter of Intent Approved!\",\"message\":\"Congratulations  ! Your letter of intent has been approved.\",\"type\":\"success\"}', NULL, '2026-03-09 08:37:52', '2026-03-09 08:37:52'),
('eba6e912-a2bd-43d4-98f4-cd23a8e23fd6', 'App\\Notifications\\NewVendorAlert', 'App\\Models\\User', 42, '{\"title\":\"New Vendor Application\",\"message\":\"  has submitted a rental application for a food stall.\",\"type\":\"new\"}', NULL, '2026-03-09 08:37:34', '2026-03-09 08:37:34'),
('f496e17f-2e1a-474a-bbbf-dda3b750f239', 'App\\Notifications\\NewVendorAlert', 'App\\Models\\User', 24, '{\"title\":\"New Vendor Application\",\"message\":\"  has submitted a rental application for a food stall.\",\"type\":\"new\"}', NULL, '2026-03-09 08:37:34', '2026-03-09 08:37:34');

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
-- Table structure for table `rental_payments`
--

CREATE TABLE `rental_payments` (
  `payment_id` bigint UNSIGNED NOT NULL,
  `rental_id` bigint UNSIGNED NOT NULL,
  `amount_due` decimal(12,2) NOT NULL,
  `amount_paid` decimal(12,2) NOT NULL DEFAULT '0.00',
  `due_date` date NOT NULL,
  `payment_date` date DEFAULT NULL,
  `payment_status` enum('pending','completed','overdue') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `payment_method` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `recorded_by` bigint UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
(6, 'Fruit Section', 'Fresh fruits and seasonal produce', '2026-03-07 07:15:36', '2026-03-07 07:15:36');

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
(1, 37, NULL, NULL, NULL, 'danrebsalvacion@srcb.edu.ph', 'Market Supervisor', 'active', '2026-03-01 18:53:02', '2026-03-01 18:53:02'),
(3, 39, NULL, NULL, NULL, 'emersoncagalawan@gmail.com', 'Revenue Clerk Collector', 'active', '2026-03-01 19:00:54', '2026-03-01 19:00:54'),
(4, 42, NULL, NULL, NULL, 'mechaelaabecia@gmail.com', 'Market Supervisor', 'active', '2026-03-06 01:50:27', '2026-03-06 01:50:27');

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
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `stalls`
--

INSERT INTO `stalls` (`stall_id`, `section_id`, `stall_number`, `rental_rate`, `status`, `water_meter_id`, `created_at`, `updated_at`) VALUES
(1, 3, 'DRY-001', 1800.00, 'occupied', 'WM-0001', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(2, 3, 'DRY-002', 1800.00, 'occupied', 'WM-0002', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(3, 3, 'DRY-003', 1800.00, 'occupied', 'WM-0003', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(4, 3, 'DRY-004', 1800.00, 'occupied', 'WM-0004', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(5, 3, 'DRY-005', 1800.00, 'occupied', 'WM-0005', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(6, 3, 'DRY-006', 1800.00, 'occupied', 'WM-0006', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(7, 3, 'DRY-007', 1800.00, 'occupied', 'WM-0007', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(8, 3, 'DRY-008', 1800.00, 'occupied', 'WM-0008', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(9, 3, 'DRY-009', 1800.00, 'occupied', 'WM-0009', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(10, 3, 'DRY-010', 1800.00, 'occupied', 'WM-0010', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(11, 3, 'DRY-011', 1800.00, 'occupied', 'WM-0011', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(12, 3, 'DRY-012', 1800.00, 'occupied', 'WM-0012', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(13, 3, 'DRY-013', 1800.00, 'occupied', 'WM-0013', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(14, 3, 'DRY-014', 1800.00, 'occupied', 'WM-0014', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(15, 3, 'DRY-015', 1800.00, 'occupied', 'WM-0015', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(16, 3, 'DRY-016', 1800.00, 'occupied', 'WM-0016', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(17, 3, 'DRY-017', 1800.00, 'occupied', 'WM-0017', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(18, 3, 'DRY-018', 1800.00, 'occupied', 'WM-0018', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(19, 3, 'DRY-019', 1800.00, 'occupied', 'WM-0019', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(20, 3, 'DRY-020', 1800.00, 'occupied', 'WM-0020', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(21, 3, 'DRY-021', 1800.00, 'occupied', 'WM-0021', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(22, 3, 'DRY-022', 1800.00, 'occupied', 'WM-0022', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(23, 3, 'DRY-023', 1800.00, 'occupied', 'WM-0023', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(24, 3, 'DRY-024', 1800.00, 'occupied', 'WM-0024', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(25, 3, 'DRY-025', 1800.00, 'occupied', 'WM-0025', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(26, 3, 'DRY-026', 1800.00, 'occupied', 'WM-0026', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(27, 3, 'DRY-027', 1800.00, 'occupied', 'WM-0027', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(28, 3, 'DRY-028', 1800.00, 'occupied', 'WM-0028', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(29, 3, 'DRY-029', 1800.00, 'occupied', 'WM-0029', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(30, 3, 'DRY-030', 1800.00, 'occupied', 'WM-0030', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(31, 3, 'DRY-031', 1800.00, 'occupied', 'WM-0031', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(32, 3, 'DRY-032', 1800.00, 'occupied', 'WM-0032', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(33, 3, 'DRY-033', 1800.00, 'occupied', 'WM-0033', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(34, 3, 'DRY-034', 1800.00, 'occupied', 'WM-0034', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(35, 3, 'DRY-035', 1800.00, 'occupied', 'WM-0035', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(36, 3, 'DRY-036', 1800.00, 'occupied', 'WM-0036', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(37, 3, 'DRY-037', 1800.00, 'occupied', 'WM-0037', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(38, 3, 'DRY-038', 1800.00, 'occupied', 'WM-0038', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(39, 3, 'DRY-039', 1800.00, 'occupied', 'WM-0039', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(40, 3, 'DRY-040', 1800.00, 'occupied', 'WM-0040', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(41, 3, 'DRY-041', 1800.00, 'available', 'WM-0041', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(42, 3, 'DRY-042', 1800.00, 'available', 'WM-0042', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(43, 3, 'DRY-043', 1800.00, 'available', 'WM-0043', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(44, 3, 'DRY-044', 1800.00, 'available', 'WM-0044', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(45, 3, 'DRY-045', 1800.00, 'available', 'WM-0045', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(46, 3, 'DRY-046', 1800.00, 'available', 'WM-0046', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(47, 3, 'DRY-047', 1800.00, 'available', 'WM-0047', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(48, 3, 'DRY-048', 1800.00, 'available', 'WM-0048', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(49, 3, 'DRY-049', 1800.00, 'available', 'WM-0049', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(50, 3, 'DRY-050', 1800.00, 'available', 'WM-0050', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(51, 3, 'DRY-051', 1800.00, 'available', 'WM-0051', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(52, 3, 'DRY-052', 1800.00, 'available', 'WM-0052', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(53, 3, 'DRY-053', 1800.00, 'available', 'WM-0053', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(54, 3, 'DRY-054', 1800.00, 'available', 'WM-0054', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(55, 3, 'DRY-055', 1800.00, 'available', 'WM-0055', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(56, 3, 'DRY-056', 1800.00, 'available', 'WM-0056', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(57, 3, 'DRY-057', 1800.00, 'available', 'WM-0057', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(58, 3, 'DRY-058', 1800.00, 'available', 'WM-0058', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(59, 3, 'DRY-059', 1800.00, 'available', 'WM-0059', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(60, 3, 'DRY-060', 1800.00, 'available', 'WM-0060', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(61, 2, 'FISH-001', 2000.00, 'occupied', 'WM-0061', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(62, 2, 'FISH-002', 2000.00, 'occupied', 'WM-0062', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(63, 2, 'FISH-003', 2000.00, 'occupied', 'WM-0063', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(64, 2, 'FISH-004', 2000.00, 'occupied', 'WM-0064', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(65, 2, 'FISH-005', 2000.00, 'occupied', 'WM-0065', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(66, 2, 'FISH-006', 2000.00, 'occupied', 'WM-0066', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(67, 2, 'FISH-007', 2000.00, 'occupied', 'WM-0067', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(68, 2, 'FISH-008', 2000.00, 'occupied', 'WM-0068', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(69, 2, 'FISH-009', 2000.00, 'occupied', 'WM-0069', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(70, 2, 'FISH-010', 2000.00, 'occupied', 'WM-0070', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(71, 2, 'FISH-011', 2000.00, 'occupied', 'WM-0071', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(72, 2, 'FISH-012', 2000.00, 'occupied', 'WM-0072', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(73, 2, 'FISH-013', 2000.00, 'occupied', 'WM-0073', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(74, 2, 'FISH-014', 2000.00, 'occupied', 'WM-0074', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(75, 2, 'FISH-015', 2000.00, 'occupied', 'WM-0075', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(76, 2, 'FISH-016', 2000.00, 'occupied', 'WM-0076', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(77, 2, 'FISH-017', 2000.00, 'occupied', 'WM-0077', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(78, 2, 'FISH-018', 2000.00, 'occupied', 'WM-0078', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(79, 2, 'FISH-019', 2000.00, 'occupied', 'WM-0079', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(80, 2, 'FISH-020', 2000.00, 'occupied', 'WM-0080', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(81, 2, 'FISH-021', 2000.00, 'occupied', 'WM-0081', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(82, 2, 'FISH-022', 2000.00, 'occupied', 'WM-0082', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(83, 2, 'FISH-023', 2000.00, 'occupied', 'WM-0083', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(84, 2, 'FISH-024', 2000.00, 'occupied', 'WM-0084', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(85, 2, 'FISH-025', 2000.00, 'occupied', 'WM-0085', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(86, 2, 'FISH-026', 2000.00, 'occupied', 'WM-0086', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(87, 2, 'FISH-027', 2000.00, 'occupied', 'WM-0087', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(88, 2, 'FISH-028', 2000.00, 'occupied', 'WM-0088', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(89, 2, 'FISH-029', 2000.00, 'occupied', 'WM-0089', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(90, 2, 'FISH-030', 2000.00, 'occupied', 'WM-0090', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(91, 2, 'FISH-031', 2000.00, 'occupied', 'WM-0091', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(92, 2, 'FISH-032', 2000.00, 'occupied', 'WM-0092', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(93, 2, 'FISH-033', 2000.00, 'occupied', 'WM-0093', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(94, 2, 'FISH-034', 2000.00, 'occupied', 'WM-0094', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(95, 2, 'FISH-035', 2000.00, 'occupied', 'WM-0095', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(96, 2, 'FISH-036', 2000.00, 'occupied', 'WM-0096', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(97, 2, 'FISH-037', 2000.00, 'occupied', 'WM-0097', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(98, 2, 'FISH-038', 2000.00, 'occupied', 'WM-0098', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(99, 2, 'FISH-039', 2000.00, 'occupied', 'WM-0099', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(100, 2, 'FISH-040', 2000.00, 'occupied', 'WM-0100', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(101, 2, 'FISH-041', 2000.00, 'available', 'WM-0101', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(102, 2, 'FISH-042', 2000.00, 'available', 'WM-0102', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(103, 2, 'FISH-043', 2000.00, 'available', 'WM-0103', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(104, 2, 'FISH-044', 2000.00, 'available', 'WM-0104', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(105, 2, 'FISH-045', 2000.00, 'available', 'WM-0105', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(106, 2, 'FISH-046', 2000.00, 'available', 'WM-0106', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(107, 2, 'FISH-047', 2000.00, 'available', 'WM-0107', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(108, 2, 'FISH-048', 2000.00, 'available', 'WM-0108', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(109, 2, 'FISH-049', 2000.00, 'available', 'WM-0109', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(110, 2, 'FISH-050', 2000.00, 'available', 'WM-0110', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(111, 2, 'FISH-051', 2000.00, 'available', 'WM-0111', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(112, 2, 'FISH-052', 2000.00, 'available', 'WM-0112', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(113, 2, 'FISH-053', 2000.00, 'available', 'WM-0113', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(114, 2, 'FISH-054', 2000.00, 'available', 'WM-0114', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(115, 2, 'FISH-055', 2000.00, 'available', 'WM-0115', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(116, 2, 'FISH-056', 2000.00, 'available', 'WM-0116', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(117, 2, 'FISH-057', 2000.00, 'available', 'WM-0117', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(118, 2, 'FISH-058', 2000.00, 'available', 'WM-0118', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(119, 2, 'FISH-059', 2000.00, 'available', 'WM-0119', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(120, 2, 'FISH-060', 2000.00, 'available', 'WM-0120', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(121, 6, 'FRUIT-001', 1600.00, 'occupied', 'WM-0121', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(122, 6, 'FRUIT-002', 1600.00, 'occupied', 'WM-0122', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(123, 6, 'FRUIT-003', 1600.00, 'occupied', 'WM-0123', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(124, 6, 'FRUIT-004', 1600.00, 'occupied', 'WM-0124', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(125, 6, 'FRUIT-005', 1600.00, 'occupied', 'WM-0125', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(126, 6, 'FRUIT-006', 1600.00, 'occupied', 'WM-0126', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(127, 6, 'FRUIT-007', 1600.00, 'occupied', 'WM-0127', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(128, 6, 'FRUIT-008', 1600.00, 'occupied', 'WM-0128', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(129, 6, 'FRUIT-009', 1600.00, 'occupied', 'WM-0129', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(130, 6, 'FRUIT-010', 1600.00, 'occupied', 'WM-0130', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(131, 6, 'FRUIT-011', 1600.00, 'occupied', 'WM-0131', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(132, 6, 'FRUIT-012', 1600.00, 'occupied', 'WM-0132', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(133, 6, 'FRUIT-013', 1600.00, 'occupied', 'WM-0133', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(134, 6, 'FRUIT-014', 1600.00, 'occupied', 'WM-0134', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(135, 6, 'FRUIT-015', 1600.00, 'occupied', 'WM-0135', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(136, 6, 'FRUIT-016', 1600.00, 'occupied', 'WM-0136', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(137, 6, 'FRUIT-017', 1600.00, 'occupied', 'WM-0137', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(138, 6, 'FRUIT-018', 1600.00, 'occupied', 'WM-0138', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(139, 6, 'FRUIT-019', 1600.00, 'occupied', 'WM-0139', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(140, 6, 'FRUIT-020', 1600.00, 'occupied', 'WM-0140', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(141, 6, 'FRUIT-021', 1600.00, 'occupied', 'WM-0141', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(142, 6, 'FRUIT-022', 1600.00, 'occupied', 'WM-0142', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(143, 6, 'FRUIT-023', 1600.00, 'occupied', 'WM-0143', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(144, 6, 'FRUIT-024', 1600.00, 'occupied', 'WM-0144', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(145, 6, 'FRUIT-025', 1600.00, 'occupied', 'WM-0145', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(146, 6, 'FRUIT-026', 1600.00, 'occupied', 'WM-0146', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(147, 6, 'FRUIT-027', 1600.00, 'occupied', 'WM-0147', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(148, 6, 'FRUIT-028', 1600.00, 'occupied', 'WM-0148', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(149, 6, 'FRUIT-029', 1600.00, 'occupied', 'WM-0149', '2026-03-07 07:15:36', '2026-03-07 07:15:36'),
(150, 6, 'FRUIT-030', 1600.00, 'occupied', 'WM-0150', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(151, 6, 'FRUIT-031', 1600.00, 'occupied', 'WM-0151', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(152, 6, 'FRUIT-032', 1600.00, 'occupied', 'WM-0152', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(153, 6, 'FRUIT-033', 1600.00, 'occupied', 'WM-0153', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(154, 6, 'FRUIT-034', 1600.00, 'occupied', 'WM-0154', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(155, 6, 'FRUIT-035', 1600.00, 'occupied', 'WM-0155', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(156, 6, 'FRUIT-036', 1600.00, 'occupied', 'WM-0156', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(157, 6, 'FRUIT-037', 1600.00, 'occupied', 'WM-0157', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(158, 6, 'FRUIT-038', 1600.00, 'occupied', 'WM-0158', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(159, 6, 'FRUIT-039', 1600.00, 'occupied', 'WM-0159', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(160, 6, 'FRUIT-040', 1600.00, 'occupied', 'WM-0160', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(161, 6, 'FRUIT-041', 1600.00, 'available', 'WM-0161', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(162, 6, 'FRUIT-042', 1600.00, 'available', 'WM-0162', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(163, 6, 'FRUIT-043', 1600.00, 'available', 'WM-0163', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(164, 6, 'FRUIT-044', 1600.00, 'available', 'WM-0164', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(165, 6, 'FRUIT-045', 1600.00, 'available', 'WM-0165', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(166, 6, 'FRUIT-046', 1600.00, 'available', 'WM-0166', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(167, 6, 'FRUIT-047', 1600.00, 'available', 'WM-0167', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(168, 6, 'FRUIT-048', 1600.00, 'available', 'WM-0168', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(169, 6, 'FRUIT-049', 1600.00, 'available', 'WM-0169', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(170, 6, 'FRUIT-050', 1600.00, 'available', 'WM-0170', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(171, 6, 'FRUIT-051', 1600.00, 'available', 'WM-0171', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(172, 6, 'FRUIT-052', 1600.00, 'available', 'WM-0172', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(173, 6, 'FRUIT-053', 1600.00, 'available', 'WM-0173', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(174, 6, 'FRUIT-054', 1600.00, 'available', 'WM-0174', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(175, 6, 'FRUIT-055', 1600.00, 'available', 'WM-0175', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(176, 6, 'FRUIT-056', 1600.00, 'available', 'WM-0176', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(177, 6, 'FRUIT-057', 1600.00, 'available', 'WM-0177', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(178, 6, 'FRUIT-058', 1600.00, 'available', 'WM-0178', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(179, 6, 'FRUIT-059', 1600.00, 'available', 'WM-0179', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(180, 6, 'FRUIT-060', 1600.00, 'available', 'WM-0180', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(181, 4, 'GROC-001', 3000.00, 'occupied', 'WM-0181', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(182, 4, 'GROC-002', 3000.00, 'occupied', 'WM-0182', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(183, 4, 'GROC-003', 3000.00, 'occupied', 'WM-0183', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(184, 4, 'GROC-004', 3000.00, 'occupied', 'WM-0184', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(185, 4, 'GROC-005', 3000.00, 'occupied', 'WM-0185', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(186, 4, 'GROC-006', 3000.00, 'occupied', 'WM-0186', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(187, 4, 'GROC-007', 3000.00, 'occupied', 'WM-0187', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(188, 4, 'GROC-008', 3000.00, 'occupied', 'WM-0188', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(189, 4, 'GROC-009', 3000.00, 'occupied', 'WM-0189', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(190, 4, 'GROC-010', 3000.00, 'occupied', 'WM-0190', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(191, 4, 'GROC-011', 3000.00, 'occupied', 'WM-0191', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(192, 4, 'GROC-012', 3000.00, 'occupied', 'WM-0192', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(193, 4, 'GROC-013', 3000.00, 'occupied', 'WM-0193', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(194, 4, 'GROC-014', 3000.00, 'occupied', 'WM-0194', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(195, 4, 'GROC-015', 3000.00, 'occupied', 'WM-0195', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(196, 4, 'GROC-016', 3000.00, 'occupied', 'WM-0196', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(197, 4, 'GROC-017', 3000.00, 'occupied', 'WM-0197', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(198, 4, 'GROC-018', 3000.00, 'occupied', 'WM-0198', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(199, 4, 'GROC-019', 3000.00, 'occupied', 'WM-0199', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(200, 4, 'GROC-020', 3000.00, 'occupied', 'WM-0200', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(201, 4, 'GROC-021', 3000.00, 'occupied', 'WM-0201', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(202, 4, 'GROC-022', 3000.00, 'occupied', 'WM-0202', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(203, 4, 'GROC-023', 3000.00, 'occupied', 'WM-0203', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(204, 4, 'GROC-024', 3000.00, 'occupied', 'WM-0204', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(205, 4, 'GROC-025', 3000.00, 'occupied', 'WM-0205', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(206, 4, 'GROC-026', 3000.00, 'occupied', 'WM-0206', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(207, 4, 'GROC-027', 3000.00, 'occupied', 'WM-0207', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(208, 4, 'GROC-028', 3000.00, 'occupied', 'WM-0208', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(209, 4, 'GROC-029', 3000.00, 'occupied', 'WM-0209', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(210, 4, 'GROC-030', 3000.00, 'occupied', 'WM-0210', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(211, 4, 'GROC-031', 3000.00, 'occupied', 'WM-0211', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(212, 4, 'GROC-032', 3000.00, 'occupied', 'WM-0212', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(213, 4, 'GROC-033', 3000.00, 'occupied', 'WM-0213', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(214, 4, 'GROC-034', 3000.00, 'occupied', 'WM-0214', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(215, 4, 'GROC-035', 3000.00, 'occupied', 'WM-0215', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(216, 4, 'GROC-036', 3000.00, 'occupied', 'WM-0216', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(217, 4, 'GROC-037', 3000.00, 'occupied', 'WM-0217', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(218, 4, 'GROC-038', 3000.00, 'occupied', 'WM-0218', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(219, 4, 'GROC-039', 3000.00, 'occupied', 'WM-0219', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(220, 4, 'GROC-040', 3000.00, 'occupied', 'WM-0220', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(221, 4, 'GROC-041', 3000.00, 'available', 'WM-0221', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(222, 4, 'GROC-042', 3000.00, 'available', 'WM-0222', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(223, 4, 'GROC-043', 3000.00, 'available', 'WM-0223', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(224, 4, 'GROC-044', 3000.00, 'available', 'WM-0224', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(225, 4, 'GROC-045', 3000.00, 'available', 'WM-0225', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(226, 4, 'GROC-046', 3000.00, 'available', 'WM-0226', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(227, 4, 'GROC-047', 3000.00, 'available', 'WM-0227', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(228, 4, 'GROC-048', 3000.00, 'available', 'WM-0228', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(229, 4, 'GROC-049', 3000.00, 'available', 'WM-0229', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(230, 4, 'GROC-050', 3000.00, 'available', 'WM-0230', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(231, 4, 'GROC-051', 3000.00, 'available', 'WM-0231', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(232, 4, 'GROC-052', 3000.00, 'available', 'WM-0232', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(233, 4, 'GROC-053', 3000.00, 'available', 'WM-0233', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(234, 4, 'GROC-054', 3000.00, 'available', 'WM-0234', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(235, 4, 'GROC-055', 3000.00, 'available', 'WM-0235', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(236, 4, 'GROC-056', 3000.00, 'available', 'WM-0236', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(237, 4, 'GROC-057', 3000.00, 'available', 'WM-0237', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(238, 4, 'GROC-058', 3000.00, 'available', 'WM-0238', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(239, 4, 'GROC-059', 3000.00, 'available', 'WM-0239', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(240, 4, 'GROC-060', 3000.00, 'available', 'WM-0240', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(241, 1, 'MEAT-001', 2500.00, 'occupied', 'WM-0241', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(242, 1, 'MEAT-002', 2500.00, 'occupied', 'WM-0242', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(243, 1, 'MEAT-003', 2500.00, 'occupied', 'WM-0243', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(244, 1, 'MEAT-004', 2500.00, 'occupied', 'WM-0244', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(245, 1, 'MEAT-005', 2500.00, 'occupied', 'WM-0245', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(246, 1, 'MEAT-006', 2500.00, 'occupied', 'WM-0246', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(247, 1, 'MEAT-007', 2500.00, 'occupied', 'WM-0247', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(248, 1, 'MEAT-008', 2500.00, 'occupied', 'WM-0248', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(249, 1, 'MEAT-009', 2500.00, 'occupied', 'WM-0249', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(250, 1, 'MEAT-010', 2500.00, 'occupied', 'WM-0250', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(251, 1, 'MEAT-011', 2500.00, 'occupied', 'WM-0251', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(252, 1, 'MEAT-012', 2500.00, 'occupied', 'WM-0252', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(253, 1, 'MEAT-013', 2500.00, 'occupied', 'WM-0253', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(254, 1, 'MEAT-014', 2500.00, 'occupied', 'WM-0254', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(255, 1, 'MEAT-015', 2500.00, 'occupied', 'WM-0255', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(256, 1, 'MEAT-016', 2500.00, 'occupied', 'WM-0256', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(257, 1, 'MEAT-017', 2500.00, 'occupied', 'WM-0257', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(258, 1, 'MEAT-018', 2500.00, 'occupied', 'WM-0258', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(259, 1, 'MEAT-019', 2500.00, 'occupied', 'WM-0259', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(260, 1, 'MEAT-020', 2500.00, 'occupied', 'WM-0260', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(261, 1, 'MEAT-021', 2500.00, 'occupied', 'WM-0261', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(262, 1, 'MEAT-022', 2500.00, 'occupied', 'WM-0262', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(263, 1, 'MEAT-023', 2500.00, 'occupied', 'WM-0263', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(264, 1, 'MEAT-024', 2500.00, 'occupied', 'WM-0264', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(265, 1, 'MEAT-025', 2500.00, 'occupied', 'WM-0265', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(266, 1, 'MEAT-026', 2500.00, 'occupied', 'WM-0266', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(267, 1, 'MEAT-027', 2500.00, 'occupied', 'WM-0267', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(268, 1, 'MEAT-028', 2500.00, 'occupied', 'WM-0268', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(269, 1, 'MEAT-029', 2500.00, 'occupied', 'WM-0269', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(270, 1, 'MEAT-030', 2500.00, 'occupied', 'WM-0270', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(271, 1, 'MEAT-031', 2500.00, 'occupied', 'WM-0271', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(272, 1, 'MEAT-032', 2500.00, 'occupied', 'WM-0272', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(273, 1, 'MEAT-033', 2500.00, 'occupied', 'WM-0273', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(274, 1, 'MEAT-034', 2500.00, 'occupied', 'WM-0274', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(275, 1, 'MEAT-035', 2500.00, 'occupied', 'WM-0275', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(276, 1, 'MEAT-036', 2500.00, 'occupied', 'WM-0276', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(277, 1, 'MEAT-037', 2500.00, 'occupied', 'WM-0277', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(278, 1, 'MEAT-038', 2500.00, 'occupied', 'WM-0278', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(279, 1, 'MEAT-039', 2500.00, 'occupied', 'WM-0279', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(280, 1, 'MEAT-040', 2500.00, 'occupied', 'WM-0280', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(281, 1, 'MEAT-041', 2500.00, 'available', 'WM-0281', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(282, 1, 'MEAT-042', 2500.00, 'available', 'WM-0282', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(283, 1, 'MEAT-043', 2500.00, 'available', 'WM-0283', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(284, 1, 'MEAT-044', 2500.00, 'available', 'WM-0284', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(285, 1, 'MEAT-045', 2500.00, 'available', 'WM-0285', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(286, 1, 'MEAT-046', 2500.00, 'available', 'WM-0286', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(287, 1, 'MEAT-047', 2500.00, 'available', 'WM-0287', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(288, 1, 'MEAT-048', 2500.00, 'available', 'WM-0288', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(289, 1, 'MEAT-049', 2500.00, 'available', 'WM-0289', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(290, 1, 'MEAT-050', 2500.00, 'available', 'WM-0290', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(291, 1, 'MEAT-051', 2500.00, 'available', 'WM-0291', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(292, 1, 'MEAT-052', 2500.00, 'available', 'WM-0292', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(293, 1, 'MEAT-053', 2500.00, 'available', 'WM-0293', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(294, 1, 'MEAT-054', 2500.00, 'available', 'WM-0294', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(295, 1, 'MEAT-055', 2500.00, 'available', 'WM-0295', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(296, 1, 'MEAT-056', 2500.00, 'available', 'WM-0296', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(297, 1, 'MEAT-057', 2500.00, 'available', 'WM-0297', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(298, 1, 'MEAT-058', 2500.00, 'available', 'WM-0298', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(299, 1, 'MEAT-059', 2500.00, 'available', 'WM-0299', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(300, 1, 'MEAT-060', 2500.00, 'available', 'WM-0300', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(301, 1, 'MEAT-061', 2500.00, 'available', 'WM-0301', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(302, 1, 'MEAT-062', 2500.00, 'available', 'WM-0302', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(303, 1, 'MEAT-063', 2500.00, 'available', 'WM-0303', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(304, 1, 'MEAT-064', 2500.00, 'available', 'WM-0304', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(305, 1, 'MEAT-065', 2500.00, 'available', 'WM-0305', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(306, 1, 'MEAT-066', 2500.00, 'available', 'WM-0306', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(307, 1, 'MEAT-067', 2500.00, 'available', 'WM-0307', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(308, 1, 'MEAT-068', 2500.00, 'available', 'WM-0308', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(309, 1, 'MEAT-069', 2500.00, 'available', 'WM-0309', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(310, 1, 'MEAT-070', 2500.00, 'available', 'WM-0310', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(311, 1, 'MEAT-071', 2500.00, 'available', 'WM-0311', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(312, 1, 'MEAT-072', 2500.00, 'available', 'WM-0312', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(313, 1, 'MEAT-073', 2500.00, 'available', 'WM-0313', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(314, 1, 'MEAT-074', 2500.00, 'available', 'WM-0314', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(315, 1, 'MEAT-075', 2500.00, 'available', 'WM-0315', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(316, 1, 'MEAT-076', 2500.00, 'available', 'WM-0316', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(317, 1, 'MEAT-077', 2500.00, 'available', 'WM-0317', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(318, 1, 'MEAT-078', 2500.00, 'available', 'WM-0318', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(319, 1, 'MEAT-079', 2500.00, 'available', 'WM-0319', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(320, 1, 'MEAT-080', 2500.00, 'available', 'WM-0320', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(321, 5, 'VEG-001', 1500.00, 'occupied', 'WM-0321', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(322, 5, 'VEG-002', 1500.00, 'occupied', 'WM-0322', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(323, 5, 'VEG-003', 1500.00, 'occupied', 'WM-0323', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(324, 5, 'VEG-004', 1500.00, 'occupied', 'WM-0324', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(325, 5, 'VEG-005', 1500.00, 'occupied', 'WM-0325', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(326, 5, 'VEG-006', 1500.00, 'occupied', 'WM-0326', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(327, 5, 'VEG-007', 1500.00, 'occupied', 'WM-0327', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(328, 5, 'VEG-008', 1500.00, 'occupied', 'WM-0328', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(329, 5, 'VEG-009', 1500.00, 'occupied', 'WM-0329', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(330, 5, 'VEG-010', 1500.00, 'occupied', 'WM-0330', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(331, 5, 'VEG-011', 1500.00, 'occupied', 'WM-0331', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(332, 5, 'VEG-012', 1500.00, 'occupied', 'WM-0332', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(333, 5, 'VEG-013', 1500.00, 'occupied', 'WM-0333', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(334, 5, 'VEG-014', 1500.00, 'occupied', 'WM-0334', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(335, 5, 'VEG-015', 1500.00, 'occupied', 'WM-0335', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(336, 5, 'VEG-016', 1500.00, 'occupied', 'WM-0336', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(337, 5, 'VEG-017', 1500.00, 'occupied', 'WM-0337', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(338, 5, 'VEG-018', 1500.00, 'occupied', 'WM-0338', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(339, 5, 'VEG-019', 1500.00, 'occupied', 'WM-0339', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(340, 5, 'VEG-020', 1500.00, 'occupied', 'WM-0340', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(341, 5, 'VEG-021', 1500.00, 'occupied', 'WM-0341', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(342, 5, 'VEG-022', 1500.00, 'occupied', 'WM-0342', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(343, 5, 'VEG-023', 1500.00, 'occupied', 'WM-0343', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(344, 5, 'VEG-024', 1500.00, 'occupied', 'WM-0344', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(345, 5, 'VEG-025', 1500.00, 'occupied', 'WM-0345', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(346, 5, 'VEG-026', 1500.00, 'occupied', 'WM-0346', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(347, 5, 'VEG-027', 1500.00, 'occupied', 'WM-0347', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(348, 5, 'VEG-028', 1500.00, 'occupied', 'WM-0348', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(349, 5, 'VEG-029', 1500.00, 'occupied', 'WM-0349', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(350, 5, 'VEG-030', 1500.00, 'occupied', 'WM-0350', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(351, 5, 'VEG-031', 1500.00, 'occupied', 'WM-0351', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(352, 5, 'VEG-032', 1500.00, 'occupied', 'WM-0352', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(353, 5, 'VEG-033', 1500.00, 'occupied', 'WM-0353', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(354, 5, 'VEG-034', 1500.00, 'occupied', 'WM-0354', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(355, 5, 'VEG-035', 1500.00, 'occupied', 'WM-0355', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(356, 5, 'VEG-036', 1500.00, 'occupied', 'WM-0356', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(357, 5, 'VEG-037', 1500.00, 'occupied', 'WM-0357', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(358, 5, 'VEG-038', 1500.00, 'occupied', 'WM-0358', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(359, 5, 'VEG-039', 1500.00, 'occupied', 'WM-0359', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(360, 5, 'VEG-040', 1500.00, 'occupied', 'WM-0360', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(361, 5, 'VEG-041', 1500.00, 'available', 'WM-0361', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(362, 5, 'VEG-042', 1500.00, 'available', 'WM-0362', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(363, 5, 'VEG-043', 1500.00, 'available', 'WM-0363', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(364, 5, 'VEG-044', 1500.00, 'available', 'WM-0364', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(365, 5, 'VEG-045', 1500.00, 'available', 'WM-0365', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(366, 5, 'VEG-046', 1500.00, 'available', 'WM-0366', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(367, 5, 'VEG-047', 1500.00, 'available', 'WM-0367', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(368, 5, 'VEG-048', 1500.00, 'available', 'WM-0368', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(369, 5, 'VEG-049', 1500.00, 'available', 'WM-0369', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(370, 5, 'VEG-050', 1500.00, 'available', 'WM-0370', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(371, 5, 'VEG-051', 1500.00, 'available', 'WM-0371', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(372, 5, 'VEG-052', 1500.00, 'available', 'WM-0372', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(373, 5, 'VEG-053', 1500.00, 'available', 'WM-0373', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(374, 5, 'VEG-054', 1500.00, 'available', 'WM-0374', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(375, 5, 'VEG-055', 1500.00, 'available', 'WM-0375', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(376, 5, 'VEG-056', 1500.00, 'available', 'WM-0376', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(377, 5, 'VEG-057', 1500.00, 'available', 'WM-0377', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(378, 5, 'VEG-058', 1500.00, 'available', 'WM-0378', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(379, 5, 'VEG-059', 1500.00, 'available', 'WM-0379', '2026-03-07 07:15:37', '2026-03-07 07:15:37'),
(380, 5, 'VEG-060', 1500.00, 'available', 'WM-0380', '2026-03-07 07:15:37', '2026-03-07 07:15:37');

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
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
(24, 'maricarbahala', NULL, '$2y$12$vfZzsswGOi9SstFZktPXguQ4W1TVdN4f.KNnYgfMsqJD3Pk28i0..', 'market_supervisor', NULL, NULL, NULL, 'IrxFugq20IMSIzMGR75vg314LcVZXjFqjgEOe6l8IRv6rOZsaDUy5ShwqOz8', '2026-02-27 20:41:40', '2026-02-27 20:41:40'),
(37, 'danrebsalvacion', NULL, '$2y$12$9hkBlZRtjeFoF0/CaYJhr.qzq9f/G6Dm6dWYIEl/ZfxnoPjMu54q2', 'market_supervisor', NULL, NULL, NULL, NULL, '2026-03-01 18:53:02', '2026-03-01 18:53:02'),
(39, 'emersoncagalawan', NULL, '$2y$12$me62BKzGwJuaoj9ebNhrSeBRWN.Oi7SegrZROInBVToEDrMIg6nnK', 'revenue_clerk_collector', NULL, NULL, NULL, NULL, '2026-03-01 19:00:54', '2026-03-01 19:00:54'),
(42, 'mechaelaabecia', NULL, '$2y$12$c0UIiTug2v0i8xCHP1EV/.xaoQs7MJy0dDfsEWQpgl/28TXuk7jRC', 'market_supervisor', NULL, NULL, NULL, NULL, '2026-03-06 01:50:27', '2026-03-06 01:50:27'),
(48, 'vendor1772863789', NULL, '$2y$12$WWuTGpJQ83taw.QSevyVKOCeICobo8BfMaTU/piBvA.Oqhrl8aWuq', 'vendor', NULL, NULL, NULL, NULL, '2026-03-06 22:09:50', '2026-03-06 22:09:50'),
(49, 'blacks50', NULL, '$2y$12$e.EhSTyN7SSMun5S9V/m8.AhmshHDE7DDvoad0blSDY3zd2WUFk5C', 'vendor', NULL, NULL, NULL, NULL, '2026-03-06 22:15:52', '2026-03-06 22:15:52'),
(50, 'blacks60', NULL, '$2y$12$yWbcbiRouDsiXpK.tECNIeUWWPnD9SZO704X9UHt48qMyodbN6PZ2', 'vendor', NULL, NULL, NULL, NULL, '2026-03-09 08:20:02', '2026-03-09 08:20:02');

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
  `contact` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `account_status` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `approval_status` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `rejection_reason` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `vendors`
--

INSERT INTO `vendors` (`vendor_id`, `user_id`, `email`, `first_name`, `last_name`, `supervisor_id`, `address`, `birthdate`, `sex`, `residence`, `civil_status`, `occupation`, `annual_gross_income`, `contact`, `account_status`, `approval_status`, `rejection_reason`, `created_at`, `updated_at`) VALUES
(12, 48, 'vendor@example.com', 'John', 'Doe', NULL, '123 Market Street', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'active', 'pending', NULL, '2026-03-06 22:09:50', '2026-03-09 20:56:34'),
(13, 49, 'delacerajanpaul09@gmail.com', 'Jan Paul Michael', 'Dela Cera', NULL, 'barangay 6, Balingasag, Misamis Oriental', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'active', 'approved', NULL, '2026-03-06 22:15:52', '2026-03-07 06:02:23'),
(14, 50, 'bonjingboang@gmail.com', 'Bonjing', 'Boang', NULL, 'barangay 3, Balingasag', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'active', 'approved', 'No reason provided', '2026-03-09 08:20:02', '2026-03-09 08:37:52');

-- --------------------------------------------------------

--
-- Table structure for table `water_billing`
--

CREATE TABLE `water_billing` (
  `water_bill_id` bigint UNSIGNED NOT NULL,
  `rental_id` bigint UNSIGNED NOT NULL,
  `stall_id` bigint UNSIGNED NOT NULL,
  `previous_reading` decimal(8,2) NOT NULL DEFAULT '0.00',
  `present_reading` decimal(8,2) NOT NULL DEFAULT '0.00',
  `usage` decimal(8,2) NOT NULL DEFAULT '0.00',
  `rate` decimal(8,2) NOT NULL DEFAULT '109.46',
  `total_billing` decimal(12,2) NOT NULL DEFAULT '0.00',
  `billing_period_start` date NOT NULL,
  `billing_period_end` date NOT NULL,
  `payment_date` date DEFAULT NULL,
  `status` enum('pending','paid','overdue','cancelled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `payment_method` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `recorded_by` bigint UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Indexes for dumped tables
--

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
-- Indexes for table `rental_payments`
--
ALTER TABLE `rental_payments`
  ADD PRIMARY KEY (`payment_id`),
  ADD KEY `rental_payments_recorded_by_foreign` (`recorded_by`),
  ADD KEY `rental_payments_rental_id_payment_status_index` (`rental_id`,`payment_status`),
  ADD KEY `rental_payments_due_date_payment_status_index` (`due_date`,`payment_status`),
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
-- Indexes for table `water_billing`
--
ALTER TABLE `water_billing`
  ADD PRIMARY KEY (`water_bill_id`),
  ADD KEY `water_billing_stall_id_foreign` (`stall_id`),
  ADD KEY `water_billing_recorded_by_foreign` (`recorded_by`),
  ADD KEY `water_billing_rental_id_status_index` (`rental_id`,`status`),
  ADD KEY `water_billing_billing_period_start_billing_period_end_index` (`billing_period_start`,`billing_period_end`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `letter_of_intent`
--
ALTER TABLE `letter_of_intent`
  MODIFY `loi_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=34;

--
-- AUTO_INCREMENT for table `rental_payments`
--
ALTER TABLE `rental_payments`
  MODIFY `payment_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `sections`
--
ALTER TABLE `sections`
  MODIFY `section_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `staff`
--
ALTER TABLE `staff`
  MODIFY `staff_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `stalls`
--
ALTER TABLE `stalls`
  MODIFY `stall_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=381;

--
-- AUTO_INCREMENT for table `stall_rentals`
--
ALTER TABLE `stall_rentals`
  MODIFY `rental_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `user_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=51;

--
-- AUTO_INCREMENT for table `vendors`
--
ALTER TABLE `vendors`
  MODIFY `vendor_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT for table `water_billing`
--
ALTER TABLE `water_billing`
  MODIFY `water_bill_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `letter_of_intent`
--
ALTER TABLE `letter_of_intent`
  ADD CONSTRAINT `letter_of_intent_ibfk_1` FOREIGN KEY (`reviewed_by`) REFERENCES `staff` (`staff_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `letter_of_intent_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`vendor_id`) ON DELETE CASCADE;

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
  ADD CONSTRAINT `vendors_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `water_billing`
--
ALTER TABLE `water_billing`
  ADD CONSTRAINT `water_billing_recorded_by_foreign` FOREIGN KEY (`recorded_by`) REFERENCES `users` (`user_id`),
  ADD CONSTRAINT `water_billing_rental_id_foreign` FOREIGN KEY (`rental_id`) REFERENCES `stall_rentals` (`rental_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `water_billing_stall_id_foreign` FOREIGN KEY (`stall_id`) REFERENCES `stalls` (`stall_id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
