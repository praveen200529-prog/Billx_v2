-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jun 19, 2026 at 07:24 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.1.25

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `billx_v2`
--

-- --------------------------------------------------------

--
-- Table structure for table `boq_allocations`
--

CREATE TABLE `boq_allocations` (
  `allocation_id` char(36) NOT NULL DEFAULT uuid(),
  `boq_id` char(36) NOT NULL,
  `organization_id` char(36) NOT NULL,
  `allocated_quantity` decimal(15,4) NOT NULL DEFAULT 0.0000,
  `allocation_percent` decimal(5,2) DEFAULT NULL,
  `allocated_rate` decimal(15,2) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `boq_allocations`
--

INSERT INTO `boq_allocations` (`allocation_id`, `boq_id`, `organization_id`, `allocated_quantity`, `allocation_percent`, `allocated_rate`, `notes`, `created_at`) VALUES
('1c6c1f71-6b10-11f1-8a1a-8ac748158e89', 'BOQ-002-TKTR001', 'ORG-KANDHANA001', 15200.0000, 100.00, 162.00, 'Full earthwork cutting allocated to Kandhan Infra', '2026-06-18 17:50:36'),
('1c6c33a1-6b10-11f1-8a1a-8ac748158e89', 'BOQ-003-TKTR001', 'ORG-KANDHANA001', 42800.0000, 100.00, 105.00, 'Full embankment from roadway excavation', '2026-06-18 17:50:36'),
('1c6c3631-6b10-11f1-8a1a-8ac748158e89', 'BOQ-004-TKTR001', 'ORG-KANDHANA001', 18500.0000, 100.00, 215.00, 'Borrow pit embankment', '2026-06-18 17:50:36'),
('1c6c37a5-6b10-11f1-8a1a-8ac748158e89', 'BOQ-005-TKTR001', 'ORG-KANDHANA001', 8750.0000, 100.00, 860.00, 'GSB layer - Kandhan scope', '2026-06-18 17:50:36'),
('1c6c38d9-6b10-11f1-8a1a-8ac748158e89', 'BOQ-006-TKTR001', 'ORG-KANDHANA001', 6200.0000, 100.00, 1100.00, 'WMM layer - Kandhan scope', '2026-06-18 17:50:36');

-- --------------------------------------------------------

--
-- Table structure for table `boq_items`
--

CREATE TABLE `boq_items` (
  `boq_id` char(36) NOT NULL DEFAULT uuid(),
  `project_id` char(36) NOT NULL,
  `contract_id` char(36) NOT NULL,
  `item_code` varchar(50) NOT NULL,
  `item_number` int(11) DEFAULT NULL,
  `description` text NOT NULL,
  `unit` varchar(30) NOT NULL,
  `planned_quantity` decimal(15,4) NOT NULL DEFAULT 0.0000,
  `unit_rate` decimal(15,2) NOT NULL DEFAULT 0.00,
  `planned_amount` decimal(18,2) GENERATED ALWAYS AS (`planned_quantity` * `unit_rate`) STORED,
  `category` varchar(100) DEFAULT NULL,
  `phase` varchar(100) DEFAULT NULL,
  `is_non_boq` tinyint(1) DEFAULT 0,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `boq_items`
--

INSERT INTO `boq_items` (`boq_id`, `project_id`, `contract_id`, `item_code`, `item_number`, `description`, `unit`, `planned_quantity`, `unit_rate`, `category`, `phase`, `is_non_boq`, `created_at`) VALUES
('BOQ-001-TKTR001', 'PRJ-TKTR-000001', 'CON-MAIN-000001', '3001001', 10, 'Clearing and Grubbing of road land including uprooting of rank vegetation, grass, brush wood, trees, stumps', 'HA', 2.5000, 37500.00, 'Earthwork', NULL, 0, '2026-06-18 17:50:36'),
('BOQ-002-TKTR001', 'PRJ-TKTR-000001', 'CON-MAIN-000001', '3002001', 20, 'Excavation for roadway in cutting in all types of soil and disposing off the material', 'CUM', 15200.0000, 185.00, 'Earthwork', NULL, 0, '2026-06-18 17:50:36'),
('BOQ-003-TKTR001', 'PRJ-TKTR-000001', 'CON-MAIN-000001', '3003001', 30, 'Embankment compacted with approved material from roadway excavation', 'CUM', 42800.0000, 120.00, 'Earthwork', NULL, 0, '2026-06-18 17:50:36'),
('BOQ-004-TKTR001', 'PRJ-TKTR-000001', 'CON-MAIN-000001', '3004001', 40, 'Embankment compacted with approved material from borrow pits', 'CUM', 18500.0000, 245.00, 'Earthwork', NULL, 0, '2026-06-18 17:50:36'),
('BOQ-005-TKTR001', 'PRJ-TKTR-000001', 'CON-MAIN-000001', '3005001', 50, 'Granular Sub Base (GSB) compacted with graded stone aggregate', 'CUM', 8750.0000, 985.00, 'Sub Base', NULL, 0, '2026-06-18 17:50:36'),
('BOQ-006-TKTR001', 'PRJ-TKTR-000001', 'CON-MAIN-000001', '3006001', 60, 'Water Bound Macadam (WMM) with coarse aggregate', 'CUM', 6200.0000, 1250.00, 'Base Course', NULL, 0, '2026-06-18 17:50:36'),
('BOQ-007-TKTR001', 'PRJ-TKTR-000001', 'CON-MAIN-000001', '3007001', 70, 'Dense Bituminous Macadam (DBM) Grading I 80mm thick', 'SQM', 24500.0000, 695.00, 'Bituminous', NULL, 0, '2026-06-18 17:50:36'),
('BOQ-008-TKTR001', 'PRJ-TKTR-000001', 'CON-MAIN-000001', '3008750', 80, 'Bituminous Concrete (BC) Grading I 40mm thick (wearing course)', 'SQM', 24500.0000, 485.00, 'Bituminous', NULL, 0, '2026-06-18 17:50:36'),
('BOQ-009-TKTR001', 'PRJ-TKTR-000001', 'CON-MAIN-000001', '3009001', 90, 'Providing and fixing Road Crash Barrier (RCB) W-Beam type', 'RMTR', 1850.0000, 2850.00, 'Safety', NULL, 0, '2026-06-18 17:50:36'),
('BOQ-010-TKTR001', 'PRJ-TKTR-000001', 'CON-MAIN-000001', '3010001', 100, 'Providing and fixing thermoplastic road marking paint 100mm wide lane markings', 'RMTR', 8500.0000, 185.00, 'Road Marking', NULL, 0, '2026-06-18 17:50:36'),
('BOQ-011-TKTR001', 'PRJ-TKTR-000001', 'CON-MAIN-000001', '3011001', 110, 'Providing and erecting mandatory/cautionary/informatory road signs', 'NOS', 85.0000, 8500.00, 'Signage', NULL, 0, '2026-06-18 17:50:36'),
('BOQ-012-TKTR001', 'PRJ-TKTR-000001', 'CON-MAIN-000001', '3012001', 120, 'Providing and laying RCC hume pipe (NP-3) 600mm dia for side drains', 'RMTR', 1200.0000, 1850.00, 'Drainage', NULL, 0, '2026-06-18 17:50:36'),
('BOQ-013-TKTR001', 'PRJ-TKTR-000001', 'CON-MAIN-000001', '3013001', 130, 'Construction of catch water drains/side drains in stone masonry', 'CUM', 380.0000, 4200.00, 'Drainage', NULL, 0, '2026-06-18 17:50:36'),
('BOQ-014-TKTR001', 'PRJ-TKTR-000001', 'CON-MAIN-000001', '3014001', 140, 'Providing and fixing CCTV camera poles with foundation', 'NOS', 12.0000, 45000.00, 'Safety', NULL, 0, '2026-06-18 17:50:36'),
('BOQ-015-TKTR001', 'PRJ-TKTR-000001', 'CON-MAIN-000001', '3015001', 150, 'Mobilization and site establishment charges', 'LS', 1.0000, 850000.00, 'Overhead', NULL, 0, '2026-06-18 17:50:36');

-- --------------------------------------------------------

--
-- Table structure for table `excel_imports`
--

CREATE TABLE `excel_imports` (
  `import_id` char(36) NOT NULL DEFAULT uuid(),
  `project_id` char(36) DEFAULT NULL,
  `contract_id` char(36) DEFAULT NULL,
  `ra_bill_id` char(36) DEFAULT NULL,
  `import_type` enum('boq','ra_bill','budget','measurements') NOT NULL,
  `file_name` varchar(300) NOT NULL,
  `ra_number_detected` int(11) DEFAULT NULL,
  `bill_period` varchar(100) DEFAULT NULL,
  `total_sheets` int(11) DEFAULT 0,
  `boq_items_found` int(11) DEFAULT 0,
  `measurements_found` int(11) DEFAULT 0,
  `status` enum('pending','processing','completed','failed') DEFAULT 'pending',
  `errors_count` int(11) DEFAULT 0,
  `error_log` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`error_log`)),
  `imported_by` char(36) DEFAULT NULL,
  `imported_at` datetime DEFAULT current_timestamp(),
  `completed_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `investments`
--

CREATE TABLE `investments` (
  `investment_id` char(36) NOT NULL DEFAULT uuid(),
  `project_id` char(36) NOT NULL,
  `investor_id` char(36) NOT NULL,
  `amount` decimal(18,2) NOT NULL,
  `investment_date` date NOT NULL,
  `return_type` enum('profit_share','fixed_return','billing_based') DEFAULT 'fixed_return',
  `expected_return` decimal(18,2) DEFAULT 0.00,
  `return_percent` decimal(6,2) DEFAULT 0.00,
  `billing_milestone` varchar(100) DEFAULT NULL,
  `repaid_amount` decimal(18,2) DEFAULT 0.00,
  `repayment_date` date DEFAULT NULL,
  `status` enum('active','partially_repaid','fully_repaid') DEFAULT 'active',
  `notes` text DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `investments`
--

INSERT INTO `investments` (`investment_id`, `project_id`, `investor_id`, `amount`, `investment_date`, `return_type`, `expected_return`, `return_percent`, `billing_milestone`, `repaid_amount`, `repayment_date`, `status`, `notes`, `created_at`) VALUES
('1c70702c-6b10-11f1-8a1a-8ac748158e89', 'PRJ-TKTR-000001', 'INV-001-TKTR001', 5000000.00, '2024-01-20', 'fixed_return', 5750000.00, 15.00, NULL, 0.00, NULL, 'partially_repaid', NULL, '2026-06-18 17:50:36'),
('1c7078eb-6b10-11f1-8a1a-8ac748158e89', 'PRJ-TKTR-000001', 'INV-002-TKTR001', 8000000.00, '2024-02-01', 'profit_share', 9600000.00, 20.00, NULL, 0.00, NULL, 'active', NULL, '2026-06-18 17:50:36');

-- --------------------------------------------------------

--
-- Table structure for table `investors`
--

CREATE TABLE `investors` (
  `investor_id` char(36) NOT NULL DEFAULT uuid(),
  `name` varchar(200) NOT NULL,
  `investor_type` enum('individual','company','institution') DEFAULT 'individual',
  `contact_phone` varchar(20) DEFAULT NULL,
  `contact_email` varchar(150) DEFAULT NULL,
  `pan_number` varchar(20) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `user_id` char(36) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `investors`
--

INSERT INTO `investors` (`investor_id`, `name`, `investor_type`, `contact_phone`, `contact_email`, `pan_number`, `address`, `user_id`, `created_at`) VALUES
('INV-001-TKTR001', 'Suresh Annamalai', 'individual', '9898989898', 'suresh@gmail.com', 'AAGPA5678C', NULL, NULL, '2026-06-18 17:50:36'),
('INV-002-TKTR001', 'Chennai Infra Fund', 'company', '9090909090', 'fund@cif.in', 'AAFCF1111B', NULL, NULL, '2026-06-18 17:50:36');

-- --------------------------------------------------------

--
-- Table structure for table `measurements`
--

CREATE TABLE `measurements` (
  `measurement_id` char(36) NOT NULL DEFAULT uuid(),
  `ra_item_id` char(36) NOT NULL,
  `boq_id` char(36) NOT NULL,
  `ra_bill_id` char(36) NOT NULL,
  `serial_no` int(11) DEFAULT NULL,
  `measurement_date` date DEFAULT NULL,
  `rfi_number` varchar(100) DEFAULT NULL,
  `description` varchar(500) DEFAULT NULL,
  `location_from` decimal(10,3) DEFAULT NULL,
  `location_to` decimal(10,3) DEFAULT NULL,
  `side` varchar(50) DEFAULT NULL,
  `nos` decimal(10,3) DEFAULT NULL,
  `length` decimal(12,4) DEFAULT NULL,
  `breadth` decimal(12,4) DEFAULT NULL,
  `depth` decimal(12,4) DEFAULT NULL,
  `quantity` decimal(15,4) NOT NULL,
  `ipc_number` int(11) DEFAULT NULL,
  `remarks` varchar(300) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `organizations`
--

CREATE TABLE `organizations` (
  `organization_id` char(36) NOT NULL DEFAULT uuid(),
  `org_name` varchar(200) NOT NULL,
  `org_type` enum('main_contractor','subcontractor','owner','consultant') NOT NULL,
  `pan_number` varchar(20) DEFAULT NULL,
  `gst_number` varchar(20) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `contact_person` varchar(150) DEFAULT NULL,
  `contact_phone` varchar(20) DEFAULT NULL,
  `contact_email` varchar(150) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `organizations`
--

INSERT INTO `organizations` (`organization_id`, `org_name`, `org_type`, `pan_number`, `gst_number`, `address`, `contact_person`, `contact_phone`, `contact_email`, `is_active`, `created_at`) VALUES
('00000000-0000-0000-0000-000000000001', 'BillX Constructions Pvt Ltd', 'main_contractor', 'AABCB1234P', '33AABCB1234P1ZR', NULL, 'Rajesh Kumar', '9876543210', 'admin@billx.com', 1, '2026-06-18 20:38:13'),
('00000000-0000-0000-0000-000000000002', 'TK Toll Road Pvt Ltd', 'owner', 'AABCT5678P', '33AABCT5678P1ZS', NULL, 'Venkat Subramanian', '9876543211', 'client@tktollroad.com', 1, '2026-06-18 20:38:13'),
('00000000-0000-0000-0000-000000000003', 'NIP Infra Subcontractors', 'subcontractor', 'AABCN9012P', '33AABCN9012P1ZT', NULL, 'Suresh Pillai', '9876543212', 'nip@infra.com', 1, '2026-06-18 20:38:13'),
('0f441c79-7ddc-4685-b382-2b26893dc0ff', 'test', 'main_contractor', 'test', 'test', NULL, 'test', 'test', 'test', 1, '2026-06-19 09:54:13'),
('ORG-KANDHANA001', 'Kandhan Infra Solutions', 'subcontractor', 'ABCPK5678B', '33ABCPK5678B1Z2', NULL, 'Kandhavel P', '9876543211', 'kandhan@kandhaninfra.com', 1, '2026-06-18 17:50:36'),
('ORG-NOTCH-0001', 'Notch India Projects Pvt Ltd', 'main_contractor', 'AAFCN1234A', '33AAFCN1234A1Z5', NULL, 'Rajesh Kumar', '9876543210', 'rajesh@notchindia.com', 1, '2026-06-18 17:50:36');

-- --------------------------------------------------------

--
-- Table structure for table `projects`
--

CREATE TABLE `projects` (
  `project_id` char(36) NOT NULL DEFAULT uuid(),
  `project_code` varchar(50) NOT NULL,
  `project_name` varchar(300) NOT NULL,
  `project_location` varchar(200) DEFAULT NULL,
  `client_name` varchar(200) DEFAULT NULL,
  `work_order_number` varchar(100) DEFAULT NULL,
  `work_order_date` date DEFAULT NULL,
  `contract_value` decimal(18,2) DEFAULT 0.00,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `status` enum('planned','ongoing','on_hold','completed','cancelled') DEFAULT 'planned',
  `description` text DEFAULT NULL,
  `created_by` char(36) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `projects`
--

INSERT INTO `projects` (`project_id`, `project_code`, `project_name`, `project_location`, `client_name`, `work_order_number`, `work_order_date`, `contract_value`, `start_date`, `end_date`, `status`, `description`, `created_by`, `created_at`, `updated_at`) VALUES
('PRJ-TKTR-000001', 'TKTR-NIP-001', 'Construction of Loop Road @ 175+050 BHS to 175+800 BHS & 4L Main Carriage Way', 'BHS Bypass, Tamil Nadu', 'TK TOLL ROAD PRIVATE LTD', 'SERC/MSC/23578746', '2024-01-15', 46329919.93, '2024-02-01', '2026-03-31', 'ongoing', 'Construction of Loop Road and 4-lane main carriage way including earthwork, GSB, WMM, DBM, BC, drainage and signage.', 'USR-ADMIN-00001', '2026-06-18 17:50:36', '2026-06-18 17:50:36');

-- --------------------------------------------------------

--
-- Table structure for table `project_contracts`
--

CREATE TABLE `project_contracts` (
  `contract_id` char(36) NOT NULL DEFAULT uuid(),
  `project_id` char(36) NOT NULL,
  `organization_id` char(36) NOT NULL,
  `contract_type` enum('main','subcontract') NOT NULL,
  `contract_number` varchar(100) DEFAULT NULL,
  `contract_value` decimal(18,2) DEFAULT 0.00,
  `scope_description` text DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `status` enum('active','completed','terminated') DEFAULT 'active',
  `parent_contract_id` char(36) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `project_contracts`
--

INSERT INTO `project_contracts` (`contract_id`, `project_id`, `organization_id`, `contract_type`, `contract_number`, `contract_value`, `scope_description`, `start_date`, `end_date`, `status`, `parent_contract_id`, `created_at`) VALUES
('CON-MAIN-000001', 'PRJ-TKTR-000001', '00000000-0000-0000-0000-000000000001', 'main', 'SERC/MSC/23578746', 46329919.93, 'Full scope: earthwork, road layers, drainage, signage', '2024-02-01', '2026-03-31', 'active', NULL, '2026-06-18 17:50:36'),
('CON-SUB-0000001', 'PRJ-TKTR-000001', '00000000-0000-0000-0000-000000000003', 'subcontract', 'NIP/KI/2024/001', 46329919.93, 'Earthwork and sub-base layers (GSB, WMM)', '2024-02-15', '2025-12-31', 'active', 'CON-MAIN-000001', '2026-06-18 17:50:36');

-- --------------------------------------------------------

--
-- Table structure for table `project_expenses`
--

CREATE TABLE `project_expenses` (
  `expense_id` char(36) NOT NULL DEFAULT uuid(),
  `project_id` char(36) NOT NULL,
  `contract_id` char(36) DEFAULT NULL,
  `category` enum('labour','material','equipment','overhead','transport','other') NOT NULL,
  `sub_category` varchar(100) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `amount` decimal(15,2) NOT NULL,
  `expense_date` date NOT NULL,
  `vendor_name` varchar(200) DEFAULT NULL,
  `invoice_number` varchar(100) DEFAULT NULL,
  `payment_status` enum('pending','paid','partial') DEFAULT 'pending',
  `recorded_by` char(36) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `project_expenses`
--

INSERT INTO `project_expenses` (`expense_id`, `project_id`, `contract_id`, `category`, `sub_category`, `description`, `amount`, `expense_date`, `vendor_name`, `invoice_number`, `payment_status`, `recorded_by`, `created_at`) VALUES
('1c70bd15-6b10-11f1-8a1a-8ac748158e89', 'PRJ-TKTR-000001', 'CON-MAIN-000001', 'material', 'Bitumen', 'Bulk bitumen VG-30 for DBM layer', 2850000.00, '2025-08-15', 'IOCL Depot Chennai', 'IOC/2025/4521', 'paid', NULL, '2026-06-18 17:50:36'),
('1c712ae5-6b10-11f1-8a1a-8ac748158e89', 'PRJ-TKTR-000001', 'CON-MAIN-000001', 'material', 'Aggregate', 'Granite aggregate 20mm for WMM', 1650000.00, '2025-07-20', 'SRS Quarry', 'SRS/2025/0891', 'paid', NULL, '2026-06-18 17:50:36'),
('1c712d65-6b10-11f1-8a1a-8ac748158e89', 'PRJ-TKTR-000001', 'CON-MAIN-000001', 'equipment', 'Paver', 'Paver machine rental for BC layer', 480000.00, '2025-10-01', 'Sathya Equipment Rent', 'SER/2025/0231', 'paid', NULL, '2026-06-18 17:50:36'),
('1c712f59-6b10-11f1-8a1a-8ac748158e89', 'PRJ-TKTR-000001', 'CON-MAIN-000001', 'labour', 'Skilled', 'Skilled labour charges September 2025', 320000.00, '2025-09-30', NULL, NULL, 'paid', NULL, '2026-06-18 17:50:36'),
('1c713100-6b10-11f1-8a1a-8ac748158e89', 'PRJ-TKTR-000001', 'CON-MAIN-000001', 'overhead', 'Site Office', 'Site office running expenses Q3 2025', 85000.00, '2025-09-30', NULL, NULL, 'paid', NULL, '2026-06-18 17:50:36'),
('1c7132aa-6b10-11f1-8a1a-8ac748158e89', 'PRJ-TKTR-000001', 'CON-SUB-0000001', 'labour', 'Earthwork', 'Earthwork labour - Kandhan payment', 3200000.00, '2025-08-31', 'Kandhan Infra', 'KI/2025/0031', 'paid', NULL, '2026-06-18 17:50:36'),
('1c713411-6b10-11f1-8a1a-8ac748158e89', 'PRJ-TKTR-000001', 'CON-SUB-0000001', 'material', 'Fuel', 'HSD diesel for earthwork machinery', 245000.00, '2025-07-31', 'HP Petrol Pump', 'HP/2025/7712', 'paid', NULL, '2026-06-18 17:50:36');

-- --------------------------------------------------------

--
-- Table structure for table `ra_bills`
--

CREATE TABLE `ra_bills` (
  `ra_bill_id` char(36) NOT NULL DEFAULT uuid(),
  `project_id` char(36) NOT NULL,
  `contract_id` char(36) NOT NULL,
  `ra_number` int(11) NOT NULL,
  `ra_code` varchar(50) DEFAULT NULL,
  `bill_period_from` date NOT NULL,
  `bill_period_to` date NOT NULL,
  `basic_amount_upto_date` decimal(18,2) DEFAULT 0.00,
  `basic_amount_upto_prev` decimal(18,2) DEFAULT 0.00,
  `basic_amount_this_bill` decimal(18,2) DEFAULT 0.00,
  `sgst_percent` decimal(5,2) DEFAULT 9.00,
  `cgst_percent` decimal(5,2) DEFAULT 9.00,
  `sgst_amount` decimal(18,2) DEFAULT 0.00,
  `cgst_amount` decimal(18,2) DEFAULT 0.00,
  `retention_percent` decimal(5,2) DEFAULT 5.00,
  `retention_amount` decimal(18,2) DEFAULT 0.00,
  `tds_percent` decimal(5,2) DEFAULT 2.00,
  `tds_amount` decimal(18,2) DEFAULT 0.00,
  `labour_cess_percent` decimal(5,2) DEFAULT 1.00,
  `labour_cess_amount` decimal(18,2) DEFAULT 0.00,
  `other_deductions` decimal(18,2) DEFAULT 0.00,
  `gross_amount` decimal(18,2) DEFAULT 0.00,
  `total_deductions` decimal(18,2) DEFAULT 0.00,
  `net_payable` decimal(18,2) DEFAULT 0.00,
  `stage` enum('draft','submitted','under_review','certified','paid','partially_paid') DEFAULT 'draft',
  `submitted_date` date DEFAULT NULL,
  `certified_date` date DEFAULT NULL,
  `certified_amount` decimal(18,2) DEFAULT 0.00,
  `payment_received` decimal(18,2) DEFAULT 0.00,
  `payment_date` date DEFAULT NULL,
  `rejection_amount` decimal(18,2) DEFAULT 0.00,
  `rejection_reason` text DEFAULT NULL,
  `prepared_by` varchar(150) DEFAULT NULL,
  `submitted_to` varchar(150) DEFAULT NULL,
  `ipc_number` int(11) DEFAULT NULL,
  `excel_file_name` varchar(300) DEFAULT NULL,
  `import_id` char(36) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ra_bills`
--

INSERT INTO `ra_bills` (`ra_bill_id`, `project_id`, `contract_id`, `ra_number`, `ra_code`, `bill_period_from`, `bill_period_to`, `basic_amount_upto_date`, `basic_amount_upto_prev`, `basic_amount_this_bill`, `sgst_percent`, `cgst_percent`, `sgst_amount`, `cgst_amount`, `retention_percent`, `retention_amount`, `tds_percent`, `tds_amount`, `labour_cess_percent`, `labour_cess_amount`, `other_deductions`, `gross_amount`, `total_deductions`, `net_payable`, `stage`, `submitted_date`, `certified_date`, `certified_amount`, `payment_received`, `payment_date`, `rejection_amount`, `rejection_reason`, `prepared_by`, `submitted_to`, `ipc_number`, `excel_file_name`, `import_id`, `created_at`, `updated_at`) VALUES
('RA-001-TKTR0001', 'PRJ-TKTR-000001', 'CON-MAIN-000001', 1, 'RA-01', '2024-02-01', '2024-04-30', 8000000.00, 0.00, 8000000.00, 9.00, 9.00, 720000.00, 720000.00, 5.00, 744000.00, 2.00, 160000.00, 1.00, 80000.00, 0.00, 9440000.00, 984000.00, 8456000.00, 'paid', '2024-05-10', '2024-05-25', 8456000.00, 8456000.00, '2024-06-15', 0.00, NULL, 'Rajesh Kumar', 'TK Toll Road Pvt Ltd', 1, NULL, NULL, '2026-06-18 17:50:36', '2026-06-18 17:50:36'),
('RA-002-TKTR0001', 'PRJ-TKTR-000001', 'CON-MAIN-000001', 2, 'RA-02', '2024-05-01', '2025-08-31', 24272874.66, 8000000.00, 16272874.66, 9.00, 9.00, 2184558.72, 2184558.72, 5.00, 1457862.60, 2.00, 325457.49, 1.00, 162728.75, 0.00, 28641992.10, 1946048.84, 26695943.26, 'paid', '2025-09-15', '2025-09-28', 26695943.26, 19281706.25, '2025-11-01', 0.00, NULL, 'Rajesh Kumar', 'TK Toll Road Pvt Ltd', 2, NULL, NULL, '2026-06-18 17:50:36', '2026-06-18 17:50:36'),
('RA-003-TKTR0001', 'PRJ-TKTR-000001', 'CON-MAIN-000001', 3, 'RA-03', '2025-09-21', '2025-10-30', 44209986.97, 24272874.66, 19937112.31, 9.00, 9.00, 3978898.83, 3978898.83, 5.00, 2608389.24, 2.00, 884199.74, 1.00, 442099.87, 0.00, 52167784.63, 3934688.85, 21751390.00, 'certified', '2025-11-11', NULL, 0.00, 0.00, NULL, 0.00, NULL, 'Rajesh Kumar', 'TK Toll Road Pvt Ltd', 3, NULL, NULL, '2026-06-18 17:50:36', '2026-06-18 17:50:36');

-- --------------------------------------------------------

--
-- Table structure for table `ra_bill_items`
--

CREATE TABLE `ra_bill_items` (
  `ra_item_id` char(36) NOT NULL DEFAULT uuid(),
  `ra_bill_id` char(36) NOT NULL,
  `boq_id` char(36) NOT NULL,
  `qty_upto_date` decimal(15,4) DEFAULT 0.0000,
  `qty_upto_previous` decimal(15,4) DEFAULT 0.0000,
  `qty_this_bill` decimal(15,4) DEFAULT 0.0000,
  `amount_upto_date` decimal(18,2) DEFAULT 0.00,
  `amount_upto_previous` decimal(18,2) DEFAULT 0.00,
  `amount_this_bill` decimal(18,2) DEFAULT 0.00,
  `qty_diff_from_boq` decimal(15,4) DEFAULT 0.0000,
  `amount_diff_from_boq` decimal(18,2) DEFAULT 0.00,
  `unit_rate` decimal(15,2) DEFAULT 0.00,
  `is_non_boq` tinyint(1) DEFAULT 0,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ra_bill_items`
--

INSERT INTO `ra_bill_items` (`ra_item_id`, `ra_bill_id`, `boq_id`, `qty_upto_date`, `qty_upto_previous`, `qty_this_bill`, `amount_upto_date`, `amount_upto_previous`, `amount_this_bill`, `qty_diff_from_boq`, `amount_diff_from_boq`, `unit_rate`, `is_non_boq`, `created_at`) VALUES
('1c6dcf28-6b10-11f1-8a1a-8ac748158e89', 'RA-001-TKTR0001', 'BOQ-001-TKTR001', 2.5000, 0.0000, 2.5000, 93750.00, 0.00, 93750.00, 0.0000, 0.00, 37500.00, 0, '2026-06-18 17:50:36'),
('1c6de935-6b10-11f1-8a1a-8ac748158e89', 'RA-001-TKTR0001', 'BOQ-002-TKTR001', 6200.0000, 0.0000, 6200.0000, 1147000.00, 0.00, 1147000.00, 0.0000, 0.00, 185.00, 0, '2026-06-18 17:50:36'),
('1c6deb5e-6b10-11f1-8a1a-8ac748158e89', 'RA-001-TKTR0001', 'BOQ-003-TKTR001', 12000.0000, 0.0000, 12000.0000, 1440000.00, 0.00, 1440000.00, 0.0000, 0.00, 120.00, 0, '2026-06-18 17:50:36'),
('1c6decca-6b10-11f1-8a1a-8ac748158e89', 'RA-001-TKTR0001', 'BOQ-004-TKTR001', 5000.0000, 0.0000, 5000.0000, 1225000.00, 0.00, 1225000.00, 0.0000, 0.00, 245.00, 0, '2026-06-18 17:50:36'),
('1c6dee1f-6b10-11f1-8a1a-8ac748158e89', 'RA-001-TKTR0001', 'BOQ-005-TKTR001', 2000.0000, 0.0000, 2000.0000, 1970000.00, 0.00, 1970000.00, 0.0000, 0.00, 985.00, 0, '2026-06-18 17:50:36'),
('1c6eb556-6b10-11f1-8a1a-8ac748158e89', 'RA-001-TKTR0001', 'BOQ-006-TKTR001', 1000.0000, 0.0000, 1000.0000, 1250000.00, 0.00, 1250000.00, 0.0000, 0.00, 1250.00, 0, '2026-06-18 17:50:36'),
('1c6eb7a2-6b10-11f1-8a1a-8ac748158e89', 'RA-001-TKTR0001', 'BOQ-007-TKTR001', 0.0000, 0.0000, 0.0000, 0.00, 0.00, 0.00, 0.0000, 0.00, 695.00, 0, '2026-06-18 17:50:36'),
('1c6eb910-6b10-11f1-8a1a-8ac748158e89', 'RA-001-TKTR0001', 'BOQ-008-TKTR001', 0.0000, 0.0000, 0.0000, 0.00, 0.00, 0.00, 0.0000, 0.00, 485.00, 0, '2026-06-18 17:50:36'),
('1c6eba6f-6b10-11f1-8a1a-8ac748158e89', 'RA-001-TKTR0001', 'BOQ-015-TKTR001', 1.0000, 0.0000, 1.0000, 850000.00, 0.00, 850000.00, 0.0000, 0.00, 850000.00, 0, '2026-06-18 17:50:36'),
('1c6f110f-6b10-11f1-8a1a-8ac748158e89', 'RA-002-TKTR0001', 'BOQ-001-TKTR001', 2.5000, 2.5000, 0.0000, 93750.00, 93750.00, 0.00, 0.0000, 0.00, 37500.00, 0, '2026-06-18 17:50:36'),
('1c6f2571-6b10-11f1-8a1a-8ac748158e89', 'RA-002-TKTR0001', 'BOQ-002-TKTR001', 14500.0000, 6200.0000, 8300.0000, 2682500.00, 1147000.00, 1535500.00, 0.0000, 0.00, 185.00, 0, '2026-06-18 17:50:36'),
('1c6f2768-6b10-11f1-8a1a-8ac748158e89', 'RA-002-TKTR0001', 'BOQ-003-TKTR001', 38000.0000, 12000.0000, 26000.0000, 4560000.00, 1440000.00, 3120000.00, 0.0000, 0.00, 120.00, 0, '2026-06-18 17:50:36'),
('1c6f28fc-6b10-11f1-8a1a-8ac748158e89', 'RA-002-TKTR0001', 'BOQ-004-TKTR001', 16000.0000, 5000.0000, 11000.0000, 3920000.00, 1225000.00, 2695000.00, 0.0000, 0.00, 245.00, 0, '2026-06-18 17:50:36'),
('1c6f2a38-6b10-11f1-8a1a-8ac748158e89', 'RA-002-TKTR0001', 'BOQ-005-TKTR001', 7500.0000, 2000.0000, 5500.0000, 7387500.00, 1970000.00, 5417500.00, 0.0000, 0.00, 985.00, 0, '2026-06-18 17:50:36'),
('1c6f2b91-6b10-11f1-8a1a-8ac748158e89', 'RA-002-TKTR0001', 'BOQ-006-TKTR001', 5200.0000, 1000.0000, 4200.0000, 6500000.00, 1250000.00, 5250000.00, 0.0000, 0.00, 1250.00, 0, '2026-06-18 17:50:36'),
('1c6f2d02-6b10-11f1-8a1a-8ac748158e89', 'RA-002-TKTR0001', 'BOQ-007-TKTR001', 18000.0000, 0.0000, 18000.0000, 12510000.00, 0.00, 12510000.00, 0.0000, 0.00, 695.00, 0, '2026-06-18 17:50:36'),
('1c6f2e7b-6b10-11f1-8a1a-8ac748158e89', 'RA-002-TKTR0001', 'BOQ-008-TKTR001', 8000.0000, 0.0000, 8000.0000, 3880000.00, 0.00, 3880000.00, 0.0000, 0.00, 485.00, 0, '2026-06-18 17:50:36'),
('1c6f2fc8-6b10-11f1-8a1a-8ac748158e89', 'RA-002-TKTR0001', 'BOQ-015-TKTR001', 1.0000, 1.0000, 0.0000, 850000.00, 850000.00, 0.00, 0.0000, 0.00, 850000.00, 0, '2026-06-18 17:50:36'),
('1c6f6b30-6b10-11f1-8a1a-8ac748158e89', 'RA-003-TKTR0001', 'BOQ-001-TKTR001', 2.5000, 2.5000, 0.0000, 93750.00, 93750.00, 0.00, 0.0000, 0.00, 37500.00, 0, '2026-06-18 17:50:36'),
('1c6f7de3-6b10-11f1-8a1a-8ac748158e89', 'RA-003-TKTR0001', 'BOQ-002-TKTR001', 15200.0000, 14500.0000, 700.0000, 2812000.00, 2682500.00, 129500.00, 0.0000, 0.00, 185.00, 0, '2026-06-18 17:50:36'),
('1c6f7fff-6b10-11f1-8a1a-8ac748158e89', 'RA-003-TKTR0001', 'BOQ-003-TKTR001', 42800.0000, 38000.0000, 4800.0000, 5136000.00, 4560000.00, 576000.00, 0.0000, 0.00, 120.00, 0, '2026-06-18 17:50:36'),
('1c6f81af-6b10-11f1-8a1a-8ac748158e89', 'RA-003-TKTR0001', 'BOQ-004-TKTR001', 17200.0000, 16000.0000, 1200.0000, 4214000.00, 3920000.00, 294000.00, 0.0000, 0.00, 245.00, 0, '2026-06-18 17:50:36'),
('1c6f8358-6b10-11f1-8a1a-8ac748158e89', 'RA-003-TKTR0001', 'BOQ-005-TKTR001', 8750.0000, 7500.0000, 1250.0000, 8618750.00, 7387500.00, 1231250.00, 0.0000, 0.00, 985.00, 0, '2026-06-18 17:50:36'),
('1c6f84f6-6b10-11f1-8a1a-8ac748158e89', 'RA-003-TKTR0001', 'BOQ-006-TKTR001', 6200.0000, 5200.0000, 1000.0000, 7750000.00, 6500000.00, 1250000.00, 0.0000, 0.00, 1250.00, 0, '2026-06-18 17:50:36'),
('1c6f89f0-6b10-11f1-8a1a-8ac748158e89', 'RA-003-TKTR0001', 'BOQ-007-TKTR001', 24500.0000, 18000.0000, 6500.0000, 17027500.00, 12510000.00, 4517500.00, 0.0000, 0.00, 695.00, 0, '2026-06-18 17:50:36'),
('1c6f8c1d-6b10-11f1-8a1a-8ac748158e89', 'RA-003-TKTR0001', 'BOQ-008-TKTR001', 22000.0000, 8000.0000, 14000.0000, 10670000.00, 3880000.00, 6790000.00, 0.0000, 0.00, 485.00, 0, '2026-06-18 17:50:36'),
('1c6f8dc4-6b10-11f1-8a1a-8ac748158e89', 'RA-003-TKTR0001', 'BOQ-009-TKTR001', 1850.0000, 0.0000, 1850.0000, 5272500.00, 0.00, 5272500.00, 0.0000, 0.00, 2850.00, 0, '2026-06-18 17:50:36'),
('1c6f8f3f-6b10-11f1-8a1a-8ac748158e89', 'RA-003-TKTR0001', 'BOQ-010-TKTR001', 8500.0000, 0.0000, 8500.0000, 1572500.00, 0.00, 1572500.00, 0.0000, 0.00, 185.00, 0, '2026-06-18 17:50:36'),
('1c6f90b8-6b10-11f1-8a1a-8ac748158e89', 'RA-003-TKTR0001', 'BOQ-011-TKTR001', 85.0000, 0.0000, 85.0000, 722500.00, 0.00, 722500.00, 0.0000, 0.00, 8500.00, 0, '2026-06-18 17:50:36'),
('1c6f921b-6b10-11f1-8a1a-8ac748158e89', 'RA-003-TKTR0001', 'BOQ-012-TKTR001', 1200.0000, 0.0000, 1200.0000, 2220000.00, 0.00, 2220000.00, 0.0000, 0.00, 1850.00, 0, '2026-06-18 17:50:36'),
('1c6f937e-6b10-11f1-8a1a-8ac748158e89', 'RA-003-TKTR0001', 'BOQ-013-TKTR001', 380.0000, 0.0000, 380.0000, 1596000.00, 0.00, 1596000.00, 0.0000, 0.00, 4200.00, 0, '2026-06-18 17:50:36'),
('1c6f94e6-6b10-11f1-8a1a-8ac748158e89', 'RA-003-TKTR0001', 'BOQ-014-TKTR001', 12.0000, 0.0000, 12.0000, 540000.00, 0.00, 540000.00, 0.0000, 0.00, 45000.00, 0, '2026-06-18 17:50:36'),
('1c6f9661-6b10-11f1-8a1a-8ac748158e89', 'RA-003-TKTR0001', 'BOQ-015-TKTR001', 1.0000, 1.0000, 0.0000, 850000.00, 850000.00, 0.00, 0.0000, 0.00, 850000.00, 0, '2026-06-18 17:50:36');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` char(36) NOT NULL DEFAULT uuid(),
  `organization_id` char(36) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('super_admin','admin','manager','engineer','viewer','investor') NOT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `last_login` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`user_id`, `organization_id`, `name`, `email`, `password_hash`, `role`, `is_active`, `last_login`, `created_at`) VALUES
('00000000-0000-0001-0000-000000000004', '00000000-0000-0000-0000-000000000002', 'Client Viewer', 'viewer@billx.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'viewer', 1, NULL, '2026-06-18 20:38:13'),
('USR-ADMIN-00001', 'ORG-NOTCH-0001', 'Super Admin', 'admin@billx.com', '$2a$10$ko/7Dj0GP8.c7cUb2TelUe1hoZBdzOa0JFuQi7ShmmdCKa3lX2nVa', 'super_admin', 1, '2026-06-18 22:29:09', '2026-06-18 17:50:36'),
('USR-INV-000001', 'ORG-NOTCH-0001', 'Investor User', 'investor@billx.com', '$2a$10$ko/7Dj0GP8.c7cUb2TelUe1hoZBdzOa0JFuQi7ShmmdCKa3lX2nVa', 'investor', 1, NULL, '2026-06-18 17:50:36'),
('USR-MGR-000001', 'ORG-NOTCH-0001', 'Project Manager', 'manager@billx.com', '$2a$10$ko/7Dj0GP8.c7cUb2TelUe1hoZBdzOa0JFuQi7ShmmdCKa3lX2nVa', 'manager', 1, '2026-06-18 22:28:38', '2026-06-18 17:50:36'),
('USR-SUB-000001', 'ORG-KANDHANA001', 'Kandhan Engineer', 'engineer@billx.com', '$2a$10$ko/7Dj0GP8.c7cUb2TelUe1hoZBdzOa0JFuQi7ShmmdCKa3lX2nVa', 'engineer', 1, NULL, '2026-06-18 17:50:36');

-- --------------------------------------------------------

--
-- Stand-in structure for view `v_boq_progress`
-- (See below for the actual view)
--
CREATE TABLE `v_boq_progress` (
`boq_id` char(36)
,`project_id` char(36)
,`contract_id` char(36)
,`item_code` varchar(50)
,`item_number` int(11)
,`description` text
,`unit` varchar(30)
,`planned_quantity` decimal(15,4)
,`unit_rate` decimal(15,2)
,`planned_amount` decimal(18,2)
,`category` varchar(100)
,`is_non_boq` tinyint(1)
,`executed_quantity` decimal(15,4)
,`executed_amount` decimal(18,2)
,`remaining_quantity` decimal(16,4)
,`remaining_amount` decimal(19,2)
,`completion_percent` decimal(21,2)
,`status` varchar(12)
);

-- --------------------------------------------------------

--
-- Stand-in structure for view `v_project_financial_summary`
-- (See below for the actual view)
--
CREATE TABLE `v_project_financial_summary` (
`project_id` char(36)
,`project_name` varchar(300)
,`project_code` varchar(50)
,`contract_value` decimal(18,2)
,`status` enum('planned','ongoing','on_hold','completed','cancelled')
,`total_certified_basic` decimal(40,2)
,`total_gross_amount` decimal(40,2)
,`total_net_payable` decimal(40,2)
,`total_received` decimal(40,2)
,`total_retention` decimal(40,2)
,`total_expenses` decimal(37,2)
,`total_invested` decimal(40,2)
,`net_position` decimal(41,2)
,`total_ra_bills` bigint(21)
);

-- --------------------------------------------------------

--
-- Stand-in structure for view `v_ra_bill_summary`
-- (See below for the actual view)
--
CREATE TABLE `v_ra_bill_summary` (
`ra_bill_id` char(36)
,`project_id` char(36)
,`ra_number` int(11)
,`ra_code` varchar(50)
,`bill_period_from` date
,`bill_period_to` date
,`basic_amount_this_bill` decimal(18,2)
,`basic_amount_upto_date` decimal(18,2)
,`gross_amount` decimal(18,2)
,`net_payable` decimal(18,2)
,`certified_amount` decimal(18,2)
,`payment_received` decimal(18,2)
,`stage` enum('draft','submitted','under_review','certified','paid','partially_paid')
,`pending_payment` decimal(19,2)
,`retention_amount` decimal(18,2)
,`tds_amount` decimal(18,2)
,`labour_cess_amount` decimal(18,2)
,`project_name` varchar(300)
,`project_code` varchar(50)
,`contractor_name` varchar(200)
,`contract_type` enum('main','subcontract')
);

-- --------------------------------------------------------

--
-- Structure for view `v_boq_progress`
--
DROP TABLE IF EXISTS `v_boq_progress`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_boq_progress`  AS SELECT `b`.`boq_id` AS `boq_id`, `b`.`project_id` AS `project_id`, `b`.`contract_id` AS `contract_id`, `b`.`item_code` AS `item_code`, `b`.`item_number` AS `item_number`, `b`.`description` AS `description`, `b`.`unit` AS `unit`, `b`.`planned_quantity` AS `planned_quantity`, `b`.`unit_rate` AS `unit_rate`, `b`.`planned_amount` AS `planned_amount`, `b`.`category` AS `category`, `b`.`is_non_boq` AS `is_non_boq`, coalesce(max(`ri`.`qty_upto_date`),0) AS `executed_quantity`, coalesce(max(`ri`.`amount_upto_date`),0) AS `executed_amount`, `b`.`planned_quantity`- coalesce(max(`ri`.`qty_upto_date`),0) AS `remaining_quantity`, `b`.`planned_amount`- coalesce(max(`ri`.`amount_upto_date`),0) AS `remaining_amount`, CASE WHEN `b`.`planned_quantity` > 0 THEN round(coalesce(max(`ri`.`qty_upto_date`),0) / `b`.`planned_quantity` * 100,2) ELSE 0 END AS `completion_percent`, CASE WHEN coalesce(max(`ri`.`qty_upto_date`),0) = 0 THEN 'Not Started' WHEN `b`.`planned_quantity` > 0 AND coalesce(max(`ri`.`qty_upto_date`),0) >= `b`.`planned_quantity` THEN 'Completed' WHEN `b`.`planned_quantity` > 0 AND coalesce(max(`ri`.`qty_upto_date`),0) / `b`.`planned_quantity` > 1 THEN 'Exceeded BOQ' ELSE 'In Progress' END AS `status` FROM (`boq_items` `b` left join `ra_bill_items` `ri` on(`ri`.`boq_id` = `b`.`boq_id`)) GROUP BY `b`.`boq_id`, `b`.`project_id`, `b`.`contract_id`, `b`.`item_code`, `b`.`item_number`, `b`.`description`, `b`.`unit`, `b`.`planned_quantity`, `b`.`unit_rate`, `b`.`planned_amount`, `b`.`category`, `b`.`is_non_boq` ;

-- --------------------------------------------------------

--
-- Structure for view `v_project_financial_summary`
--
DROP TABLE IF EXISTS `v_project_financial_summary`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_project_financial_summary`  AS SELECT `p`.`project_id` AS `project_id`, `p`.`project_name` AS `project_name`, `p`.`project_code` AS `project_code`, `p`.`contract_value` AS `contract_value`, `p`.`status` AS `status`, coalesce(sum(distinct `r`.`basic_amount_upto_date`),0) AS `total_certified_basic`, coalesce(sum(distinct `r`.`gross_amount`),0) AS `total_gross_amount`, coalesce(sum(distinct `r`.`net_payable`),0) AS `total_net_payable`, coalesce(sum(distinct `r`.`payment_received`),0) AS `total_received`, coalesce(sum(distinct `r`.`retention_amount`),0) AS `total_retention`, coalesce(sum(`e`.`amount`),0) AS `total_expenses`, coalesce(sum(`i`.`amount`),0) AS `total_invested`, coalesce(sum(distinct `r`.`payment_received`),0) - coalesce(sum(`e`.`amount`),0) AS `net_position`, count(distinct `r`.`ra_bill_id`) AS `total_ra_bills` FROM (((`projects` `p` left join `ra_bills` `r` on(`r`.`project_id` = `p`.`project_id`)) left join `project_expenses` `e` on(`e`.`project_id` = `p`.`project_id`)) left join `investments` `i` on(`i`.`project_id` = `p`.`project_id`)) GROUP BY `p`.`project_id`, `p`.`project_name`, `p`.`project_code`, `p`.`contract_value`, `p`.`status` ;

-- --------------------------------------------------------

--
-- Structure for view `v_ra_bill_summary`
--
DROP TABLE IF EXISTS `v_ra_bill_summary`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_ra_bill_summary`  AS SELECT `r`.`ra_bill_id` AS `ra_bill_id`, `r`.`project_id` AS `project_id`, `r`.`ra_number` AS `ra_number`, `r`.`ra_code` AS `ra_code`, `r`.`bill_period_from` AS `bill_period_from`, `r`.`bill_period_to` AS `bill_period_to`, `r`.`basic_amount_this_bill` AS `basic_amount_this_bill`, `r`.`basic_amount_upto_date` AS `basic_amount_upto_date`, `r`.`gross_amount` AS `gross_amount`, `r`.`net_payable` AS `net_payable`, `r`.`certified_amount` AS `certified_amount`, `r`.`payment_received` AS `payment_received`, `r`.`stage` AS `stage`, `r`.`certified_amount`- `r`.`payment_received` AS `pending_payment`, `r`.`retention_amount` AS `retention_amount`, `r`.`tds_amount` AS `tds_amount`, `r`.`labour_cess_amount` AS `labour_cess_amount`, `p`.`project_name` AS `project_name`, `p`.`project_code` AS `project_code`, `o`.`org_name` AS `contractor_name`, `pc`.`contract_type` AS `contract_type` FROM (((`ra_bills` `r` join `projects` `p` on(`r`.`project_id` = `p`.`project_id`)) join `project_contracts` `pc` on(`r`.`contract_id` = `pc`.`contract_id`)) join `organizations` `o` on(`pc`.`organization_id` = `o`.`organization_id`)) ;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `boq_allocations`
--
ALTER TABLE `boq_allocations`
  ADD PRIMARY KEY (`allocation_id`),
  ADD KEY `idx_alloc_boq` (`boq_id`),
  ADD KEY `idx_alloc_org` (`organization_id`);

--
-- Indexes for table `boq_items`
--
ALTER TABLE `boq_items`
  ADD PRIMARY KEY (`boq_id`),
  ADD UNIQUE KEY `uq_boq_item` (`project_id`,`item_code`),
  ADD KEY `idx_boq_project` (`project_id`),
  ADD KEY `idx_boq_contract` (`contract_id`);

--
-- Indexes for table `excel_imports`
--
ALTER TABLE `excel_imports`
  ADD PRIMARY KEY (`import_id`),
  ADD KEY `fk_import_project` (`project_id`),
  ADD KEY `fk_import_contract` (`contract_id`);

--
-- Indexes for table `investments`
--
ALTER TABLE `investments`
  ADD PRIMARY KEY (`investment_id`),
  ADD KEY `fk_invest_project` (`project_id`),
  ADD KEY `fk_invest_investor` (`investor_id`);

--
-- Indexes for table `investors`
--
ALTER TABLE `investors`
  ADD PRIMARY KEY (`investor_id`),
  ADD KEY `fk_investor_user` (`user_id`);

--
-- Indexes for table `measurements`
--
ALTER TABLE `measurements`
  ADD PRIMARY KEY (`measurement_id`),
  ADD KEY `fk_meas_bill` (`ra_bill_id`),
  ADD KEY `idx_meas_item` (`ra_item_id`),
  ADD KEY `idx_meas_boq` (`boq_id`),
  ADD KEY `idx_meas_ipc` (`ipc_number`);

--
-- Indexes for table `organizations`
--
ALTER TABLE `organizations`
  ADD PRIMARY KEY (`organization_id`);

--
-- Indexes for table `projects`
--
ALTER TABLE `projects`
  ADD PRIMARY KEY (`project_id`),
  ADD UNIQUE KEY `project_code` (`project_code`),
  ADD KEY `fk_projects_user` (`created_by`);

--
-- Indexes for table `project_contracts`
--
ALTER TABLE `project_contracts`
  ADD PRIMARY KEY (`contract_id`),
  ADD KEY `fk_contracts_org` (`organization_id`),
  ADD KEY `idx_contracts_project` (`project_id`,`organization_id`),
  ADD KEY `idx_contracts_parent` (`parent_contract_id`);

--
-- Indexes for table `project_expenses`
--
ALTER TABLE `project_expenses`
  ADD PRIMARY KEY (`expense_id`),
  ADD KEY `fk_expense_project` (`project_id`),
  ADD KEY `fk_expense_contract` (`contract_id`);

--
-- Indexes for table `ra_bills`
--
ALTER TABLE `ra_bills`
  ADD PRIMARY KEY (`ra_bill_id`),
  ADD UNIQUE KEY `uq_rabill` (`project_id`,`contract_id`,`ra_number`),
  ADD KEY `fk_rabill_contract` (`contract_id`),
  ADD KEY `idx_rabill_project` (`project_id`),
  ADD KEY `idx_rabill_stage` (`stage`);

--
-- Indexes for table `ra_bill_items`
--
ALTER TABLE `ra_bill_items`
  ADD PRIMARY KEY (`ra_item_id`),
  ADD KEY `idx_rabi_bill` (`ra_bill_id`),
  ADD KEY `idx_rabi_boq` (`boq_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `fk_users_org` (`organization_id`);

--
-- Constraints for dumped tables
--

--
-- Constraints for table `boq_allocations`
--
ALTER TABLE `boq_allocations`
  ADD CONSTRAINT `fk_alloc_boq` FOREIGN KEY (`boq_id`) REFERENCES `boq_items` (`boq_id`),
  ADD CONSTRAINT `fk_alloc_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`organization_id`);

--
-- Constraints for table `boq_items`
--
ALTER TABLE `boq_items`
  ADD CONSTRAINT `fk_boq_contract` FOREIGN KEY (`contract_id`) REFERENCES `project_contracts` (`contract_id`),
  ADD CONSTRAINT `fk_boq_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`project_id`);

--
-- Constraints for table `excel_imports`
--
ALTER TABLE `excel_imports`
  ADD CONSTRAINT `fk_import_contract` FOREIGN KEY (`contract_id`) REFERENCES `project_contracts` (`contract_id`),
  ADD CONSTRAINT `fk_import_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`project_id`);

--
-- Constraints for table `investments`
--
ALTER TABLE `investments`
  ADD CONSTRAINT `fk_invest_investor` FOREIGN KEY (`investor_id`) REFERENCES `investors` (`investor_id`),
  ADD CONSTRAINT `fk_invest_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`project_id`);

