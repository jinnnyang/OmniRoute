#!/usr/bin/env node

/**
 * tls-client-node postinstall repair (#7802).
 *
 * tls-client-node's own postinstall.js fetches a platform-specific native
 * binary (.so/.dylib/.dll) from the bogdanfinn/tls-client GitHub Releases
 * API. That script is blocked by `npm ci --ignore-scripts` (the Dockerfile
 * builder stage runs with scripts disabled for supply-chain hygiene) and,
 * even when it does run, silently no-ops on a rate-limited/failed GitHub API
 * call instead of raising — so `node_modules/tls-client-node/bin/` can end
 * up empty with no visible signal until the first live request throws
 * TlsClientUnavailableError (chatgpt-web/claude-web/grok-web/lmarena/
 * perplexity-web all share this transport).
 *
 * This module:
 *   1. Copies an already-fetched root `bin/` into the standalone
 *      `dist/node_modules/tls-client-node/bin/` bundle (same pattern as
 *      fixWreqJsBinary), so the published npm package works even though its
 *      own `files` allowlist never ships the binary.
 *   2. When the root `bin/` is empty (--ignore-scripts blocked it, or a
 *      transient GitHub rate-limit ate the first attempt), retries the
 *      module's own postinstall.js with exponential backoff instead of
 *      giving up on the first failure.
 *
 * Best-effort throughout: a failure here never throws out of postinstall.mjs
 * — it only warns, matching the other fix*Binary() steps. The runtime layer
 * (perplexityTlsClient.ts and its 4 siblings) already surfaces a clear
 * TlsClientUnavailableError pointing at the missing binary, so an operator
 * who hits a still-empty bin/ after this repair gets an actionable message
 * rather than an opaque crash.
 */

import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const DEFAULT_RETRY_DELAYS_MS = [1_000, 3_000, 8_000];

function hasAnyFile(dir) {
  if (!existsSync(dir)) return false;
  try {
    return readdirSync(dir).length > 0;
  } catch {
    return false;
  }
}

function copyBinDir(sourceDir, destDir) {
  mkdirSync(destDir, { recursive: true });
  for (const file of readdirSync(sourceDir)) {
    copyFileSync(join(sourceDir, file), join(destDir, file));
  }
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Re-run tls-client-node's own postinstall.js in-process, retrying with
 * backoff when the attempt leaves `bin/` empty (covers transient GitHub API
 * rate-limiting — the upstream script itself never throws on failure, it
 * only warns, so "still empty after running it" is the only failure signal
 * available).
 */
const RELEASE_LATEST_URL = "https://github.com/bogdanfinn/tls-client/releases/latest";
const RELEASE_DOWNLOAD_BASE = "https://github.com/bogdanfinn/tls-client/releases/download";

/** Mirrors tls-client-node's own asset naming (its postinstall.js map). */
function releaseAssetName(version, platform = process.platform, arch = process.arch) {
  const table = {
    "darwin/arm64": ["tls-client-darwin-arm64-", ".dylib"],
    "darwin/x64": ["tls-client-darwin-amd64-", ".dylib"],
    "linux/x64": ["tls-client-linux-ubuntu-amd64-", ".so"],
    "linux/arm64": ["tls-client-linux-arm64-", ".so"],
    "win32/x64": ["tls-client-windows-64-", ".dll"],
    "win32/ia32": ["tls-client-windows-32-", ".dll"],
  };
  const entry = table[`${platform}/${arch}`];
  return entry ? `${entry[0]}${version}${entry[1]}` : null;
}

/**
 * Fetch the binary without touching api.github.com.
 *
 * tls-client-node's postinstall resolves the latest release through the GitHub
 * REST API, which allows only 60 unauthenticated calls per hour per IP — shared
 * CI runners exhaust that within minutes, so every build then fails with an
 * empty bin/. The public release pages are not API-rated: the /releases/latest
 * redirect carries the tag, and the asset downloads straight from
 * /releases/download/<tag>/<asset>.
 */
async function downloadViaReleasePage(binDir, log) {
  const requested = (process.env.TLS_CLIENT_VERSION || "").replace(/^v/i, "");
  let version = requested;

  try {
    if (!version) {
      const res = await fetch(RELEASE_LATEST_URL, {
        redirect: "manual",
        headers: { "User-Agent": "omniroute-build" },
      });
      const location = res.headers.get("location") ?? "";
      const match = location.match(/\/releases\/tag\/v?([0-9][^/]*)$/);
      if (!match) return false;
      version = match[1];
    }

    const asset = releaseAssetName(version);
    if (!asset) return false;

    const res = await fetch(`${RELEASE_DOWNLOAD_BASE}/v${version}/${asset}`, {
      headers: { "User-Agent": "omniroute-build" },
    });
    if (!res.ok) return false;

    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.length === 0) return false;

    mkdirSync(binDir, { recursive: true });
    writeFileSync(join(binDir, asset), bytes, { mode: 0o755 });
    log(`  ⬇️  tls-client-node ${asset} (v${version}) downloaded from the release page.`);
    return true;
  } catch (err) {
    log(`  ⚠️  tls-client-node release-page download failed: ${err.message}`);
    return false;
  }
}

