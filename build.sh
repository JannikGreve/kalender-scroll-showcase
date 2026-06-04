#!/usr/bin/env bash
#
# build.sh – Lokaler Build für die Kalender-Landingpage.
# Prüft die Umgebung, installiert Abhängigkeiten bei Bedarf und baut das Projekt.
#
# Nutzung:
#   ./build.sh            # Format-Check + Typecheck + Production-Build
#   ./build.sh --preview  # zusätzlich danach den Preview-Server starten
#   ./build.sh --clean    # node_modules + Lockfile vorher löschen, frisch installieren
#
set -euo pipefail

# In das Verzeichnis dieses Scripts wechseln (egal von wo aufgerufen)
cd "$(dirname "$0")"

# Farben
BLUE="\033[1;34m"; GREEN="\033[1;32m"; RED="\033[1;31m"; RESET="\033[0m"
step() { echo -e "\n${BLUE}▶ $1${RESET}"; }
ok()   { echo -e "${GREEN}✓ $1${RESET}"; }
warn() { echo -e "${YELLOW}! $1${RESET}"; }
fail() { echo -e "${RED}✗ $1${RESET}" >&2; exit 1; }
YELLOW="\033[1;33m"

CLEAN=0
PREVIEW=0
for arg in "$@"; do
  case "$arg" in
    --clean) CLEAN=1 ;;
    --preview) PREVIEW=1 ;;
  esac
done

install_deps() {
  if [ -f package-lock.json ]; then
    npm ci || npm install
  else
    npm install
  fi
}

# 1) Node prüfen
step "Umgebung prüfen"
command -v node >/dev/null 2>&1 || fail "Node.js ist nicht installiert. Bitte Node 18+ installieren."
NODE_MAJOR="$(node -v | sed 's/v\([0-9]*\).*/\1/')"
[ "$NODE_MAJOR" -ge 18 ] || fail "Node 18+ benötigt (gefunden: $(node -v))."
ok "Node $(node -v) / npm $(npm -v)"

# 2) Abhängigkeiten installieren
step "Abhängigkeiten"
if [ "$CLEAN" -eq 1 ]; then
  warn "--clean: entferne node_modules + package-lock.json"
  rm -rf node_modules package-lock.json
fi
if [ ! -d node_modules ]; then
  install_deps
  ok "Abhängigkeiten installiert"
else
  ok "node_modules vorhanden – Installation übersprungen (--clean erzwingt neu)"
fi

# 3) Format-Check
step "Format-Check (Prettier)"
npm run format:check || fail "Formatierung fehlerhaft. Mit 'npm run format' beheben."
ok "Formatierung in Ordnung"

# 4) Typecheck + Build (mit Auto-Recovery beim npm-Bug zu optionalen Deps)
step "Typecheck + Production-Build (Astro)"
BUILD_LOG="$(mktemp)"
if ! npm run build 2>&1 | tee "$BUILD_LOG"; then
  if grep -qE "Cannot find module @rollup/rollup-|Cannot find module @esbuild/|npm has a bug related to optional dependencies" "$BUILD_LOG"; then
    warn "Plattform-Binary fehlt (bekannter npm-Bug). Neuinstallation und erneuter Versuch …"
    rm -rf node_modules package-lock.json
    install_deps
    npm run build || { rm -f "$BUILD_LOG"; fail "Build auch nach Neuinstallation fehlgeschlagen."; }
  else
    rm -f "$BUILD_LOG"
    fail "Build fehlgeschlagen."
  fi
fi
rm -f "$BUILD_LOG"
ok "Build erfolgreich → ./dist"

echo -e "\n${GREEN}Fertig.${RESET} Statisches Output liegt in ./dist"

# 5) Optionaler Preview
if [ "$PREVIEW" -eq 1 ]; then
  step "Preview-Server starten"
  npm run preview
fi
