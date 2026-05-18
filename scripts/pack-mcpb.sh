#!/usr/bin/env bash
# Build the MCPB bundle (.mcpb file) for one-click install in Claude Desktop and Smithery.
#
# Produces: mcp-server/build/actalumen-<version>.mcpb
#
# Why a staging dir: `mcpb pack` zips everything in the working directory, so we
# build a clean copy with only production dependencies — no devDeps, no tests,
# no .git, no source maps.
set -euo pipefail

cd "$(dirname "$0")/.."

VERSION="$(node -p "require('./manifest.json').version")"
PKG_VERSION="$(node -p "require('./package.json').version")"

if [[ "${VERSION}" != "${PKG_VERSION}" ]]; then
  echo "✗ Version mismatch: manifest.json=${VERSION}, package.json=${PKG_VERSION}"
  echo "  Bump both before packing."
  exit 1
fi

STAGING=".mcpb-staging"
OUT_DIR="build"
OUT_FILE="${OUT_DIR}/actalumen-${VERSION}.mcpb"

echo "→ Building TypeScript..."
npm run build

echo "→ Cleaning staging dir..."
rm -rf "${STAGING}" "${OUT_DIR}"
mkdir -p "${STAGING}" "${OUT_DIR}"

echo "→ Staging files..."
cp -R dist "${STAGING}/dist"
cp manifest.json "${STAGING}/"
cp package.json "${STAGING}/"
cp package-lock.json "${STAGING}/"
cp README.md "${STAGING}/" 2>/dev/null || true

echo "→ Installing production deps in staging..."
( cd "${STAGING}" && npm install --omit=dev --ignore-scripts --no-audit --no-fund --silent )

echo "→ Packing .mcpb..."
npx -y @anthropic-ai/mcpb pack "${STAGING}" "${OUT_FILE}"

echo "→ Cleaning up staging..."
rm -rf "${STAGING}"

SIZE="$(du -h "${OUT_FILE}" | cut -f1)"
echo
echo "✓ Built ${OUT_FILE} (${SIZE})"
echo
echo "Test locally: double-click ${OUT_FILE} in Finder — Claude Desktop will install it."
echo "Upload to Smithery: https://smithery.ai/publish → Local (MCPB Bundle)"
