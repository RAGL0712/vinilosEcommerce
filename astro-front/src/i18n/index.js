// Utilidades de idioma. Se usan en Astro (servidor) y en las islas React (cliente),
// por eso NO importan nada de "astro:i18n".
import { ui } from './ui.js'

export const DEFAULT_LOCALE = 'es'

// Los idiomas salen de los archivos de src/i18n/idiomas/ (el de por defecto va primero)
export const LOCALES = Object.keys(ui).sort((a, b) =>
  a === DEFAULT_LOCALE ? -1 : b === DEFAULT_LOCALE ? 1 : a.localeCompare(b)
)

// Datos de cada idioma, tomados del bloque _info de su diccionario
const info = (campo) => Object.fromEntries(LOCALES.map((l) => [l, ui[l]._info?.[campo] ?? l]))
export const HREFLANG = info('hreflang') // buscadores (hreflang)
export const OG_LOCALE = info('og') // vista previa al compartir (og:locale)
export const FORMATO = info('formato') // fechas y dinero (toLocaleString)
export const NOMBRE_IDIOMA = info('nombre') // nombre en el selector

// Para las paginas de src/pages/[...idioma]/: una ruta por idioma
// (el de por defecto sin prefijo: /producto | los demas con prefijo: /en/producto)
export const rutasPorIdioma = () =>
  LOCALES.map((l) => ({ params: { idioma: l === DEFAULT_LOCALE ? undefined : l } }))

// Diccionario del idioma (si piden uno que no existe, cae al español)
export const t = (locale) => ui[locale] ?? ui[DEFAULT_LOCALE]

// '/en/producto' -> 'en' | '/producto' -> 'es'
export function localeDePath(pathname = '/') {
  const m = pathname.match(/^\/([a-z]{2})(?=\/|$)/)
  return m && LOCALES.includes(m[1]) && m[1] !== DEFAULT_LOCALE ? m[1] : DEFAULT_LOCALE
}

// '/en/producto' -> '/producto'  |  '/en' -> '/'
export function sinLocale(pathname = '/') {
  const l = localeDePath(pathname)
  if (l === DEFAULT_LOCALE) return pathname || '/'
  return pathname.slice(l.length + 1) || '/'
}

// '/producto/' -> '/producto' (la raiz '/' se queda igual)
export const sinBarraFinal = (ruta) => (ruta.length > 1 ? ruta.replace(/\/+$/, '') : ruta)

// url('en', '/producto') -> '/en/producto' | url('es', '/producto') -> '/producto'
// (prefixDefaultLocale: false: el español no lleva prefijo)
export function url(locale, path = '/') {
  const p = path.startsWith('/') ? path : '/' + path
  if (locale === DEFAULT_LOCALE) return p
  return p === '/' ? `/${locale}/` : `/${locale}${p}`
}
