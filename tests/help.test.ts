// @vitest-environment happy-dom
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearAppearanceCache } from '../src/core/appearance'
import { friendlyError } from '../src/ui/errors'
import { createHelpTip } from '../src/ui/help-tip'
import { createResultPanel } from '../src/ui/result-panel'

beforeAll(async () => {
  HTMLCanvasElement.prototype.getContext = function () {
    return new Proxy({}, { get: (_t, prop) => (prop === 'canvas' ? this : () => undefined), set: () => true })
  } as unknown as HTMLCanvasElement['getContext']
  await import('../src/index')
})

beforeEach(() => {
  clearAppearanceCache()
  sessionStorage.clear()
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ config: null, updated_at: null }))))
})

function mount(html: string): HTMLElement {
  document.body.innerHTML = html
  return document.body.firstElementChild as HTMLElement
}

const $ = (el: HTMLElement, selector: string) => el.shadowRoot!.querySelector<HTMLElement>(selector)
const $$ = (el: HTMLElement, selector: string) => el.shadowRoot!.querySelectorAll<HTMLElement>(selector)

type Handle = (error: unknown, options?: { retry?: () => void }) => void
const handlerOf = (el: HTMLElement) => (el as unknown as { handleError: Handle }).handleError.bind(el)

describe('HelpTip', () => {
  it('abre con clic, describe el botón y cierra con Esc', () => {
    const tip = createHelpTip('Tu INE', { title: 'Título', text: 'Texto', items: ['Uno', 'Dos'] })
    document.body.replaceChildren(tip)
    const button = tip.querySelector('button')!
    const bubble = tip.querySelector<HTMLElement>('[role="tooltip"]')!

    expect(button.getAttribute('aria-label')).toBe('Ayuda: Tu INE')
    expect(bubble.hidden).toBe(true)

    button.click()
    expect(bubble.hidden).toBe(false)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(bubble.textContent).toContain('Texto')
    expect(bubble.querySelectorAll('li')).toHaveLength(2)

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(bubble.hidden).toBe(true)
    expect(button.getAttribute('aria-expanded')).toBe('false')
  })

  it('solo mantiene una burbuja abierta y un segundo clic la cierra', () => {
    const a = createHelpTip('A', { text: 'a' })
    const b = createHelpTip('B', { text: 'b' })
    document.body.replaceChildren(a, b)
    a.querySelector('button')!.click()
    b.querySelector('button')!.click()
    expect(a.querySelector<HTMLElement>('[role="tooltip"]')!.hidden).toBe(true)
    expect(b.querySelector<HTMLElement>('[role="tooltip"]')!.hidden).toBe(false)
    b.querySelector('button')!.click()
    expect(b.querySelector<HTMLElement>('[role="tooltip"]')!.hidden).toBe(true)
  })

  it('no interpreta HTML del contenido', () => {
    const tip = createHelpTip('x', { text: '<img src=x onerror=alert(1)>' })
    expect(tip.querySelector('img')).toBeNull()
  })
})

