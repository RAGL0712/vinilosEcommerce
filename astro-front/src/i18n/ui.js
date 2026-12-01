// Junta automaticamente todos los diccionarios de src/i18n/idiomas/
// es.js -> ui.es | en.js -> ui.en | fr.js -> ui.fr ...
// Para agregar un idioma basta con crear su archivo en esa carpeta.
const archivos = import.meta.glob('./idiomas/*.js', { eager: true })

export const ui = Object.fromEntries(
  Object.entries(archivos).map(([ruta, modulo]) => [ruta.match(/([\w-]+)\.js$/)[1], modulo.default])
)