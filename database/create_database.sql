-- Création du rôle applicatif et de la base (à exécuter avec le superuser postgres)
-- OU utiliser : .\setup-database.ps1 -DbPassword "<mot_de_passe_postgres>"

CREATE ROLE cafe LOGIN PASSWORD 'cafe';
CREATE DATABASE cafe_salon_the OWNER cafe;