describe('ayuda en los elements', () => {
  it('cada element muestra ayuda junto a sus títulos', () => {
    const ocr = mount('<cortex-ocr api-key="ck_live_aaaaaaaaaaaaaaaa" document-type="csf"></cortex-ocr>')
    expect($$(ocr, '.help__btn')).toHaveLength(1)
    expect($(ocr, '.help__bubble')!.textContent).toContain('sat.gob.mx')
    // El título conserva su texto exacto: la ayuda es un hermano, no un hijo
    expect($(ocr, '.element-heading')!.textContent).toBe('Sube tu Constancia de Situación Fiscal')

    const ine = mount('<cortex-ocr api-key="ck_live_aaaaaaaaaaaaaaaa" document-type="ine" sides="both"></cortex-ocr>')
    expect($$(ine, '.help__btn')).toHaveLength(3) // documento + anverso + reverso

    const identity = mount('<cortex-identity api-key="ck_live_aaaaaaaaaaaaaaaa"></cortex-identity>')
    expect($$(identity, '.wizard-step .help__btn')).toHaveLength(2)

    const signature = mount('<cortex-signature api-key="ck_live_aaaaaaaaaaaaaaaa"></cortex-signature>')
    expect($$(signature, '.sig-panel .help__btn')).toHaveLength(2)
  })

  it('help="false" oculta la ayuda y se puede cambiar en caliente', () => {
    const el = mount('<cortex-identity api-key="ck_live_aaaaaaaaaaaaaaaa" help="false"></cortex-identity>')
    expect($$(el, '.help__btn')).toHaveLength(0)
    el.removeAttribute('help')
    expect($$(el, '.help__btn').length).toBeGreaterThan(0)
  })

  it('la propiedad booleana false (Vue/React) equivale a help="false"', () => {
    const el = mount('<cortex-ocr api-key="ck_live_aaaaaaaaaaaaaaaa"></cortex-ocr>') as HTMLElement & { help: unknown }
    el.help = false
    expect(el.getAttribute('help')).toBe('false')
    expect($$(el, '.help__btn')).toHaveLength(0)
  })

  it('el layout guiado lleva la ayuda general en el encabezado', () => {
    const el = mount(
      '<cortex-signature api-key="ck_live_aaaaaaaaaaaaaaaa" layout="guided" remote-appearance="false"></cortex-signature>',
    )
    expect($(el, '.layout-header .help__btn')).not.toBeNull()
  })
})

describe('errores para el usuario final', () => {
  it('traduce códigos a mensaje + qué hacer, y conserva mensajes sin entrada', () => {
    expect(friendlyError('NO_TEXT_DETECTED', 'x').tip).toMatch(/luz/)
    expect(friendlyError('FACE_NOT_DETECTED', 'No se detectó un rostro en la selfie.').message).toBe(
      'No se detectó un rostro en la selfie.',
    )
    expect(friendlyError('ORIGIN_NOT_ALLOWED', 'x').config).toBe(true)
    expect(friendlyError('CUALQUIERA', 'Mensaje original')).toEqual({ message: 'Mensaje original' })
  })

  it('un error de configuración no expone tecnicismos al usuario pero sí al integrador', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const el = mount('<cortex-ocr api-key="ck_live_aaaaaaaaaaaaaaaa" remote-appearance="false"></cortex-ocr>')
    const events: Array<{ code: string; message: string }> = []
    el.addEventListener('cortex:error', (e) => events.push((e as CustomEvent).detail))
    const serverMessage = 'Este dominio no está autorizado para usar esta API key.'
    handlerOf(el)({ code: 'ORIGIN_NOT_ALLOWED', message: serverMessage })

    const box = $(el, '[data-error]')!
    expect(box.hidden).toBe(false)
    expect(box.textContent).not.toContain('API key')
    expect(box.textContent).toContain('Código: ORIGIN_NOT_ALLOWED')
    expect(events).toEqual([{ code: 'ORIGIN_NOT_ALLOWED', message: serverMessage }])
  })

  it('ofrece reintentar solo en errores temporales', () => {
    const el = mount('<cortex-ocr api-key="ck_live_aaaaaaaaaaaaaaaa" remote-appearance="false"></cortex-ocr>')
    const retry = vi.fn()

    handlerOf(el)({ code: 'UNSUPPORTED_DOCUMENT', message: 'x' }, { retry })
    expect($(el, '.error-msg__retry')).toBeNull()

    handlerOf(el)({ code: 'PROVIDER_BUSY', message: 'x' }, { retry })
    $(el, '.error-msg__retry')!.click()
    expect(retry).toHaveBeenCalledOnce()
    expect($(el, '[data-error]')!.hidden).toBe(true)
  })
})

describe('panel de resultado', () => {
  it('explica solo las revisiones que no se cumplen', () => {
    const panel = createResultPanel({
      status: 'warning',
      title: 'INE',
      checks: [
        { label: 'Vigencia', ok: false, why: 'El documento ya venció.' },
        { label: 'Formato de CURP', ok: true, why: 'No debe mostrarse.' },
      ],
    })
    expect(panel.textContent).toContain('El documento ya venció.')
    expect(panel.textContent).not.toContain('No debe mostrarse.')
    expect(panel.querySelector('.check--fail .sr-only')!.textContent).toContain('no se cumple')
  })
})
