/**
 * Textos de ayuda para el usuario final (español de México, sin tecnicismos).
 * Los muestran los "?" de cada element; `help="false"` los oculta.
 */
import type { HelpContent } from './help-tip'

const PHOTO_TIPS = [
  'Busca buena luz y evita el flash y los reflejos.',
  'Que se vean las cuatro esquinas del documento.',
  'Colócalo sobre un fondo liso y sin objetos encima.',
  'Revisa que las letras se lean con claridad.',
]

export const DOCUMENT_HELP: Record<string, HelpContent> = {
  auto: {
    title: '¿Qué documento puedo subir?',
    text: 'INE, constancia de CURP, factura (CFDI) o Constancia de Situación Fiscal. Lo reconocemos automáticamente.',
    items: PHOTO_TIPS,
  },
  ine: {
    title: 'Tu INE (credencial para votar)',
    text: 'Usa tu credencial vigente. El frente es el lado que tiene tu fotografía.',
    items: PHOTO_TIPS,
  },
  curp: {
    title: 'Tu constancia de CURP',
    text: 'Es el documento con tu clave de 18 caracteres. Puedes descargarla gratis en gob.mx/curp y subir el PDF o una foto.',
    items: PHOTO_TIPS.slice(0, 2),
  },
  cfdi: {
    title: 'Tu factura electrónica (CFDI)',
    text: 'Si tienes el archivo XML de la factura, súbelo: se lee al instante y sin errores. El PDF o una foto también funcionan.',
  },
  csf: {
    title: 'Constancia de Situación Fiscal',
    text: 'Es el documento del SAT con tu RFC y tu régimen fiscal. Se descarga en sat.gob.mx con tu RFC y contraseña o e.firma. Procura que tenga menos de 3 meses.',
  },
}

export const INE_SIDE_HELP: [HelpContent, HelpContent] = [
  { title: 'Anverso', text: 'Es el frente de la credencial: el lado con tu fotografía y tu nombre.' },
  { title: 'Reverso', text: 'Es la parte de atrás: el lado con los códigos de barras o QR.' },
]

export const IDENTITY_HELP = {
  overview: {
    title: '¿Cómo funciona?',
    text: 'Comparamos la foto de tu INE con una selfie tomada en el momento para confirmar que eres tú. Toma menos de un minuto.',
    items: ['Ten a la mano tu INE vigente.', 'Necesitas un dispositivo con cámara.', 'Tus imágenes no se guardan.'],
  },
  document: {
    title: 'Foto de tu INE',
    text: 'Usa el frente de tu credencial: el lado con tu fotografía.',
    items: PHOTO_TIPS,
  },
  selfie: {
    title: '¿Por qué una selfie?',
    text: 'Comprobamos que tu rostro coincide con el de tu INE y que eres una persona real frente a la cámara. Por eso se toma en vivo.',
    items: [
      'Colócate de frente, con el rostro dentro del óvalo.',
      'Busca buena luz; evita tener una ventana o lámpara detrás.',
      'Quítate lentes oscuros, gorra y cubrebocas.',
      'Si no ves la cámara, permite el acceso cuando tu navegador lo pregunte.',
    ],
  },
  similarity: {
    title: 'Similitud facial',
    text: 'Indica qué tan parecido es el rostro de la selfie al de la INE. Entre más alto el porcentaje, mayor la coincidencia.',
  },
} satisfies Record<string, HelpContent>

const SIGNATURE_TIPS = [
  'Tinta oscura sobre fondo claro.',
  'Que no tenga sellos, renglones ni texto encima.',
  'Recorta la imagen para que solo se vea la firma.',
]

export const SIGNATURE_HELP = {
  overview: {
    title: '¿Cómo funciona?',
    text: 'Comparamos dos firmas y te decimos qué tanto se parecen. Necesitas la firma original y la firma que quieres comprobar.',
    items: SIGNATURE_TIPS,
  },
  reference: {
    title: 'Firma de referencia',
    text: 'Es la firma original contra la que se compara; por ejemplo, la de tu INE o la de un contrato ya firmado.',
    items: SIGNATURE_TIPS,
  },
  sample: {
    title: 'Firma a verificar',
    text: 'Es la firma nueva que quieres comprobar. Súbela como imagen o dibújala en el recuadro, igual que firmas en papel.',
  },
  drawing: {
    title: 'Dibuja tu firma',
    text: 'Firma dentro del recuadro con el dedo o el mouse, como lo haces en papel. Si no te gusta, toca "Limpiar" y vuelve a intentarlo.',
  },
  similarity: {
    title: 'Similitud',
    text: 'Indica qué tanto se parecen las dos firmas. Una misma persona nunca firma exactamente igual, por eso no se espera 100%.',
  },
} satisfies Record<string, HelpContent>

/** Explicación que acompaña a una validación del documento cuando NO se cumple. */
export const VALIDATION_HELP: Record<string, string> = {
  curp_formato: 'La CURP debe tener 18 caracteres. Revisa que se lea completa en la imagen.',
  curp_digito_verificador: 'El último carácter de la CURP no corresponde con el resto; puede haberse leído mal. Intenta con una imagen más nítida.',
  clave_elector_formato: 'La clave de elector no tiene los 18 caracteres esperados.',
  vigente: 'El documento ya venció. Usa uno vigente.',
  fecha_nacimiento_coincide_curp: 'La fecha de nacimiento no coincide con la que indica la CURP.',
  sexo_coincide_curp: 'El sexo no coincide con el que indica la CURP.',
  rfc_formato: 'El RFC debe tener 13 caracteres (personas) o 12 (empresas).',
  estatus_activo: 'El contribuyente no aparece como activo ante el SAT.',
  codigo_postal_formato: 'El código postal debe tener 5 dígitos.',
  emision_reciente: 'La constancia tiene más de 90 días. Descarga una reciente en sat.gob.mx.',
  uuid_formato: 'El folio fiscal no tiene el formato de 36 caracteres del SAT.',
  rfc_emisor_formato: 'El RFC de quien emite la factura no tiene un formato válido.',
  rfc_receptor_formato: 'El RFC de quien recibe la factura no tiene un formato válido.',
  totales_consistentes: 'El subtotal, los impuestos y el total de la factura no cuadran entre sí.',
}
