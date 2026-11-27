#!/usr/bin/env bash
set -euo pipefail

# Build the documentation/marketing site (website/) for a CI host such as
# Cloudflare Workers. Mirrors upstream @opentf/afw `scripts/build-site.sh`.
#
# `esdev` is NOT an npm package: the npm `esdev@0.1.x` is unrelated; the
# ES-Runtime esdev (0.30+) is a native binary installed by ES-Runtime's
# installer. `@opentf/esdev-plugin-afw` + `@opentf/afw-cli` are only plugins.
repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
installer="$(mktemp)"
trap 'rm -f "$installer"' EXIT

# Pin the toolchain used by automated builds; ESDEV_VERSION can override it.
# 0.30 or later: website/esdev.json writes `outDir` (0.29) and `dev.servers` (0.30).
curl -fsSL https://raw.githubusercontent.com/Open-Tech-Foundation/ES-Runtime/main/install.sh -o "$installer"
ESDEV_VERSION="${ESDEV_VERSION:-0.30.0}" bash "$installer" --only=esdev

install_prefix="${ES_RUNTIME_INSTALL:-${ESRUN_INSTALL:-$HOME/.es-runtime}}"
export PATH="$install_prefix/bin:$PATH"

pnpm --dir "$repo_root/website" install --frozen-lockfile
cd -- "$repo_root/website"
esdev build
