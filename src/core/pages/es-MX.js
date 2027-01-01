import { APP_STORE, APPLE_SOURCE, SOURCE, WEB_SOURCE, UPDATED, GPL, out, mail, list, faq, table, badge, platforms, soon, shots } from './shared.js';

const L = 'es-MX';
export default {
  about: ['Acerca de Akroasi', 'Akroasi es un reproductor de Podcasting 2.0 gratuito y de código abierto para iPhone, iPad, Mac, Apple TV y la web, sin cuenta, sin anuncios y sin rastreo.',
    `<p class="lead">Podcasting 2.0 abierto y privado. Sigue cualquier programa que tenga un feed RSS, lee las transcripciones mientras escuchas, salta entre capítulos y agradece a quienes hacen tus programas. Sin cuentas, sin anuncios, sin rastreo.</p>
    <p><a class="prime" href="/">Abrir el reproductor</a> ${badge('download-on-the-app-store', L, 'Descárgalo en el App Store')}</p>
    ${shots(['Escuchar ahora en el reproductor web', 'En reproducción con capítulos', 'La página de un programa con sus episodios', 'Una transcripción que sigue el audio'])}
    <h2>Qué hace</h2>` + list(
      'Un solo cuadro de búsqueda en Podcast Index y en el directorio de podcasts de Apple: encuentra programas por título, presentador o productor, y episodios por invitado. Filtra los programas que aceptan Value 4 Value.',
      'Agrega cualquier programa por su enlace RSS, e importa o exporta tus programas como un archivo OPML.',
      'Capítulos con títulos e ilustraciones, y transcripciones que siguen el audio y en las que puedes buscar.',
      'A continuación, velocidad de reproducción, temporizador (también al final de un capítulo o episodio) y configuración por programa con salto de intros y cierres.',
      'Estaciones: tus propias mezclas de programas. Clips: guarda un momento y compártelo.',
      'Podcasting 2.0: personas, ubicaciones, fragmentos, enlaces de financiamiento, feeds bloqueados y transmisiones en vivo.',
      'Value 4 Value: envía un Boost a quienes están detrás de un programa desde tu propia billetera Lightning.',
      'En inglés, griego, español (España y México), italiano y francés.') + `
    <h2>El reproductor web</h2><p>Este sitio es el propio Akroasi, en cualquier navegador moderno de un celular, una tableta o una computadora. Guarda tu biblioteca en tu navegador, funciona con las teclas multimedia de tu teclado y con la pantalla bloqueada de tu celular, se abre sin conexión con tu biblioteca y se puede instalar como una app. Algunas cosas solo las pueden hacer las apps: la sincronización con iCloud, las descargas, los subtítulos creados en tu dispositivo, los widgets, Siri y el Apple Watch. CarPlay viene incluido en la app para iPhone. <a href="/apps">Ver todas las plataformas</a>.</p>
    <h2>Privacidad</h2><p>Akroasi no recopila ningún dato. Tus programas, tu historial y tu configuración se quedan en tu dispositivo. La búsqueda solo envía las palabras que escribes. Los archivos de los podcasts llegan directamente de cada editor, sin cuenta, cookies ni identificador del dispositivo. <a href="/privacy">Lee la política de privacidad</a>.</p>
    <h2>Value 4 Value</h2><p>Un Boost es un agradecimiento voluntario de tu parte a los creadores de un podcast. Akroasi abre tu propia billetera con los datos de los creadores; el pago se hace ahí. Akroasi nunca maneja, guarda ni se queda con parte de un Boost, y un Boost no desbloquea nada.</p>
    <h2>Código abierto</h2><p>Akroasi es software libre bajo la Licencia Pública General de GNU, versión 3 o posterior. ${out(APPLE_SOURCE, 'El código fuente de la app está en GitHub')}, y <a href="/source">el código fuente de este sitio</a> se puede descargar aquí.</p>
    <h2>Quién lo hace</h2><p>Meltemi Apps Ltd, Londres. ${out('https://meltemiapps.co.uk/akroasi/', 'meltemiapps.co.uk/akroasi')} · ${mail}</p>`],

  apps: ['Obtén Akroasi', 'Akroasi para iPhone, iPad, Mac y Apple TV en el App Store, con Apple Watch, y en la web en cualquier navegador moderno. CarPlay viene incluido en la app para iPhone.',
    `<p class="lead">Gratis en todas partes, sin anuncios, sin cuenta y sin rastreo.</p>` + platforms([
      ['iPhone y iPad', 'iOS 26 y iPadOS 26 o posterior. Descargas, widgets, Siri, subtítulos creados en tu dispositivo y sincronización con iCloud.', badge('download-on-the-app-store', L, 'Descárgalo en el App Store')],
      ['Mac', 'macOS 26 o posterior.', badge('download-on-the-mac-app-store', L, 'Descárgalo en el Mac App Store')],
      ['Apple TV', 'tvOS 26 o posterior. Tu biblioteca en la pantalla grande a través de tu iCloud.', badge('download-on-apple-tv', L, 'Descárgalo en el Apple TV')],
      ['Apple Watch', 'Un control remoto para tu iPhone, con capítulos y complicaciones. Incluido con la app para iPhone.', badge('download-on-the-app-store', L, 'Descárgalo en el App Store')],
      ['CarPlay', 'A continuación, tus programas, descargas y estaciones en la pantalla del auto.', badge('download-on-the-app-store', L, 'Descárgalo en el App Store')],
      ['Web', 'Este sitio, en una versión actual de Safari, Chrome, Edge o Firefox en una computadora, un celular o una tableta.', '<a class="prime" href="/">Abrir el reproductor</a>'],
      ['Televisores LG y Samsung', 'Para smart TV LG con webOS y Samsung con Tizen.', soon('Próximamente')],
      ['Android', 'Para celulares y tabletas Android.', soon('Próximamente')],
    ]) + `<h2>Pon el reproductor en tu pantalla de inicio</h2>` + list('<b>iPhone y iPad:</b> en Safari toca Compartir y luego Agregar a inicio.', '<b>Android:</b> en Chrome abre el menú y luego Agregar a la pantalla principal o Instalar app.', '<b>Mac:</b> en Safari elige Archivo y luego Agregar al Dock.', '<b>Computadora con Chrome o Edge:</b> usa el botón de instalar de la barra de direcciones.') +
    `<h2>Lo que solo pueden hacer las apps</h2><p>Una página web no puede hacer todo lo que hace una app. Esto necesita la app del App Store: la sincronización con iCloud, las descargas para escuchar sin conexión, los subtítulos creados en tu dispositivo, los widgets, Siri y Atajos, y el Apple Watch. CarPlay viene incluido en la app para iPhone. Todo lo demás está aquí.</p>`],

  privacy: ['Política de privacidad', 'Akroasi no recopila ningún dato. Sin cuentas, publicidad, analíticas, cookies ni rastreo, ni en la web ni en las apps.',
    `<p class="lead">En resumen: Akroasi no recopila ningún dato. No tiene cuentas, publicidad, analíticas, cookies ni rastreo. Tu biblioteca se queda en tu navegador, y Meltemi Apps Ltd no guarda nada sobre ti. La única excepción es si decides apoyarnos con un pago; consulta «Apoyar a Akroasi».</p>
    <p>Última actualización: ${UPDATED}. Esta política cubre el reproductor web de akroasi.online. Las apps para iPhone, iPad, Mac y Apple TV tienen ${out('https://meltemiapps.co.uk/akroasi/privacy/', 'su propia política')}, con el mismo compromiso.</p>
    <h2>Qué recopilamos</h2><p>Nada. El sitio no contiene código de analíticas, telemetría, informes de fallas, publicidad ni rastreo, ni cookies, ni scripts o fuentes de terceros, ni contenido de otros sitios excepto los podcasts que elijas. Nuestro servidor no guarda registros sobre los visitantes: su registro está desactivado.</p>
    <h2>Qué se queda en tu navegador</h2><p>Tus suscripciones, el historial de reproducción, las posiciones de reproducción, la cola “A continuación”, los clips, las estaciones, el historial de Boosts y la configuración se guardan en tu navegador (IndexedDB y almacenamiento local) en este dispositivo. La contraseña de la sincronización opcional y tu propia clave de Podcast Index, si las ingresas, también se guardan ahí y solo se envían adonde se necesitan. Si borras los datos del sitio en tu navegador, se elimina todo. Las copias de seguridad que descargas son archivos en tu dispositivo; las contraseñas no se incluyen en ellas.</p>
    <h2>Solicitudes de red que hace el reproductor</h2>` + table(['Solicitud', 'Destino', 'Cuándo'], [
      ['Feeds RSS', 'El editor de cada podcast. Cuando un editor no permite que las páginas web lean su feed, nuestro servidor lo obtiene en tu nombre y te lo pasa sin guardarlo.', 'Cuando abres o sigues un programa y cuando se actualiza la biblioteca'],
      ['Audio de los episodios', 'El editor o su proveedor de alojamiento, siempre directamente. Nunca a través de nuestro servidor.', 'Cuando reproduces un episodio'],
      ['Capítulos y transcripciones', 'El editor (a través de nuestro servidor solo si el editor no lo permite a las páginas web)', 'Cuando reproduces un episodio que los ofrece'],
      ['Ilustraciones', 'El editor o el directorio', 'Cuando se muestran; tu navegador puede guardarlas en caché'],
      ['Búsqueda de podcasts — directorio de podcasts de Apple (activada de manera predeterminada; se puede desactivar en Configuración)', 'Apple (itunes.apple.com; rss.marketingtools.apple.com a través de nuestro servidor para la lista de populares)', 'Solo lo que escribes en Buscar y las regiones de la tienda en las que se busca (la tuya, más Grecia y EE. UU.); el código de tu región para la lista de populares'],
      ['Búsqueda de podcasts — Podcast Index (activada de manera predeterminada)', 'Nuestro servidor, que agrega la clave del sitio y consulta api.podcastindex.org; o el índice directamente con tu propia clave', 'Solo lo que escribes en Buscar, y si el filtro Value está activado'],
      ['Enlaces para compartir', 'Nuestro servidor, que consulta a Podcast Index sobre el programa o el episodio', 'Cuando compartes, o abres un enlace compartido de /show/ o /episode/'],
      ['Sincronización con servidor propio (desactivada de manera predeterminada)', 'El servidor compatible con gPodder que indiques; a través de nuestro servidor solo si el tuyo no lo permite a las páginas web', 'Cuando la activas'],
    ]) + `
    <p>Tu región para los programas populares se obtiene de la zona horaria o el idioma de tu dispositivo, nunca de tu ubicación. Las búsquedas solo envían el texto que escribes: ninguna cuenta, identificador ni historial de búsqueda. Las solicitudes no llevan cookies, cuenta ni identificador del dispositivo, y el sitio no envía referente.</p>
    <h2>Nuestro servidor</h2><p>akroasi.online funciona en Cloudflare. Su pequeño programa solo sirve el sitio, lee los feeds públicos que los navegadores no pueden leer, firma las búsquedas en el directorio y, para los servidores de sincronización que lo necesitan, reenvía las solicitudes. No guarda nada ni registra nada; Cloudflare puede tratar datos de conexión, como tu dirección IP, para entregar y proteger el sitio, como cualquier proveedor de alojamiento.</p>
    <p>Los editores y proveedores de alojamiento reciben tu dirección IP cuando tu navegador obtiene sus archivos, como en cualquier solicitud web. Lo que hacen con ella se rige por sus propias políticas.</p>
    <h2>Value 4 Value</h2><p>Los Boosts y los enlaces de apoyo abren tu propia app de billetera o el sitio web del editor. El sitio nunca guarda dinero, datos de pago ni claves de billeteras. La lista de los Boosts que iniciaste se guarda solo en tu navegador.</p>
    <h2>Apoyar a Akroasi</h2><p>Si decides apoyar a Akroasi, el enlace abre una página de pago que maneja Stripe. Stripe recopila tus datos de pago y tu correo según su propia política de privacidad. Nosotros vemos tu nombre, tu correo, el monto y el estado del pago, pero nunca el número completo de tu tarjeta. Los usamos solo para recibos, reembolsos y nuestros registros contables legales. El reproductor no sabe si pagaste.</p>
    <h2>Niños</h2><p>El sitio no recopila a sabiendas información de nadie, incluidos los niños.</p>
    <h2>Cambios</h2><p>Los cambios a esta política se publican aquí y en el código fuente del sitio.</p>
    <h2>Contacto</h2><p>Akroasi es publicado por Meltemi Apps Ltd, registrada en Inglaterra y Gales (número de empresa 17618449), 5th Floor, 167-169 Great Portland Street, London W1W 5PF, Reino Unido. ${mail}</p>
    <p>Esta política se muestra en inglés, griego, español, italiano y francés. Si una traducción difiere, se aplica la versión en inglés.</p>`],

  support: ['Soporte', 'Ayuda con Akroasi en la web y en las apps: encontrar podcasts, sincronización, Boosts, idiomas y reproducción.',
    `<p class="lead">¿Necesitas ayuda? Escribe a ${mail} y te responderemos en unos pocos días hábiles.</p>` + faq([
      ['¿Cómo encuentro un podcast?', 'Abre Buscar y escribe el nombre de un programa, un tema o una persona. Los resultados vienen de Podcast Index y del directorio de podcasts de Apple, y el nombre de una persona también muestra los episodios en los que aparece. Toca un programa para escucharlo primero, o Seguir para agregarlo. Activa “Con Value 4 Value” para ver solo los programas que aceptan Boosts. Si un programa no aparece, desplázate hasta el final de Buscar, toca “Agregar con un enlace” y pega el enlace de su feed (también funcionan los enlaces podcast://, feed:// e itpc://).'],
      ['¿Cómo traigo mis programas desde otra app?', 'Exporta un archivo OPML en la otra app. Luego abre Configuración, Avanzado, Importar OPML aquí y elige el archivo. Para pasar a Akroasi en iPhone, iPad o Mac, o salir de él, usa Exportar OPML en Configuración › Avanzado de la app.'],
      ['¿Necesito una cuenta?', 'No. No hay ninguna cuenta que crear. Tu biblioteca vive en este navegador. Para guardar una copia, usa Configuración › Avanzado › Exportar copia de seguridad.'],
      ['¿Cómo sincronizo entre mis dispositivos?', 'La sincronización está desactivada de manera predeterminada, y todo funciona sin ella. La sincronización con iCloud solo está en las apps de Apple, porque una página web no puede acceder a tu iCloud. Si tienes un servidor compatible con gPodder (por ejemplo, Nextcloud con gPodder Sync), abre Configuración, Sincronización en la nube, e ingresa su dirección: tus programas y posiciones te seguirán entre este sitio y las apps. No operamos ningún servicio de sincronización y nunca vemos tus datos.'],
      ['¿Puedo escuchar sin conexión?', 'El reproductor se abre sin conexión y muestra tu biblioteca, pero los episodios se reproducen en streaming desde sus editores. Un navegador no puede guardar de forma confiable archivos de audio grandes, así que las descargas están en las apps.'],
      ['¿Funcionan las teclas multimedia y la pantalla bloqueada?', 'Sí. Las teclas de reproducir, pausar y saltar de tu teclado, los botones de los audífonos y la pantalla bloqueada de tu celular controlan el reproductor. En el teclado, la barra espaciadora reproduce y pausa, las flechas izquierda y derecha saltan, Ctrl o Cmd con las flechas cambia de capítulo, y Ctrl o Cmd + F busca.'],
      ['¿Qué es un Boost?', 'Algunos programas publican datos de Value 4 Value para que quienes los escuchan puedan agradecerles directamente. Toca el botón del rayo en En reproducción, elige una cantidad en sats y agrega un mensaje si quieres. Akroasi abre tu propia billetera Lightning con el pago listo, o muestra un código para la billetera de tu celular; ahí lo confirmas. Akroasi nunca maneja, guarda ni se queda con parte de ningún pago, y un Boost no desbloquea nada.'],
      ['¿Qué idiomas habla Akroasi?', 'Inglés, griego, español (España y México), italiano y francés. El sitio sigue el idioma de tu navegador; para cambiarlo, abre Configuración, Apariencia, Idioma. Los podcasts están en el idioma que use su editor.'],
      ['Un episodio no se reproduce o un programa no se actualiza', 'Akroasi obtiene todo directamente del editor del programa, así que un programa puede no estar disponible cuando su proveedor de alojamiento falla. Revisa tu conexión y vuelve a intentarlo más tarde. Algunos programas antiguos ofrecen su audio solo sin cifrado (http); una página segura no puede reproducirlo, así que el reproductor te ofrece abrir el archivo en una pestaña nueva.'],
      ['¿Akroasi recopila mis datos?', 'No. No hay cuentas, analíticas, cookies, publicidad ni rastreo. Consulta la <a href="/privacy">política de privacidad</a> para ver cada solicitud de red que hace el reproductor.'],
      ['Reportar un error o un problema de seguridad', `Escribe a ${mail}. Para problemas de seguridad, pon “Seguridad” en el asunto en lugar de publicarlo. Akroasi es de código abierto; también puedes leer ${out(APPLE_SOURCE, 'el código en GitHub')}.`],
    ])],

  terms: ['Términos del servicio', 'Los términos breves para usar Akroasi, el reproductor de podcasts gratuito y de código abierto, en la web.',
    `<p>Última actualización: 1 de enero de 2027</p><ol>
    <li><b>La app.</b> Akroasi, en este sitio y en el App Store, es un reproductor de podcasts gratuito y de código abierto, publicado bajo la Licencia Pública General de GNU, versión 3 (GPLv3). Puedes usarlo, copiarlo y modificarlo según esa licencia.</li>
    <li><b>Contenido.</b> Los podcasts los publican terceros. No los alojamos, controlamos ni respaldamos, y no somos responsables de su contenido, disponibilidad ni exactitud. Los términos de cada editor se aplican a su contenido.</li>
    <li><b>Tu uso.</b> Usa el sitio de forma legal. No lo uses para infringir los derechos de nadie, incluidos los derechos de autor sobre el contenido de los podcasts que recortes en clips, y no uses nuestro servidor para nada que no sea escuchar con el reproductor.</li>
    <li><b>Pagos.</b> Los Boosts de Value 4 Value y los enlaces de financiamiento te llevan a servicios que tú eliges, como tu app de billetera o el sitio web de un editor. Cualquier pago es entre tú y ese servicio. Nunca procesamos ni guardamos esos pagos. Aparte, puedes apoyar a Akroasi con un pago voluntario a Meltemi Apps Ltd, que maneja Stripe. No es obligatorio y no desbloquea nada. Puedes pedir el reembolso completo dentro de 14 días en support@meltemiapps.co.uk.</li>
    <li><b>Sincronización.</b> La sincronización opcional usa un servidor que tú administras (o, en las apps de Apple, tu cuenta de iCloud). No operamos ningún servicio de sincronización.</li>
    <li><b>Sin garantía.</b> El sitio y la app se ofrecen “tal cual”, sin garantía de ningún tipo, según lo establecido en la licencia GPLv3. En la medida en que la ley lo permita, no somos responsables de ninguna pérdida derivada de su uso.</li>
    <li><b>Cambios.</b> Podemos actualizar estos términos. La versión vigente siempre está en esta página y en el código fuente.</li>
    <li><b>Legislación aplicable.</b> Estos términos se rigen por las leyes de Inglaterra y Gales, sin perjuicio de las protecciones obligatorias para consumidores del lugar donde vivas.</li></ol>
    <p>Contacto: ${mail}</p><p>Akroasi es publicado por Meltemi Apps Ltd, registrada en Inglaterra y Gales (número de empresa 17618449), 5th Floor, 167-169 Great Portland Street, London W1W 5PF, Reino Unido.</p>`],

  licence: ['Licencia', 'Akroasi es software libre bajo la Licencia Pública General de GNU, versión 3 o posterior, con un permiso adicional para el App Store.',
    `<p class="lead">Akroasi es software libre: puedes redistribuirlo y modificarlo según los términos de la Licencia Pública General de GNU publicada por la Free Software Foundation, ya sea la versión 3 de la Licencia o (a tu elección) cualquier versión posterior.</p>
    <p>Se distribuye con la esperanza de que sea útil, pero sin ninguna garantía; ni siquiera la garantía implícita de comerciabilidad o idoneidad para un propósito particular. Consulta la licencia para más detalles.</p>
    <p><a href="/license.txt">El texto completo de la GNU GPL versión 3</a> · ${out(GPL, 'gnu.org')}</p>
    <h2>Permiso adicional para tiendas de apps</h2><p>Conforme a la sección 7 de la GPL, los titulares de los derechos de autor otorgan un permiso adicional: una obra basada en Akroasi puede distribuirse a través del App Store de Apple, o de una tienda similar cuyos términos agreguen restricciones como límites de dispositivos, siempre que su Código Fuente Correspondiente esté disponible como lo exige la licencia. <a href="/appstore-exception.txt">Lee el permiso</a>.</p>
    <h2>Derechos de autor</h2><p>© 2026 Meltemi Apps Ltd. El trabajo de otras personas incluido en este sitio aparece en los <a href="/third-party">créditos</a>.</p>`],

  source: ['Código fuente', 'El código fuente de Akroasi: las apps en GitHub y este sitio web como descarga.',
    `<p class="lead">Akroasi es de código abierto bajo la GNU GPL, versión 3 o posterior.</p>` + list(
      `${out(APPLE_SOURCE, 'Akroasi para iPhone, iPad, Mac y Apple TV en GitHub')}`,
      `${out(WEB_SOURCE, 'Este sitio web y el reproductor web en GitHub')}`,
      `<a href="${SOURCE}" download>Este sitio web y el reproductor web, como archivo ZIP</a>: módulos de JavaScript simple, el Cloudflare Worker, el script de compilación y las pruebas.`) +
    `<p>El reproductor web no usa ningún framework ni scripts de terceros. Para compilarlo: <code>npm install</code>, luego <code>npm test</code> y <code>npm run build</code>. Consulta el archivo README incluido en la descarga.</p>`],

  'third-party': ['Créditos', 'El software libre y los servicios con los que está hecho Akroasi en la web.',
    `<p>Akroasi en la web está escrito por Meltemi Apps Ltd. Incluye este trabajo de otras personas, cada uno bajo su propia licencia:</p>` + list(
      `Iconos de ${out('https://lucide.dev', 'Lucide')} (licencia ISC).`,
      `${out('https://github.com/kazuhikoarase/qrcode-generator', 'qrcode-generator')} de Kazuhiko Arase, para los códigos de Boost (licencia MIT).`,
      'Las insignias del App Store, del Mac App Store y del Apple TV son de Apple y se usan según lo describen las pautas de Apple. Apple, el logotipo de Apple, iPhone, iPad, Mac, Apple TV, Apple Watch y CarPlay son marcas comerciales de Apple Inc.') +
    `<h2>Directorios</h2>` + list(`${out('https://podcastindex.org', 'Podcast Index')}, el directorio abierto de Podcasting 2.0.`, 'El directorio y las listas de éxitos de podcasts de Apple.') +
    `<p>Los podcasts, sus ilustraciones, capítulos y transcripciones pertenecen a sus editores. <a href="/third-party.txt">Lista en texto simple</a>.</p>`],
};
export { APP_STORE };
