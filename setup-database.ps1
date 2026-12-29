<#
.SYNOPSIS
    Crée l'utilisateur et la base PostgreSQL cafe_salon_the pour le Café & Salon de Thé.
    Le schéma et les données de démonstration sont appliqués automatiquement par Flyway
    au premier démarrage du backend.

.EXAMPLE
    .\setup-database.ps1 -DbPassword "mot_de_passe_postgres"
.EXAMPLE
    $env:DB_PASSWORD = "mot_de_passe_postgres"; .\setup-database.ps1
.EXAMPLE
    .\setup-database.ps1 -DbUser postgres -DbPassword "mot_de_passe_postgres" -AppPassword "cafe"
#>
param(
    [string] $DbHost = '127.0.0.1',
    [string] $DbPort = '5432',
    [string] $DbUser = 'postgres',
    [string] $DbName = 'cafe_salon_the',
    [string] $AppUser = 'cafe',
    [string] $AppPassword = 'cafe',
    [string] $DbPassword = $env:DB_PASSWORD
)

$ErrorActionPreference = 'Stop'

$psql = (Get-Command psql -ErrorAction SilentlyContinue).Source
if (-not $psql) {
    $candidates = Get-ChildItem 'C:\Program Files\PostgreSQL' -Filter 'psql.exe' -Recurse -ErrorAction SilentlyContinue |
        Select-Object -ExpandProperty FullName
    if ($candidates) { $psql = $candidates | Select-Object -First 1 }
}
if (-not $psql) {
    throw "psql introuvable. Installez PostgreSQL (14+) ou ajoutez son dossier 'bin' au PATH."
}

if (-not $DbPassword) {
    $secure = Read-Host "Mot de passe PostgreSQL pour l'utilisateur '$DbUser'" -AsSecureString
    $DbPassword = [System.Net.NetworkCredential]::new('', $secure).Password
}

$env:PGPASSWORD = $DbPassword
try {
    $test = & $psql -h $DbHost -p $DbPort -U $DbUser -d postgres -tAc 'SELECT 1' 2>&1
    if ($LASTEXITCODE -ne 0 -or $test -ne '1') {
        throw "Connexion impossible à PostgreSQL ($DbUser@$DbHost`:$DbPort) : $test`n" +
              "Renseignez le mot de passe du compte superuser postgres via -DbPassword ou `$env:DB_PASSWORD."
    }

    $canCreateDb = & $psql -h $DbHost -p $DbPort -U $DbUser -d postgres -tAc 'SELECT rolcreatedb OR rolsuper FROM pg_roles WHERE rolname = current_user'
    $exists = & $psql -h $DbHost -p $DbPort -U $DbUser -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname = '$DbName'"

    if ($exists -ne '1' -and $canCreateDb -ne 't') {
        throw "Le rôle '$DbUser' n'a pas le droit de créer une base de données.`n" +
              "Relancez avec le compte superuser : .\setup-database.ps1 -DbUser postgres -DbPassword '<mot_de_passe_postgres>'"
    }

    $roleExists = & $psql -h $DbHost -p $DbPort -U $DbUser -d postgres -tAc "SELECT 1 FROM pg_roles WHERE rolname = '$AppUser'"
    if ($roleExists -ne '1') {
        if ($canCreateDb -ne 't') {
            throw "Le rôle applicatif '$AppUser' n'existe pas et '$DbUser' ne peut pas le créer.`n" +
                  "Relancez avec le compte superuser : .\setup-database.ps1 -DbUser postgres -DbPassword '<mot_de_passe_postgres>'"
        }
        & $psql -h $DbHost -p $DbPort -U $DbUser -d postgres -c "CREATE ROLE $AppUser LOGIN PASSWORD '$AppPassword';" | Out-Null
        Write-Host "Rôle '$AppUser' créé." -ForegroundColor Green
    } else {
        Write-Host "Rôle '$AppUser' existe déjà." -ForegroundColor Green
    }

    if ($exists -eq '1') {
        Write-Host "La base '$DbName' existe déjà." -ForegroundColor Green
    } else {
        & $psql -h $DbHost -p $DbPort -U $DbUser -d postgres -c "CREATE DATABASE $DbName OWNER $AppUser;" | Out-Null
        Write-Host "Base '$DbName' créée." -ForegroundColor Green
    }

    Write-Host ''
    Write-Host 'Base prête. Démarrez maintenant le backend puis le frontend :' -ForegroundColor Cyan
    Write-Host "  `$env:DB_PASSWORD = '$($AppPassword -replace "'","''")'" -ForegroundColor White
    Write-Host '  cd backend; .\mvnw.cmd spring-boot:run      (API : http://localhost:8080)' -ForegroundColor White
    Write-Host '  cd frontend; npm start                       (Site : http://localhost:4200)' -ForegroundColor White
    Write-Host ''
    Write-Host 'Flyway appliquera automatiquement V1__init_schema.sql et V2__seed_data.sql au démarrage.' -ForegroundColor DarkGray
}
finally {
    Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
}
