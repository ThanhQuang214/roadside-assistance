// Astah UML 11 on Windows. Only the per-user defaults for new shapes are changed.
import { execFileSync } from 'node:child_process'
import { copyFileSync, constants, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const colors = {
  EDF5FA: 'class enumeration composite_state submachine_state object_flow_state seq_lifeline com_lifeline timing_lifeline component component_instance',
  EEF6FB: 'usecase role part port activity_parameter_node entrypoint exitpoint',
  DCECF4: 'model subsystem package partition node node_instance',
  FFF3CD: 'merge decision choice state_invariant',
  F7FAFC: 'note artifact shallow_history deep_history interaction_use',
  FFFFFF: 'action_state sub_activity flow_final_node connector'
}

export function palette(mode) {
  if (!['custom', 'eggshell'].includes(mode)) throw Error('Chọn custom hoặc eggshell.')
  const settings = new Map()
  for (const [rgb, group] of Object.entries(colors)) {
    for (const key of group.split(' ')) {
      const standard = key === 'note' ? 'FFCCCC' : 'FFFFCC'
      settings.set('uml.color.' + key, mode === 'custom' ? rgb : standard)
    }
  }
  // Astah's five built-in stereotype slots: actor, interface, boundary, control, entity.
  for (const [i, rgb] of ['EEF6FB', 'EDF5FA', 'EEF6FB', 'DCECF4', 'EDF5FA'].entries()) {
    settings.set('uml.stereotype.color.' + i, mode === 'custom' ? rgb : 'FFFFCC')
  }
  return settings
}

export function recolor(original, mode) {
  const settings = palette(mode)
  const eol = original.includes('\r\n') ? '\r\n' : '\n'
  // JudeU.properties uses Java escapes. Preserve unrelated lines and their encoding.
  const lines = original.split('\n').filter(line => {
    const key = line.trimStart().split(/[=:\s]/, 1)[0]
    return !settings.has(key) && !(key.endsWith('.alpha') && settings.has(key.slice(0, -6)))
      && key !== 'apply_default_body_color'
  })
  const prefix = lines.join('\n')
  const entries = [...settings].map(([k, v]) => k + '=\\#' + v)
  entries.push('apply_default_body_color=false')
  return prefix + (prefix && !prefix.endsWith('\n') ? eol : '') + entries.join(eol) + eol
}

function apply(mode) {
  if (process.platform !== 'win32') throw Error('Cần Astah UML trên Windows.')
  const running = execFileSync(join(process.env.SystemRoot, 'System32', 'tasklist.exe'),
    ['/FI', 'IMAGENAME eq astah-uml.exe', '/FO', 'CSV', '/NH'], { windowsHide: true })
  if (/astah-uml\.exe/i.test(running.toString())) throw Error('Hãy lưu và đóng Astah UML trước khi đổi màu.')
  const path = join(homedir(), '.astah', 'uml', 'JudeU.properties')
  const old = readFileSync(path, 'latin1')
  const next = recolor(old, mode)
  if (old !== next) {
    const backup = path + '.' + Date.now() + '.bak'
    copyFileSync(path, backup, constants.COPYFILE_EXCL)
    console.log('Backup', backup)
    const temp = path + '.' + process.pid + '.tmp'
    writeFileSync(temp, next, { encoding: 'latin1', flag: 'wx' })
    if (readFileSync(path, 'latin1') !== old) throw Error('Cấu hình vừa thay đổi. Hãy thử lại.')
    renameSync(temp, path)
  }
  console.log('Astah UML', mode, '· Mở lại Astah và chọn File > New.')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { apply(process.argv[2]) }
  catch (err) { console.error(err.message); process.exitCode = 1 }
}
