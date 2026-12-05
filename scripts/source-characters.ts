import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const JAPANESE = /[\u3000-\u9fff\uf900-\ufaff\uff00-\uffef]/u

/**
 * Japanese characters written in the app's own source (UI copy such as
 * こつこつ), skipping the content data and tests. Node-only.
 */
export function appSourceCharacters(srcDir: string): string {
  const set = new Set<string>()
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name)
      if (statSync(path).isDirectory()) {
        if (name !== 'data') walk(path)
      } else if (/\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name)) {
        for (const ch of readFileSync(path, 'utf8')) if (JAPANESE.test(ch)) set.add(ch)
      }
    }
  }
  walk(srcDir)
  return [...set].sort().join('')
}
