#!/usr/bin/env bash
# Publish @actalumen/mcp-server to npm.
#
# Prerequisites (do these once, manually):
#   1. npm login                       — auth with the @actalumen org account
#   2. Create org at https://www.npmjs.com/org/create (name: actalumen, plan: Free)
#
# Then run this script from the mcp-server directory:
#   ./scripts/publish.sh
#
# What it does:
#   - Confirms you're logged in as a user with publish rights
#   - Bumps the version (you pick patch/minor/major)
#   - Runs the full build + test gate
#   - Shows you exactly what would be published (npm pack --dry-run)
#   - Requires explicit confirmation before publishing
#
set -euo pipefail

cd "$(dirname "$0")/.."

PKG_NAME="$(node -p "require('./package.json').name")"
CURRENT_VERSION="$(node -p "require('./package.json').version")"

echo "═══════════════════════════════════════════════════════════"
echo "  Publishing ${PKG_NAME}"
echo "  Current version: ${CURRENT_VERSION}"
echo "═══════════════════════════════════════════════════════════"
echo

# --- 1. Auth check ---------------------------------------------------------
echo "→ Checking npm auth..."
if ! NPM_USER="$(npm whoami 2>/dev/null)"; then
  echo "✗ Not logged in to npm. Run 'npm login' first."
  exit 1
fi
echo "  Logged in as: ${NPM_USER}"
echo

# --- 2. Clean working tree -------------------------------------------------
if [[ -n "$(git status --porcelain -- . 2>/dev/null)" ]]; then
  echo "⚠ Uncommitted changes in mcp-server/. Continue anyway? (y/N)"
  read -r ans
  [[ "${ans}" =~ ^[Yy]$ ]] || { echo "Aborted."; exit 1; }
fi

# --- 3. Version bump -------------------------------------------------------
echo "→ Bump version from ${CURRENT_VERSION}? (patch/minor/major/skip)"
read -r BUMP
case "${BUMP}" in
  patch|minor|major)
    npm version "${BUMP}" --no-git-tag-version >/dev/null
    NEW_VERSION="$(node -p "require('./package.json').version")"
    echo "  Bumped to ${NEW_VERSION}"
    ;;
  skip|"")
    NEW_VERSION="${CURRENT_VERSION}"
    echo "  Keeping ${NEW_VERSION}"
    ;;
  *)
    echo "✗ Invalid choice: ${BUMP}"
    exit 1
    ;;
esac
echo

# --- 4. Build + test gate --------------------------------------------------
echo "→ Building..."
npm run build
echo "→ Running tests..."
npm test
echo

# Keep manifest.json version in sync with package.json
node -e "const p=require('./package.json'); const m=require('./manifest.json'); if(p.version!==m.version){ const fs=require('fs'); m.version=p.version; fs.writeFileSync('./manifest.json', JSON.stringify(m,null,2)+'\n'); console.log('  Synced manifest.json to '+p.version); }"

# --- 5. Show what will be published ----------------------------------------
echo "→ Files that would be published:"
npm pack --dry-run 2>&1 | grep -E "^npm notice " | sed 's/^npm notice /    /'
echo

# --- 6. Final confirmation -------------------------------------------------
echo "═══════════════════════════════════════════════════════════"
echo "  Ready to publish ${PKG_NAME}@${NEW_VERSION} as ${NPM_USER}"
echo "  This is PUBLIC and IRREVERSIBLE for this version number."
echo "═══════════════════════════════════════════════════════════"
echo "Type 'publish' to proceed, anything else to abort:"
read -r CONFIRM
if [[ "${CONFIRM}" != "publish" ]]; then
  echo "Aborted. No publish performed."
  exit 0
fi

# --- 7. Publish ------------------------------------------------------------
npm publish --access public

echo
echo "✓ Published ${PKG_NAME}@${NEW_VERSION}"
echo

# --- 8. Build the .mcpb bundle for Smithery + Claude Desktop ---------------
echo "→ Building .mcpb bundle..."
npm run pack:mcpb

echo
echo "Smoke test the npm package:"
echo "  ACTALUMEN_API_KEY=ak_live_... npx -y ${PKG_NAME}@${NEW_VERSION} --health"
echo
echo "Next steps:"
echo "  1. Tag the release: git tag mcp-server-v${NEW_VERSION} && git push origin mcp-server-v${NEW_VERSION}"
echo "  2. Upload build/actalumen-${NEW_VERSION}.mcpb to:"
echo "     - Smithery: https://smithery.ai/publish (choose Local / MCPB Bundle)"
echo "     - GitHub Release attached to the tag above"
