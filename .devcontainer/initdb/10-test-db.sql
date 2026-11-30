-- Runs once, when the database volume is first created.
-- pytest uses its own database so tests never touch development data.
CREATE DATABASE vfsb_test OWNER vfsb;
