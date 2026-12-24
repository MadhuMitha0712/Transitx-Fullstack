-- =============================================================================
-- TransitX - Optional Demonstration Seed Data
-- Note: The Spring Boot backend's DataInitializer automatically seeds this
-- realistic dataset with real BCrypt password hashes on first startup if the
-- database is empty.
--
-- Default Demo Credentials (seeded by DataInitializer):
--   Admin   : admin@transitx.edu    / Admin@123
--   Staff   : staff1@transitx.edu   / Staff@123
--   Staff 2 : staff2@transitx.edu   / Staff@123
--   Driver  : driver1@transitx.edu  / Driver@123
--   Driver 2: driver2@transitx.edu  / Driver@123
--   Student : arjun@transitx.edu    / Student@123
--   Student : priya@transitx.edu    / Student@123
--   Student : rohan@transitx.edu    / Student@123
--   Student : sneha@transitx.edu    / Student@123
--   Student : karthik@transitx.edu  / Student@123
--
-- If you want to seed manually via SQL before starting Spring Boot, ensure
-- password hashes are generated with BCrypt (cost factor 10).
-- Starting the Spring Boot backend once will populate transitx_db cleanly.
-- =============================================================================

USE transitx_db;

-- Verify tables exist after running schema.sql
SELECT table_name, table_rows
FROM information_schema.tables
WHERE table_schema = 'transitx_db'
ORDER BY table_name;
