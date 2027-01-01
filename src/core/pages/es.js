import { APP_STORE, APPLE_SOURCE, SOURCE, WEB_SOURCE, UPDATED, GPL, out, mail, list, faq, table, badge, platforms, soon, shots } from './shared.js';

const L = 'es';
export default {
  about: ['Acerca de Akroasi', 'Akroasi es un reproductor de Podcasting 2.0 gratuito y de código abierto para iPhone, iPad, Mac, Apple TV y la web, sin cuenta, sin anuncios y sin rastreo.',
    `<p class="lead">Podcasting 2.0 abierto y privado. Sigue cualquier programa que tenga un feed RSS, lee las transcripciones mientras escuchas, salta de un capítulo a otro y da las gracias a quienes hacen tus programas. Sin cuentas, sin anuncios, sin rastreo.</p>
    <p><a class="prime" href="/">Abrir el reproductor</a> ${badge('download-on-the-app-store', L, 'Descargar en el App Store')}</p>
    ${shots(['Escuchar ahora en el reproductor web', 'En reproducción, con capítulos', 'La página de un programa con sus episodios', 'Una transcripción que sigue al audio'])}
    <h2>Qué hace</h2>` + list(
      'Un solo cuadro de búsqueda para el Podcast Index y el directorio de podcasts de Apple: encuentra programas por título, presentador o productor, y episodios por invitado. Filtra los programas que aceptan Value 4 Value.',
      'Añade cualquier programa con su enlace RSS, e importa o exporta tus programas como archivo OPML.',
      'Capítulos con títulos e ilustraciones, y transcripciones que siguen al audio y en las que se puede buscar.',
      'A continuación, velocidad de reproducción, temporizador (también hasta el final de un capítulo o episodio) y ajustes por programa con salto de intros y cierres.',
      'Emisoras: tus propias mezclas de programas. Clips: guarda un momento y compártelo.',
      'Podcasting 2.0: personas, ubicaciones, fragmentos, enlaces de financiación, feeds bloqueados y emisiones en directo.',
      'Value 4 Value: envía un Boost a quienes están detrás de un programa desde tu propio monedero Lightning.',
      'En inglés, griego, español (de España y de México), italiano y francés.') + `
    <h2>El reproductor web</h2><p>Este sitio es el propio Akroasi, en cualquier navegador moderno de un móvil, una tableta o un ordenador. Guarda tu biblioteca en el navegador, funciona con las teclas multimedia del teclado y con la pantalla de bloqueo del móvil, se abre sin conexión con tu biblioteca y se puede instalar como una app. Algunas cosas solo las pueden hacer las apps: la sincronización con iCloud, las descargas, los subtítulos creados en el dispositivo, los widgets, Siri y el Apple Watch. CarPlay viene incluido en la app para iPhone. <a href="/apps">Ver todas las plataformas</a>.</p>
    <h2>Privacidad</h2><p>Akroasi no recopila ningún dato. Tus programas, tu historial y tus ajustes se quedan en tu dispositivo. La búsqueda solo envía las palabras que escribes. Los archivos de los podcasts llegan directamente de cada editor, sin cuenta, cookies ni identificador de dispositivo. <a href="/privacy">Lee la política de privacidad</a>.</p>
    <h2>Value 4 Value</h2><p>Un Boost es un agradecimiento voluntario tuyo a los creadores de un podcast. Akroasi abre tu propio monedero con los datos de los creadores; el pago se hace allí. Akroasi nunca gestiona, guarda ni se queda con parte de un Boost, y un Boost no desbloquea nada.</p>
    <h2>Código abierto</h2><p>Akroasi es software libre con la Licencia Pública General de GNU, versión 3 o posterior. ${out(APPLE_SOURCE, 'El código fuente de la app está en GitHub')}, y <a href="/source">el código fuente de este sitio</a> se puede descargar aquí.</p>
    <h2>Quién lo hace</h2><p>Meltemi Apps Ltd, Londres. ${out('https://meltemiapps.co.uk/akroasi/', 'meltemiapps.co.uk/akroasi')} · ${mail}</p>`],

  apps: ['Consigue Akroasi', 'Akroasi para iPhone, iPad, Mac y Apple TV en el App Store, con Apple Watch, y en la web en cualquier navegador moderno. CarPlay viene incluido en la app para iPhone.',
    `<p class="lead">Gratis en todas partes, sin anuncios, sin cuenta y sin rastreo.</p>` + platforms([
      ['iPhone y iPad', 'iOS 26 y iPadOS 26 o posterior. Descargas, widgets, Siri, subtítulos creados en el dispositivo y sincronización con iCloud.', badge('download-on-the-app-store', L, 'Descargar en el App Store')],
      ['Mac', 'macOS 26 o posterior.', badge('download-on-the-mac-app-store', L, 'Descargar en el Mac App Store')],
      ['Apple TV', 'tvOS 26 o posterior. Tu biblioteca en la pantalla grande a través de tu iCloud.', badge('download-on-apple-tv', L, 'Descargar en el Apple TV')],
      ['Apple Watch', 'Un mando a distancia para tu iPhone, con capítulos y complicaciones. Incluido con la app de iPhone.', badge('download-on-the-app-store', L, 'Descargar en el App Store')],
      ['CarPlay', 'A continuación, tus programas, descargas y emisoras en la pantalla del coche.', badge('download-on-the-app-store', L, 'Descargar en el App Store')],
      ['Web', 'Este sitio, en una versión actual de Safari, Chrome, Edge o Firefox en un ordenador, un móvil o una tableta.', '<a class="prime" href="/">Abrir el reproductor</a>'],
      ['Televisores LG y Samsung', 'Para smart TV LG con webOS y Samsung con Tizen.', soon('Próximamente')],
      ['Android', 'Para móviles y tabletas Android.', soon('Próximamente')],
    ]) + `<h2>Pon el reproductor en tu pantalla de inicio</h2>` + list('<b>iPhone y iPad:</b> en Safari, toca Compartir y luego «Añadir a pantalla de inicio».', '<b>Android:</b> en Chrome, abre el menú y luego «Añadir a pantalla de inicio» o «Instalar aplicación».', '<b>Mac:</b> en Safari, elige Archivo y luego «Añadir al Dock».', '<b>Ordenador con Chrome o Edge:</b> usa el botón de instalar de la barra de direcciones.') +
    `<h2>Lo que solo pueden hacer las apps</h2><p>Una página web no puede hacer todo lo que hace una app. Para esto necesitas la app del App Store: sincronización con iCloud, descargas para escuchar sin conexión, subtítulos creados en el dispositivo, widgets, Siri y Atajos, y el Apple Watch. CarPlay viene incluido en la app para iPhone. Todo lo demás está aquí.</p>`],

  privacy: ['Política de privacidad', 'Akroasi no recopila ningún dato. Sin cuentas, publicidad, analíticas, cookies ni rastreo, ni en la web ni en las apps.',
    `<p class="lead">En resumen: Akroasi no recopila ningún dato. No tiene cuentas, publicidad, analíticas, cookies ni rastreo. Tu biblioteca se queda en tu navegador, y Meltemi Apps Ltd no guarda nada sobre ti. La única excepción es si decides apoyarnos con un pago; consulta «Apoyar Akroasi».</p>
    <p>Última actualización: ${UPDATED}. Esta política se aplica al reproductor web de akroasi.online. Las apps para iPhone, iPad, Mac y Apple TV tienen ${out('https://meltemiapps.co.uk/akroasi/privacy/', 'su propia política')}, con el mismo compromiso.</p>
    <h2>Qué recopilamos</h2><p>Nada. El sitio no contiene código de analíticas, telemetría, informes de fallos, publicidad ni rastreo; no usa cookies ni scripts o fuentes de terceros, y no carga contenido de otros sitios salvo los podcasts que eliges. Nuestro servidor no guarda registros sobre los visitantes: el registro está desactivado.</p>
    <h2>Qué se queda en tu navegador</h2><p>Tus suscripciones, el historial de escucha, las posiciones de reproducción, la cola «A continuación», los clips, las emisoras, el historial de Boosts y los ajustes se guardan en tu navegador (IndexedDB y almacenamiento local) en este dispositivo. La contraseña de la sincronización opcional y tu propia clave del Podcast Index, si las introduces, también se guardan ahí y solo se envían adonde hacen falta. Si borras los datos del sitio en tu navegador, se elimina todo. Las copias de seguridad que descargas son archivos de tu dispositivo; las contraseñas no se incluyen en ellas.</p>
    <h2>Solicitudes de red que hace el reproductor</h2>` + table(['Solicitud', 'Destino', 'Cuándo'], [
      ['Feeds RSS', 'El editor de cada podcast. Cuando un editor no permite que las páginas web lean su feed, nuestro servidor lo obtiene en tu nombre y te lo devuelve sin guardarlo.', 'Cuando abres o sigues un programa y cuando se actualiza la biblioteca'],
      ['Audio de los episodios', 'El editor o su proveedor de alojamiento, siempre directamente. Nunca a través de nuestro servidor.', 'Cuando reproduces un episodio'],
      ['Capítulos y transcripciones', 'El editor (a través de nuestro servidor solo si el editor no lo permite a las páginas web)', 'Cuando reproduces un episodio que los ofrece'],
      ['Ilustraciones', 'El editor o el directorio', 'Cuando se muestran; tu navegador puede guardarlas en caché'],
      ['Búsqueda de podcasts — directorio de podcasts de Apple (activada por omisión; se puede desactivar en Ajustes)', 'Apple (itunes.apple.com; rss.marketingtools.apple.com a través de nuestro servidor para la lista de populares)', 'Solo lo que escribes en Buscar y las regiones de la tienda en las que se busca (la tuya, más Grecia y EE. UU.); el código de tu región para la lista de populares'],
      ['Búsqueda de podcasts — Podcast Index (activada por omisión)', 'Nuestro servidor, que añade la clave del sitio y consulta api.podcastindex.org; o directamente el índice con tu propia clave', 'Solo lo que escribes en Buscar, y si el filtro Value está activado'],
      ['Enlaces para compartir', 'Nuestro servidor, que consulta al Podcast Index sobre el programa o el episodio', 'Cuando compartes, o cuando abres un enlace /show/ o /episode/ compartido'],
      ['Sincronización con servidor propio (desactivada por omisión)', 'El servidor compatible con gPodder que indiques; a través de nuestro servidor solo si el tuyo no lo permite a las páginas web', 'Cuando la activas'],
    ]) + `
    <p>Tu región para los programas populares se deduce de la zona horaria o el idioma de tu dispositivo, nunca de tu ubicación. Las búsquedas solo envían el texto escrito: ni cuenta, ni identificador, ni historial de búsqueda. Las solicitudes no llevan cookies, cuenta ni identificador de dispositivo, y el sitio no envía referente (referrer).</p>
    <h2>Nuestro servidor</h2><p>akroasi.online funciona en Cloudflare. Su pequeño programa solo sirve el sitio, lee los feeds públicos que los navegadores no pueden leer, firma las búsquedas en el directorio y, para los servidores de sincronización que lo necesitan, reenvía las solicitudes. No guarda nada ni registra nada; Cloudflare puede tratar datos de conexión como tu dirección IP para entregar y proteger el sitio, como hace cualquier proveedor de alojamiento.</p>
    <p>Los editores y sus proveedores de alojamiento reciben tu dirección IP cuando tu navegador descarga sus archivos, como en cualquier solicitud web. Lo que hagan con ella se rige por sus propias políticas.</p>
    <h2>Value 4 Value</h2><p>Los Boosts y los enlaces de apoyo abren tu propia app de monedero o el sitio web del editor. El sitio nunca guarda dinero, datos de pago ni claves de monedero. La lista de los Boosts que has iniciado se guarda solo en tu navegador.</p>
    <h2>Apoyar Akroasi</h2><p>Si decides apoyar Akroasi, el enlace abre una página de pago gestionada por Stripe. Stripe recoge tus datos de pago y tu dirección de correo según su propia política de privacidad. Nosotros vemos tu nombre, tu correo, el importe y el estado del pago, pero nunca el número completo de tu tarjeta. Los usamos solo para recibos, reembolsos y nuestros registros contables legales. El reproductor no sabe si has pagado.</p>
    <h2>Menores</h2><p>El sitio no recopila a sabiendas información de nadie, menores incluidos.</p>
    <h2>Cambios</h2><p>Los cambios en esta política se publican aquí y en el código fuente del sitio.</p>
    <h2>Contacto</h2><p>Akroasi lo publica Meltemi Apps Ltd, sociedad registrada en Inglaterra y Gales (número de sociedad 17618449), 5th Floor, 167-169 Great Portland Street, London W1W 5PF, Reino Unido. ${mail}</p>
    <p>Esta política se muestra en inglés, griego, español, italiano y francés. Si una traducción difiere, prevalece la versión en inglés.</p>`],

  support: ['Soporte', 'Ayuda con Akroasi en la web y en las apps: buscar podcasts, sincronización, Boosts, idiomas y reproducción.',
    `<p class="lead">¿Necesitas ayuda? Escribe a ${mail} y te responderemos en unos pocos días laborables.</p>` + faq([
      ['¿Cómo encuentro un podcast?', 'Abre Buscar y escribe el nombre de un programa, un tema o una persona. Los resultados vienen del Podcast Index y del directorio de podcasts de Apple, y el nombre de una persona también muestra los episodios en los que aparece. Toca un programa para escucharlo primero, o Seguir para añadirlo. Activa «Con Value 4 Value» para ver solo los programas que aceptan Boosts. Si un programa no aparece, desplázate hasta el final de Buscar, toca «Añadir con un enlace» y pega el enlace de su feed (también funcionan los enlaces podcast://, feed:// e itpc://).'],
      ['¿Cómo traigo mis programas desde otra app?', 'Exporta un archivo OPML en la otra app. Luego abre Ajustes › Avanzado › Importar OPML aquí y elige el archivo. Para pasar a Akroasi en iPhone, iPad o Mac, o salir de él, usa Exportar OPML en Ajustes › Avanzado de la app.'],
      ['¿Necesito una cuenta?', 'No. No hay ninguna cuenta que crear. Tu biblioteca vive en este navegador. Para guardar una copia, usa Ajustes › Avanzado › Exportar copia de seguridad.'],
      ['¿Cómo sincronizo mis dispositivos?', 'La sincronización está desactivada por omisión, y todo funciona sin ella. La sincronización con iCloud solo está en las apps de Apple, porque una página web no puede acceder a tu iCloud. Si tienes un servidor compatible con gPodder (por ejemplo, Nextcloud con gPodder Sync), abre Ajustes › Sincronización en la nube e introduce su dirección: tus programas y posiciones te acompañarán entre este sitio y las apps. No ofrecemos ningún servicio de sincronización y nunca vemos tus datos.'],
      ['¿Puedo escuchar sin conexión?', 'El reproductor se abre sin conexión y muestra tu biblioteca, pero los episodios se reproducen en streaming desde sus editores. Un navegador no puede guardar de forma fiable archivos de audio grandes, así que las descargas están en las apps.'],
      ['¿Funcionan las teclas multimedia y la pantalla de bloqueo?', 'Sí. Las teclas de reproducir, pausar y saltar del teclado, los botones de los auriculares y la pantalla de bloqueo del móvil controlan el reproductor. En el teclado, la barra espaciadora reproduce y pausa, las flechas izquierda y derecha saltan, Ctrl o Cmd con las flechas pasa de un capítulo a otro, y Ctrl o Cmd + F busca.'],
      ['¿Qué es un Boost?', 'Algunos programas publican datos de Value 4 Value para que los oyentes puedan darles las gracias directamente. Toca el botón del rayo en En reproducción, elige una cantidad en sats y, si quieres, añade un mensaje. Akroasi abre tu propio monedero Lightning con el pago preparado, o muestra un código para el monedero de tu móvil; lo confirmas allí. Akroasi nunca gestiona, guarda ni se queda con parte de ningún pago, y un Boost no desbloquea nada.'],
      ['¿En qué idiomas está Akroasi?', 'Inglés, griego, español (de España y de México), italiano y francés. El sitio sigue el idioma de tu navegador; para cambiarlo, abre Ajustes › Apariencia › Idioma. Los podcasts están en el idioma que use su editor.'],
      ['Un episodio no se reproduce o un programa no se actualiza', 'Akroasi lo obtiene todo directamente del editor del programa, así que un programa puede no estar disponible cuando su alojamiento falla. Comprueba tu conexión y vuelve a intentarlo más tarde. Algunos programas antiguos solo ofrecen su audio sin cifrar (http); una página segura no puede reproducirlo, así que el reproductor te ofrece abrir el archivo en una pestaña nueva.'],
      ['¿Recopila Akroasi mis datos?', 'No. No hay cuentas, analíticas, cookies, publicidad ni rastreo. Consulta la <a href="/privacy">política de privacidad</a> para ver todas las solicitudes de red que hace el reproductor.'],
      ['Informar de un error o de un problema de seguridad', `Escribe a ${mail}. Para problemas de seguridad, pon «Seguridad» en el asunto en lugar de publicarlo. Akroasi es de código abierto; también puedes leer ${out(APPLE_SOURCE, 'el código en GitHub')}.`],
    ])],

  terms: ['Condiciones del servicio', 'Las breves condiciones de uso de Akroasi, el reproductor de podcasts gratuito y de código abierto, en la web.',
    `<p>Última actualización: 1 de enero de 2027</p><ol>
    <li><b>La app.</b> Akroasi, en este sitio y en el App Store, es un reproductor de podcasts gratuito y de código abierto, publicado con la Licencia Pública General de GNU, versión 3 (GPLv3). Puedes usarlo, copiarlo y modificarlo según esa licencia.</li>
    <li><b>Contenido.</b> Los podcasts los publican terceros. No los alojamos, no los controlamos ni los respaldamos, y no somos responsables de su contenido, disponibilidad o exactitud. Al contenido de cada editor se le aplican sus propias condiciones.</li>
    <li><b>Tu uso.</b> Usa el sitio de forma lícita. No lo uses para infringir los derechos de nadie, incluidos los derechos de autor del contenido de podcasts del que recortes clips, y no uses nuestro servidor para nada que no sea escuchar con el reproductor.</li>
    <li><b>Pagos.</b> Los Boosts de Value 4 Value y los enlaces de financiación te llevan a servicios que eliges tú, como tu app de monedero o el sitio web de un editor. Cualquier pago es entre tú y ese servicio. Nunca procesamos ni guardamos esos pagos. Aparte, puedes apoyar Akroasi con un pago voluntario a Meltemi Apps Ltd, gestionado por Stripe. No es obligatorio y no desbloquea nada. Puedes pedir el reembolso íntegro en un plazo de 14 días en support@meltemiapps.co.uk.</li>
    <li><b>Sincronización.</b> La sincronización opcional usa un servidor que gestionas tú (o, en las apps de Apple, tu cuenta de iCloud). No ofrecemos ningún servicio de sincronización.</li>
    <li><b>Sin garantía.</b> El sitio y la app se ofrecen «tal cual», sin garantía de ningún tipo, según lo establecido en la GPLv3. En la medida en que la ley lo permita, no somos responsables de ninguna pérdida derivada de su uso.</li>
    <li><b>Cambios.</b> Podemos actualizar estas condiciones. La versión vigente está siempre en esta página y en el código fuente.</li>
    <li><b>Ley aplicable.</b> Estas condiciones se rigen por las leyes de Inglaterra y Gales, sin perjuicio de las protecciones obligatorias para consumidores del lugar donde vivas.</li></ol>
    <p>Contacto: ${mail}</p><p>Akroasi lo publica Meltemi Apps Ltd, sociedad registrada en Inglaterra y Gales (número de sociedad 17618449), 5th Floor, 167-169 Great Portland Street, London W1W 5PF, Reino Unido.</p>`],

  licence: ['Licencia', 'Akroasi es software libre con la Licencia Pública General de GNU, versión 3 o posterior, con un permiso adicional para el App Store.',
    `<p class="lead">Akroasi es software libre: puedes redistribuirlo y modificarlo según los términos de la Licencia Pública General de GNU publicada por la Free Software Foundation, ya sea la versión 3 de la Licencia o (a tu elección) cualquier versión posterior.</p>
    <p>Se distribuye con la esperanza de que sea útil, pero sin ninguna garantía; ni siquiera la garantía implícita de comerciabilidad o idoneidad para un fin determinado. Consulta la licencia para más detalles.</p>
    <p><a href="/license.txt">El texto completo de la GNU GPL versión 3</a> · ${out(GPL, 'gnu.org')}</p>
    <h2>Permiso adicional para tiendas de apps</h2><p>En virtud del apartado 7 de la GPL, los titulares de los derechos de autor conceden un permiso adicional: una obra basada en Akroasi puede distribuirse a través del App Store de Apple, o de una tienda similar cuyas condiciones añadan restricciones como límites de dispositivos, siempre que su Código Fuente Correspondiente esté disponible como exige la licencia. <a href="/appstore-exception.txt">Lee el permiso</a>.</p>
    <h2>Derechos de autor</h2><p>© 2026 Meltemi Apps Ltd. El trabajo de otras personas incluido en este sitio aparece en los <a href="/third-party">créditos</a>.</p>`],

  source: ['Código fuente', 'El código fuente de Akroasi: las apps en GitHub y este sitio web como descarga.',
    `<p class="lead">Akroasi es de código abierto con la GNU GPL, versión 3 o posterior.</p>` + list(
      `${out(APPLE_SOURCE, 'Akroasi para iPhone, iPad, Mac y Apple TV en GitHub')}`,
      `${out(WEB_SOURCE, 'Este sitio web y el reproductor web en GitHub')}`,
      `<a href="${SOURCE}" download>Este sitio web y el reproductor web, como archivo ZIP</a>: módulos de JavaScript sin más, el Cloudflare Worker, el script de compilación y las pruebas.`) +
    `<p>El reproductor web no tiene framework ni scripts de terceros. Para compilarlo: <code>npm install</code>, luego <code>npm test</code> y <code>npm run build</code>. Consulta el README de la descarga.</p>`],

  'third-party': ['Créditos', 'El software libre y los servicios con los que está hecho Akroasi en la web.',
    `<p>Akroasi en la web lo ha escrito Meltemi Apps Ltd. Incluye este trabajo de otras personas, cada uno con su propia licencia:</p>` + list(
      `Iconos de ${out('https://lucide.dev', 'Lucide')} (licencia ISC).`,
      `${out('https://github.com/kazuhikoarase/qrcode-generator', 'qrcode-generator')}, de Kazuhiko Arase, para los códigos de los Boosts (licencia MIT).`,
      'Las insignias del App Store, el Mac App Store y el Apple TV son de Apple y se usan como indican las directrices de Apple. Apple, el logotipo de Apple, iPhone, iPad, Mac, Apple TV, Apple Watch y CarPlay son marcas comerciales de Apple Inc.') +
    `<h2>Directorios</h2>` + list(`${out('https://podcastindex.org', 'El Podcast Index')}, el directorio abierto de Podcasting 2.0.`, 'El directorio y las listas de éxitos de podcasts de Apple.') +
    `<p>Los podcasts, sus ilustraciones, capítulos y transcripciones pertenecen a sus editores. <a href="/third-party.txt">Lista en texto plano</a>.</p>`],
};
export { APP_STORE };
