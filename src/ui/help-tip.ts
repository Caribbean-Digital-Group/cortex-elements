/**
 * HelpTip — botón "?" con una burbuja de ayuda para el usuario final.
 *
 * - Se abre al pasar el mouse, al enfocar con teclado o al tocar; un clic la deja fija.
 * - Se cierra con Esc, al tocar fuera o al salir el foco.
 * - Solo una burbuja abierta a la vez. Todo el contenido entra por textContent.
 * - La burbuja se posiciona dentro del contenedor posicionado más cercano (`.cortex-element`)
 *   y se voltea hacia arriba cuando no cabe debajo en la pantalla.
 */
export interface HelpContent {
  title?: string
  text?: string
  items?: string[]
}

const GAP = 8
const MAX_WIDTH = 288

let sequence = 0
let closeCurrent: (() => void) | null = null

function node<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string) {
  const el = document.createElement(tag)
  el.className = className
  if (text !== undefined) el.textContent = text
  return el
}

export function createHelpTip(label: string, content: HelpContent): HTMLElement {
  const id = `cortex-help-${++sequence}`
  const root = node('span', 'help')

  const button = node('button', 'help__btn', '?')
  button.type = 'button'
  button.setAttribute('aria-label', `Ayuda: ${label}`)
  button.setAttribute('aria-expanded', 'false')
  button.setAttribute('aria-controls', id)

  const bubble = node('span', 'help__bubble')
  bubble.id = id
  bubble.setAttribute('role', 'tooltip')
  bubble.hidden = true
  if (content.title) bubble.append(node('strong', 'help__title', content.title))
  if (content.text) bubble.append(node('span', 'help__text', content.text))
  if (content.items?.length) {
    const list = node('ul', 'help__list')
    for (const item of content.items) list.append(node('li', '', item))
    bubble.append(list)
  }

  root.append(button, bubble)

  let pinned = false

  const place = () => {
    const parent = bubble.offsetParent as HTMLElement | null
    if (!parent) return
    const box = parent.getBoundingClientRect()
    const anchor = button.getBoundingClientRect()
    const width = Math.min(MAX_WIDTH, Math.max(160, box.width - GAP * 2))
    bubble.style.width = `${width}px`
    const center = anchor.left + anchor.width / 2 - box.left
    const left = Math.max(GAP, Math.min(center - width / 2, box.width - width - GAP))
    const height = bubble.getBoundingClientRect().height
    const below = anchor.bottom + GAP
    const fitsBelow = below + height <= window.innerHeight
    const fitsAbove = anchor.top - GAP - height >= 0
    const top = !fitsBelow && fitsAbove ? anchor.top - GAP - height : below
    bubble.style.left = `${left - parent.clientLeft}px`
    bubble.style.top = `${top - box.top - parent.clientTop}px`
  }

  const onOutside = (e: Event) => {
    if (!e.composedPath().includes(root)) close()
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close()
  }

  function open(): void {
    if (!bubble.hidden) return
    closeCurrent?.()
    closeCurrent = close
    bubble.hidden = false
    button.setAttribute('aria-expanded', 'true')
    place()
    document.addEventListener('pointerdown', onOutside, true)
    document.addEventListener('keydown', onKey, true)
  }

  function close(): void {
    if (bubble.hidden) return
    pinned = false
    bubble.hidden = true
    button.setAttribute('aria-expanded', 'false')
    if (closeCurrent === close) closeCurrent = null
    document.removeEventListener('pointerdown', onOutside, true)
    document.removeEventListener('keydown', onKey, true)
  }

  button.addEventListener('click', (e) => {
    e.stopPropagation() // el "?" puede vivir dentro de zonas con clic propio
    if (pinned) {
      close()
      return
    }
    open()
    pinned = true
  })
  root.addEventListener('mouseenter', open)
  root.addEventListener('mouseleave', () => !pinned && close())
  root.addEventListener('focusin', open)
  root.addEventListener('focusout', (e: FocusEvent) => {
    if (!root.contains(e.relatedTarget as Node | null)) close()
  })

  return root
}

/** Título + "?" en una fila. Si no hay ayuda devuelve el título tal cual. */
export function withHelp(title: HTMLElement, help: HTMLElement | null, modifier?: string): HTMLElement {
  if (!help) return title
  const row = node('div', modifier ? `title-row title-row--${modifier}` : 'title-row')
  row.append(title, help)
  return row
}
