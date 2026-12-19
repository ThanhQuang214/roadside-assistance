// Kiểm kê nguồn và thử dựng ảnh trong thư mục tạm. Không chấm ngữ nghĩa UML.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const docs = fileURLToPath(new URL('../docs/', import.meta.url))
const diagrams = join(docs, 'report', 'diagrams')
const files = readdirSync(diagrams).sort()
const sources = files.filter(name => name.endsWith('.puml'))
const pictures = files.filter(name => name.endsWith('.png'))
const includes = files.filter(name => name.endsWith('.iuml'))
const version = '1.2026.10'
const jarName = 'plantuml-' + version + '.jar'
const jarHash = 'e9bc9e6b2eb715e8c0c929f3dcb5fc1923be13f37599b09c293c66d354e88686'
const errors = []

function inventory() {
  if (!sources.length) errors.push('Không có nguồn PlantUML')
  for (const name of pictures) {
    if (!sources.includes(name.replace(/\.png$/, '.puml'))) errors.push('Ảnh thiếu nguồn cùng tên ' + name)
  }
  for (const name of [...sources, ...includes]) {
    const content = readFileSync(join(diagrams, name), 'utf8')
    if (name.endsWith('.puml')) {
      const stem = name.slice(0, -5)
      if (!pictures.includes(stem + '.png')) errors.push('Thiếu ảnh ' + stem + '.png')
      const starts = [...content.matchAll(/^\s*@startuml[ \t]+(\S+)/gm)]
      if (starts.length !== 1 || starts[0][1] !== stem) errors.push('Kiểm tra tên đầu ra @startuml trong ' + name)
    }
    for (const [, target] of content.matchAll(/^\s*!include[ \t]+(\S+)/gm)) {
      if (!includes.includes(target)) errors.push(name + ' dùng include thiếu hoặc ngoài danh mục ' + target)
    }
  }
  console.log('PlantUML', sources.length, 'nguồn,', pictures.length, 'PNG,', includes.length, 'include')
  const counts = new Map()
  const design = join(docs, 'design')
  for (const file of readdirSync(design).filter(f => f.endsWith('.md'))) {
    const md = readFileSync(join(design, file), 'utf8')
    for (const [, kind] of md.matchAll(/^`{3}mermaid\s+(\S+)/gm)) {
      counts.set(kind, (counts.get(kind) ?? 0) + 1)
    }
  }
  console.log('Mermaid trong docs/design', Object.fromEntries(counts))
}

function render() {
  const jar = resolve(process.env.PLANTUML_JAR || join(tmpdir(), jarName))
  if (!existsSync(jar)) throw new Error('Thiếu ' + jar + '. Xem docs/uml/README.md')
  const digest = createHash('sha256').update(readFileSync(jar)).digest('hex')
  if (digest !== jarHash) throw new Error('SHA-256 khác bản phát hành đã chốt. Dừng trước khi chạy Java.')
  const dir = mkdtempSync(join(tmpdir(), 'it4490-uml-'))
  console.log('Thư mục thử', dir)
  for (const file of [...sources, ...includes]) copyFileSync(join(diagrams, file), join(dir, file))
  execFileSync('java', [
    '-Djava.awt.headless=true', '-DPLANTUML_SECURITY_PROFILE=ALLOWLIST',
    '-Dplantuml.allowlist.path=' + dir, '-jar', jar, '-charset', 'UTF-8',
    '-failfast2', '-tpng', ...sources,
  ], { cwd: dir, stdio: 'inherit', windowsHide: true })
  let identical = 0
  for (const name of pictures) {
    const output = join(dir, name)
    if (!existsSync(output)) errors.push('Không tạo được ' + name)
    else if (readFileSync(output).equals(readFileSync(join(diagrams, name)))) identical++
    else console.warn('PNG khác byte, cần so ảnh và môi trường dựng', name)
  }
  console.log('PlantUML', version, '· PNG giống từng byte', identical + '/' + pictures.length)
  if (identical !== pictures.length) process.exitCode = 1
}

try {
  const args = process.argv.slice(2)
  if (args.length > 1 || (args.length && args[0] !== '--render')) {
    throw new Error('Cách dùng: node scripts/uml-check.mjs [--render]')
  }
  inventory()
  if (!errors.length && args.includes('--render')) render()
} catch (err) {
  errors.push(err.message)
}
for (const message of errors) console.error(message)
if (errors.length) process.exitCode = 1
