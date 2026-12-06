/** Nanquim 75: a 75% board in the Brazilian ABNT2 layout. 1 unit = one key (19.05 mm). */

export type Kind = 'alpha' | 'mod' | 'accent'
export type KeyDef = {
  code: string        // KeyboardEvent.code it answers to
  top?: string        // shifted legend
  base: string        // main legend
  w: number           // width in units
  kind: Kind
  row: number
  x: number           // centre, units from the board's left edge
  part?: 'enter-top' | 'enter-bottom'
}

type Raw = [code: string, legend: string, w?: number, kind?: Kind]

const ROWS: Raw[][] = [
  [['Escape', 'Esc', 1, 'accent'], ['F1', 'F1', 1, 'mod'], ['F2', 'F2', 1, 'mod'], ['F3', 'F3', 1, 'mod'], ['F4', 'F4', 1, 'mod'],
   ['F5', 'F5'], ['F6', 'F6'], ['F7', 'F7'], ['F8', 'F8'],
   ['F9', 'F9', 1, 'mod'], ['F10', 'F10', 1, 'mod'], ['F11', 'F11', 1, 'mod'], ['F12', 'F12', 1, 'mod'],
   ['PrintScreen', 'PrtSc', 1, 'mod'], ['Insert', 'Ins', 1, 'mod'], ['Delete', 'Del', 1, 'mod']],
  [['Backquote', '"\n\''], ['Digit1', '!\n1'], ['Digit2', '@\n2'], ['Digit3', '#\n3'], ['Digit4', '$\n4'], ['Digit5', '%\n5'],
   ['Digit6', '¨\n6'], ['Digit7', '&\n7'], ['Digit8', '*\n8'], ['Digit9', '(\n9'], ['Digit0', ')\n0'], ['Minus', '_\n-'], ['Equal', '+\n='],
   ['Backspace', '⌫', 2, 'mod'], ['Home', 'Home', 1, 'mod']],
  [['Tab', 'Tab', 1.5, 'mod'], ['KeyQ', 'Q'], ['KeyW', 'W'], ['KeyE', 'E'], ['KeyR', 'R'], ['KeyT', 'T'], ['KeyY', 'Y'], ['KeyU', 'U'],
   ['KeyI', 'I'], ['KeyO', 'O'], ['KeyP', 'P'], ['BracketLeft', '`\n´'], ['BracketRight', '{\n['], ['Enter', 'Enter', 1.5, 'accent'], ['PageUp', 'PgUp', 1, 'mod']],
  [['CapsLock', 'Caps', 1.75, 'mod'], ['KeyA', 'A'], ['KeyS', 'S'], ['KeyD', 'D'], ['KeyF', 'F'], ['KeyG', 'G'], ['KeyH', 'H'], ['KeyJ', 'J'],
   ['KeyK', 'K'], ['KeyL', 'L'], ['Semicolon', 'Ç'], ['Quote', '^\n~'], ['Backslash', '}\n]'], ['Enter', '', 1.25, 'accent'], ['PageDown', 'PgDn', 1, 'mod']],
  [['ShiftLeft', 'Shift', 1.25, 'mod'], ['IntlBackslash', '|\n\\'], ['KeyZ', 'Z'], ['KeyX', 'X'], ['KeyC', 'C'], ['KeyV', 'V'], ['KeyB', 'B'],
   ['KeyN', 'N'], ['KeyM', 'M'], ['Comma', '<\n,'], ['Period', '>\n.'], ['Slash', ':\n;'], ['IntlRo', '?\n/'], ['ShiftRight', 'Shift', 1.75, 'mod'], ['ArrowUp', '↑', 1, 'mod']],
  [['ControlLeft', 'Ctrl', 1.25, 'mod'], ['MetaLeft', 'Win', 1.25, 'mod'], ['AltLeft', 'Alt', 1.25, 'mod'], ['Space', '', 6.25, 'alpha'],
   ['AltRight', 'AltGr', 1, 'mod'], ['Fn', 'Fn', 1, 'mod'], ['ControlRight', 'Ctrl', 1, 'mod'],
   ['ArrowLeft', '←', 1, 'mod'], ['ArrowDown', '↓', 1, 'mod'], ['ArrowRight', '→', 1, 'mod']],
]

export const BOARD_W = 16
export const ROW_GAP = 0.25 // between the function row and the rest

export const KEYS: KeyDef[] = (() => {
  const out: KeyDef[] = []
  ROWS.forEach((row, r) => {
    let x = 0
    row.forEach(([code, legend, w = 1, kind = 'alpha']) => {
      const [top, base] = legend.includes('\n') ? legend.split('\n') : [undefined, legend]
      const def: KeyDef = { code, top, base, w, kind, row: r, x: x + w / 2 }
      if (code === 'Enter') def.part = r === 2 ? 'enter-top' : 'enter-bottom'
      out.push(def)
      x += w
    })
  })
  return out
})()

/** z of a row's centre, the board centred on 0 */
export function rowZ(row: number) {
  const z = row + (row > 0 ? ROW_GAP : 0)
  return z - (6 + ROW_GAP) / 2 + 0.5
}
export const keyX = (k: KeyDef) => k.x - BOARD_W / 2
