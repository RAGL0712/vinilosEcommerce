// Divide src/i18n/ui.js en un archivo por idioma dentro de src/i18n/idiomas/
// Uso (desde astro-front):  node dividir-idiomas.mjs
import { mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const { ui } = await import(pathToFileURL(resolve('src/i18n/ui.js')).href)

// Datos de cada idioma que antes estaban fijos en i18n/index.js
const INFO = {
  es: { nombre: 'Español', hreflang: 'es', og: 'es_MX', formato: 'es-MX' },
  en: { nombre: 'English', hreflang: 'en', og: 'en_US', formato: 'en-US' },
}

const clave = (k) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k))
function escribir(valor, nivel) {
  const pad = '  '.repeat(nivel)
  if (typeof valor === 'function') return valor.toString()
  if (typeof valor === 'string') return JSON.stringify(valor)
  if (Array.isArray(valor)) return '[' + valor.map((v) => escribir(v, nivel + 1)).join(', ') + ']'
  if (valor && typeof valor === 'object') {
    const filas = Object.entries(valor).map(([k, v]) => `${pad}${clave(k)}: ${escribir(v, nivel + 1)},`)
    return '{\n' + filas.join('\n') + '\n' + '  '.repeat(nivel - 1) + '}'
  }
  return String(valor)
}

mkdirSync('src/i18n/idiomas', { recursive: true })
for (const [idioma, textos] of Object.entries(ui)) {
  const archivo = `src/i18n/idiomas/${idioma}.js`
  if (existsSync(archivo)) { console.log('Ya existe, no se toca:', archivo); continue }
  const datos = { _info: INFO[idioma] ?? { nombre: idioma, hreflang: idioma, og: idioma, formato: idioma }, ...textos }
  writeFileSync(archivo, `// Diccionario: ${datos._info.nombre}\nexport default ${escribir(datos, 1)}\n`, 'utf8')
  console.log('Creado:', archivo)
}