async function downloadWithRetry(rootTlsClientDir, retryDelaysMs, log) {
  const postinstallScript = join(rootTlsClientDir, "scripts", "postinstall.js");
  const binDir = join(rootTlsClientDir, "bin");
  if (!existsSync(postinstallScript)) return false;

  for (let attempt = 0; attempt <= retryDelaysMs.length; attempt++) {
    if (attempt > 0) {
      log(
        `  ⏳ tls-client-node native binary still missing — retrying download ` +
          `(attempt ${attempt + 1}/${retryDelaysMs.length + 1}) after rate-limit/backoff...`
      );
      await sleep(retryDelaysMs[attempt - 1]);
    }

    try {
      const { execFileSync } = await import("node:child_process");
      execFileSync(process.execPath, [postinstallScript], {
        cwd: rootTlsClientDir,
        stdio: "pipe",
        timeout: 30_000,
      });
    } catch (err) {
      log(`  ⚠️  tls-client-node postinstall attempt failed: ${err.message.split("\n")[0]}`);
    }

    if (hasAnyFile(binDir)) return true;
  }

  return false;
}

/**
 * @param {object} opts
 * @param {string} opts.rootDir - repo root
 * @param {(msg: string) => void} [opts.log]
 * @param {number[]} [opts.retryDelaysMs] - override for tests (avoid real sleeps)
 */
export async function fixTlsClientNodeBinary({
  rootDir,
  log = (m) => console.log(m),
  retryDelaysMs = DEFAULT_RETRY_DELAYS_MS,
  // Injectable so tests can keep the release-page download out of a simulated
  // permanent failure (it would perform real network I/O).
  downloadReleasePage = downloadViaReleasePage,
} = {}) {
  const rootTlsClientDir = join(rootDir, "node_modules", "tls-client-node");
  const rootBinDir = join(rootTlsClientDir, "bin");
  const distTlsClientDir = join(rootDir, "dist", "node_modules", "tls-client-node");

  if (!existsSync(rootTlsClientDir)) return;

  if (!hasAnyFile(rootBinDir)) {
    log(
      "\n  🔧 tls-client-node native binary missing (blocked by --ignore-scripts or a " +
        "failed fetch) — attempting repair...\n"
    );
    // The upstream script retries first (its own backoff), then the release page
    // — that path is not subject to the GitHub API's 60/hour-per-IP
    // unauthenticated limit that breaks shared CI runners.
    const recovered =
      (await downloadWithRetry(rootTlsClientDir, retryDelaysMs, log)) ||
      (await downloadReleasePage(rootBinDir, log));
    if (!recovered) {
      console.warn(
        "\n  ⚠️  Could not fetch tls-client-node's native binary " +
          "(GitHub API rate-limited or unreachable after retries)."
      );
      console.warn(
        "     chatgpt-web/claude-web/grok-web/lmarena/perplexity-web will raise a clear " +
          "TlsClientUnavailableError on first use until this is resolved."
      );
      console.warn(
        `     Manual fix: node ${join(rootTlsClientDir, "scripts", "postinstall.js")}\n`
      );
      return;
    }
    log("  ✅ tls-client-node native binary fetched successfully!\n");
  }

  if (!existsSync(distTlsClientDir) || !hasAnyFile(rootBinDir)) return;

  const distBinDir = join(distTlsClientDir, "bin");
  if (hasAnyFile(distBinDir)) return;

  try {
    copyBinDir(rootBinDir, distBinDir);
    log("  ✅ tls-client-node native binary copied to standalone dist/node_modules.\n");
  } catch (err) {
    console.warn(`  ⚠️  Could not copy tls-client-node binary into dist/: ${err.message}`);
  }
}