--
-- Constraints for table `investors`
--
ALTER TABLE `investors`
  ADD CONSTRAINT `fk_investor_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`);

--
-- Constraints for table `measurements`
--
ALTER TABLE `measurements`
  ADD CONSTRAINT `fk_meas_bill` FOREIGN KEY (`ra_bill_id`) REFERENCES `ra_bills` (`ra_bill_id`),
  ADD CONSTRAINT `fk_meas_boq` FOREIGN KEY (`boq_id`) REFERENCES `boq_items` (`boq_id`),
  ADD CONSTRAINT `fk_meas_item` FOREIGN KEY (`ra_item_id`) REFERENCES `ra_bill_items` (`ra_item_id`);

--
-- Constraints for table `projects`
--
ALTER TABLE `projects`
  ADD CONSTRAINT `fk_projects_user` FOREIGN KEY (`created_by`) REFERENCES `users` (`user_id`);

--
-- Constraints for table `project_contracts`
--
ALTER TABLE `project_contracts`
  ADD CONSTRAINT `fk_contracts_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`organization_id`),
  ADD CONSTRAINT `fk_contracts_parent` FOREIGN KEY (`parent_contract_id`) REFERENCES `project_contracts` (`contract_id`),
  ADD CONSTRAINT `fk_contracts_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`project_id`);

--
-- Constraints for table `project_expenses`
--
ALTER TABLE `project_expenses`
  ADD CONSTRAINT `fk_expense_contract` FOREIGN KEY (`contract_id`) REFERENCES `project_contracts` (`contract_id`),
  ADD CONSTRAINT `fk_expense_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`project_id`);

--
-- Constraints for table `ra_bills`
--
ALTER TABLE `ra_bills`
  ADD CONSTRAINT `fk_rabill_contract` FOREIGN KEY (`contract_id`) REFERENCES `project_contracts` (`contract_id`),
  ADD CONSTRAINT `fk_rabill_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`project_id`);

--
-- Constraints for table `ra_bill_items`
--
ALTER TABLE `ra_bill_items`
  ADD CONSTRAINT `fk_rabi_bill` FOREIGN KEY (`ra_bill_id`) REFERENCES `ra_bills` (`ra_bill_id`),
  ADD CONSTRAINT `fk_rabi_boq` FOREIGN KEY (`boq_id`) REFERENCES `boq_items` (`boq_id`);

--
-- Constraints for table `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `fk_users_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`organization_id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
