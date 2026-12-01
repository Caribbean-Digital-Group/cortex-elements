/**
 * Mensajes de error para el usuario final.
 *
 * El backend responde `{ detail, code }` pensando en quien integra; aquí cada código se traduce a
 * un mensaje sin tecnicismos y, sobre todo, a qué hacer para resolverlo. El evento `cortex:error`
 * conserva el `code` y el mensaje original del servidor.
 */
export interface FriendlyError {
  /** Qué pasó. */
  message: string
  /** Qué puede hacer el usuario. */
  tip?: string
  /** Problema de configuración del sitio: el usuario final no puede resolverlo. */
  config?: boolean
  /** Tiene sentido reintentar con los mismos archivos. */
  retryable?: boolean
}

type Entry = Partial<FriendlyError>

const BUSY: Entry = {
  message: 'El servicio está ocupado en este momento.',
  tip: 'Inténtalo de nuevo en unos segundos.',
  retryable: true,
}

const UNAVAILABLE: Entry = {
  message: 'Este servicio no está disponible por el momento.',
  tip: 'Avisa al administrador del sitio para que lo revise.',
  config: true,
}

const UNREADABLE: Entry = {
  message: 'No pudimos leer los datos del documento.',
  tip: 'Toma la foto con más luz, sin reflejos y con el texto bien enfocado.',
}

const FRIENDLY: Record<string, Entry> = {
  // Configuración de quien integra
  MISSING_API_KEY: UNAVAILABLE,
  INVALID_API_KEY: UNAVAILABLE,
  ORIGIN_NOT_ALLOWED: UNAVAILABLE,
  PERMISSION_DENIED: UNAVAILABLE,
  MONTHLY_QUOTA_EXCEEDED: UNAVAILABLE,
  ENGINE_NOT_CONFIGURED: UNAVAILABLE,
  VALIDATION_ERROR: UNAVAILABLE,

  // Temporales
  RATE_LIMITED: { message: 'Hay muchas solicitudes en este momento.', tip: 'Espera un minuto e inténtalo de nuevo.', retryable: true },
  PROVIDER_BUSY: BUSY,
  OCR_PROVIDER_ERROR: BUSY,
  INTERNAL_ERROR: BUSY,
  HTTP_500: BUSY,
  HTTP_502: BUSY,
  HTTP_503: BUSY,
  HTTP_504: BUSY,
  TIMEOUT: { tip: 'Revisa tu conexión a internet e inténtalo de nuevo.', retryable: true },
  NETWORK_ERROR: {
    message: 'No pudimos conectarnos.',
    tip: 'Revisa tu conexión a internet e inténtalo de nuevo.',
    retryable: true,
  },

  // Archivos
  FILE_TOO_LARGE: { message: 'El archivo es demasiado grande.', tip: 'El máximo es 10 MB. Prueba con una foto en lugar de un escaneo.' },
  UNSUPPORTED_FILE_TYPE: { message: 'Este tipo de archivo no es compatible.', tip: 'Usa una foto (JPG o PNG) o un PDF.' },
  INVALID_BASE64: { message: 'No pudimos abrir el archivo.', tip: 'Puede estar dañado. Intenta con otro archivo.' },
  EMPTY_FILE: { message: 'El archivo está vacío.', tip: 'Elige otro archivo o toma la foto de nuevo.' },
  INVALID_IMAGE: { message: 'No pudimos abrir la imagen.', tip: 'Puede estar dañada. Toma la foto de nuevo o usa otro archivo.' },
  INVALID_XML: { tip: 'Descarga de nuevo el XML de tu factura y vuelve a intentarlo.' },

  // Documentos
  UNSUPPORTED_DOCUMENT: {
    message: 'No reconocimos el documento.',
    tip: 'Revisa que sea el documento solicitado y que se vea completo en la imagen.',
  },
  DOCUMENT_TYPE_MISMATCH: { tip: 'Sube una foto o el PDF del documento solicitado.' },
  NO_TEXT_DETECTED: { ...UNREADABLE, message: 'No encontramos texto legible en el documento.' },
  EXTRACTION_FAILED: UNREADABLE,

  // Rostro y firma: el mensaje del servidor ya dice en cuál imagen está el problema
  FACE_NOT_DETECTED: { tip: 'El rostro debe verse completo, de frente, con buena luz y sin lentes oscuros ni gorra.' },
  SIGNATURE_NOT_DETECTED: { tip: 'Usa tinta oscura sobre fondo claro y procura que la firma ocupe buena parte de la imagen.' },
}

/** Mensaje y sugerencia para mostrar; sin entrada conocida se usa el mensaje recibido. */
export function friendlyError(code: string, fallback: string): FriendlyError {
  const entry = FRIENDLY[code] ?? {}
  return { ...entry, message: entry.message ?? fallback }
}
