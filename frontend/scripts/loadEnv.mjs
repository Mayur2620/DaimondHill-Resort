import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)))

// Minimal, dependency-free .env loader for these standalone build scripts
// (Vite loads .env files for the app itself, but these scripts run outside
// Vite via plain `node`). Never overrides a value already present in
// process.env — a real deployment platform (Netlify, etc.) setting
// VITE_SITE_URL/VITE_API_URL directly in the build environment always wins
// over anything committed to a local .env file.
export function loadDotEnv() {
  for (const filename of ['.env.local', '.env']) {
    try {
      const content = readFileSync(path.join(projectRoot, filename), 'utf8')
      for (const rawLine of content.split('\n')) {
        const line = rawLine.trim()
        if (!line || line.startsWith('#')) continue
        const eqIndex = line.indexOf('=')
        if (eqIndex === -1) continue
        const key = line.slice(0, eqIndex).trim()
        const value = line.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '')
        if (key && !(key in process.env)) process.env[key] = value
      }
    } catch {
      // File doesn't exist — fine, rely on real process.env (CI/production).
    }
  }
}

export function getSiteUrl() {
  return (process.env.VITE_SITE_URL || '').trim().replace(/\/+$/, '')
}

export function getApiUrl() {
  return (process.env.VITE_API_URL || '').trim().replace(/\/+$/, '')
}

export const PUBLIC_DIR = path.join(projectRoot, 'public')
