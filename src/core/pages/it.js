import { APP_STORE, APPLE_SOURCE, SOURCE, WEB_SOURCE, UPDATED, GPL, out, mail, list, faq, table, badge, platforms, soon, shots } from './shared.js';

const L = 'it';
export default {
  about: ['Informazioni su Akroasi', "Akroasi è un player Podcasting 2.0 gratuito e open source per iPhone, iPad, Mac, Apple TV e il web, senza account, senza pubblicità e senza tracciamento.",
    `<p class="lead">Podcasting 2.0 aperto e riservato. Segui qualsiasi programma con un feed RSS, leggi le trascrizioni mentre ascolti, passa da un capitolo all'altro e ringrazia chi crea i tuoi programmi. Niente account, niente pubblicità, niente tracciamento.</p>
    <p><a class="prime" href="/">Apri il player</a> ${badge('download-on-the-app-store', L, 'Scarica su App Store')}</p>
    ${shots(['Ascolta ora nel player web', 'In riproduzione con i capitoli', 'La pagina di un programma con i suoi episodi', "Una trascrizione che segue l'audio"])}
    <h2>Cosa fa</h2>` + list(
      "Un'unica casella di ricerca sul Podcast Index e sulla directory dei podcast di Apple: trova programmi per titolo, conduttore o produttore, ed episodi per ospite. Filtra i programmi che accettano Value 4 Value.",
      'Aggiungi qualsiasi programma dal suo link RSS e importa o esporta i tuoi programmi come file OPML.',
      'Capitoli con titoli e immagini, e trascrizioni che seguono l\'ascolto e in cui puoi cercare.',
      "In coda, velocità di riproduzione, timer di spegnimento (anche a fine capitolo o episodio) e impostazioni per programma con salto di intro e chiusure.",
      'Stazioni: i tuoi mix di programmi. Clip: salva un momento e condividilo.',
      'Podcasting 2.0: persone, luoghi, soundbite, link di finanziamento, feed protetti ed episodi live.',
      'Value 4 Value: invia un Boost a chi sta dietro un programma dal tuo wallet Lightning.',
      'In inglese, greco, spagnolo (Spagna e Messico), italiano e francese.') + `
    <h2>Il player web</h2><p>Questo sito è Akroasi stessa, in qualsiasi browser moderno su telefono, tablet o computer. Conserva la tua libreria nel browser, funziona con i tasti multimediali della tastiera e con la schermata di blocco del telefono, si apre offline con la tua libreria e si può installare come un'app. Alcune cose le possono fare solo le app: sincronizzazione iCloud, download, sottotitoli creati sul dispositivo, widget, Siri e Apple Watch. CarPlay è incluso in Akroasi per iPhone. <a href="/apps">Vedi tutte le piattaforme</a>.</p>
    <h2>Privacy</h2><p>Akroasi non raccoglie dati. I tuoi programmi, la cronologia e le impostazioni restano sul tuo dispositivo. La ricerca invia solo le parole che digiti. I file dei podcast arrivano direttamente da ciascun editore, senza account, cookie o identificatori del dispositivo. <a href="/privacy">Leggi l'informativa sulla privacy</a>.</p>
    <h2>Value 4 Value</h2><p>Un Boost è un ringraziamento volontario da parte tua ai creatori di un podcast. Akroasi apre il tuo wallet con i dati dei creatori; il pagamento avviene lì. Akroasi non gestisce, non custodisce e non trattiene mai alcuna parte di un Boost, e un Boost non sblocca nulla.</p>
    <h2>Open source</h2><p>Akroasi è software libero distribuito con la GNU General Public License, versione 3 o successiva. ${out(APPLE_SOURCE, "Il codice sorgente dell'app è su GitHub")}, e <a href="/source">il codice sorgente di questo sito</a> si può scaricare qui.</p>
    <h2>Chi la realizza</h2><p>Meltemi Apps Ltd, Londra. ${out('https://meltemiapps.co.uk/akroasi/', 'meltemiapps.co.uk/akroasi')} · ${mail}</p>`],

  apps: ['Scarica Akroasi', 'Akroasi per iPhone, iPad, Mac e Apple TV su App Store, con Apple Watch, e sul web in qualsiasi browser moderno. CarPlay è incluso in Akroasi per iPhone.',
    `<p class="lead">Gratuita ovunque, senza pubblicità, senza account e senza tracciamento.</p>` + platforms([
      ['iPhone e iPad', 'iOS 26 e iPadOS 26 o versioni successive. Download, widget, Siri, sottotitoli creati sul dispositivo e sincronizzazione iCloud.', badge('download-on-the-app-store', L, 'Scarica su App Store')],
      ['Mac', 'macOS 26 o versioni successive.', badge('download-on-the-mac-app-store', L, 'Scarica su Mac App Store')],
      ['Apple TV', 'tvOS 26 o versioni successive. La tua libreria sul grande schermo tramite iCloud.', badge('download-on-apple-tv', L, 'Scarica su Apple TV')],
      ['Apple Watch', "Un telecomando per il tuo iPhone, con capitoli e complicazioni. Incluso nell'app per iPhone.", badge('download-on-the-app-store', L, 'Scarica su App Store')],
      ['CarPlay', "In coda, i tuoi programmi, i download e le stazioni sullo schermo dell'auto.", badge('download-on-the-app-store', L, 'Scarica su App Store')],
      ['Web', 'Questo sito, in una versione recente di Safari, Chrome, Edge o Firefox su computer, telefono o tablet.', '<a class="prime" href="/">Apri il player</a>'],
      ['TV LG e Samsung', 'Per le smart TV LG webOS e Samsung Tizen.', soon('Prossimamente')],
      ['Android', 'Per telefoni e tablet Android.', soon('Prossimamente')],
    ]) + `<h2>Metti il player nella schermata Home</h2>` + list('<b>iPhone e iPad:</b> in Safari tocca Condividi, poi Aggiungi alla schermata Home.', '<b>Android:</b> in Chrome apri il menu, poi Aggiungi a schermata Home o Installa app.', '<b>Mac:</b> in Safari scegli File, poi Aggiungi al Dock.', '<b>Computer con Chrome o Edge:</b> usa il pulsante di installazione nella barra degli indirizzi.') +
    `<h2>Cosa possono fare solo le app</h2><p>Una pagina web non può fare tutto ciò che fa un'app. Queste funzioni richiedono l'app di App Store: sincronizzazione iCloud, download per ascoltare offline, sottotitoli creati sul dispositivo, widget, Siri e Comandi Rapidi, e Apple Watch. CarPlay è incluso in Akroasi per iPhone. Tutto il resto è qui.</p>`],

  privacy: ['Informativa sulla privacy', 'Akroasi non raccoglie dati. Niente account, pubblicità, analisi, cookie o tracciamento, né sul web né nelle app.',
    `<p class="lead">In breve: Akroasi non raccoglie dati. Non ha account, pubblicità, analisi, cookie o tracciamento. La tua libreria resta nel tuo browser e Meltemi Apps Ltd non conserva nulla su di te. L’unica eccezione è se scegli di sostenerci con un pagamento; vedi «Sostenere Akroasi».</p>
    <p>Ultimo aggiornamento: ${UPDATED}. Questa informativa riguarda il player web su akroasi.online. Le app per iPhone, iPad, Mac e Apple TV hanno ${out('https://meltemiapps.co.uk/akroasi/privacy/', 'una propria informativa')}, con lo stesso impegno.</p>
    <h2>Cosa raccogliamo</h2><p>Niente. Il sito non contiene codice di analisi, telemetria, segnalazione degli arresti anomali, pubblicità o tracciamento, né cookie, script o font di terze parti, né contenuti di altri siti a parte i podcast che scegli. Il nostro server non conserva log sui visitatori: la registrazione è disattivata.</p>
    <h2>Cosa resta nel tuo browser</h2><p>Le tue iscrizioni, la cronologia di ascolto, le posizioni di riproduzione, In coda, le clip, le stazioni, la cronologia dei Boost e le impostazioni sono memorizzati nel tuo browser (IndexedDB e archiviazione locale) su questo dispositivo. Anche la password per la sincronizzazione facoltativa e la tua chiave Podcast Index, se le inserisci, sono conservate lì e inviate solo dove servono. Cancellando i dati del sito nel browser li elimini tutti. I backup che scarichi sono file sul tuo dispositivo; le password non vi sono incluse.</p>
    <h2>Richieste di rete effettuate dal player</h2>` + table(['Richiesta', 'Destinatario', 'Quando'], [
      ['Feed RSS', "L'editore di ciascun podcast. Quando un editore non consente alle pagine web di leggere il suo feed, il nostro server lo recupera per conto tuo e lo restituisce senza conservarlo.", 'Quando apri o segui un programma e quando la libreria si aggiorna'],
      ['Audio degli episodi', "L'editore o il suo fornitore di hosting, sempre direttamente. Mai tramite il nostro server.", 'Quando ascolti un episodio'],
      ['Capitoli e trascrizioni', "L'editore (tramite il nostro server solo se l'editore non lo consente alle pagine web)", 'Quando ascolti un episodio che li offre'],
      ['Copertine', "L'editore o la directory", 'Quando vengono mostrate; il browser può conservarle in cache'],
      ['Ricerca podcast — directory dei podcast di Apple (attiva per impostazione predefinita; si può disattivare in Impostazioni)', 'Apple (itunes.apple.com; rss.marketingtools.apple.com tramite il nostro server per l\'elenco dei popolari)', "Solo ciò che digiti in Cerca e le aree dello store in cui si cerca (la tua, più Grecia e Stati Uniti); il codice della tua area per l'elenco dei popolari"],
      ['Ricerca podcast — Podcast Index (attiva per impostazione predefinita)', "Il nostro server, che aggiunge la chiave del sito e interroga api.podcastindex.org; oppure direttamente l'indice con la tua chiave", 'Solo ciò che digiti in Cerca e se il filtro Value è attivo'],
      ['Link di condivisione', "Il nostro server, che chiede al Podcast Index informazioni sul programma o sull'episodio", 'Quando condividi o apri un link /show/ o /episode/ condiviso'],
      ['Sincronizzazione su server personale (disattivata per impostazione predefinita)', 'Il server compatibile con gPodder che indichi; tramite il nostro server solo se il tuo non lo consente alle pagine web', 'Quando la attivi'],
    ]) + `
    <p>La tua area per i programmi popolari si ricava dal fuso orario o dalla lingua del dispositivo, mai dalla tua posizione. Le ricerche inviano solo il testo digitato: nessun account, identificatore o cronologia delle ricerche. Le richieste non contengono cookie, account o identificatori del dispositivo, e il sito non invia il referrer.</p>
    <h2>Il nostro server</h2><p>akroasi.online funziona su Cloudflare. Il suo piccolo programma si limita a servire il sito, leggere i feed pubblici che i browser non possono leggere, firmare le ricerche nelle directory e, per i server di sincronizzazione che lo richiedono, inoltrare le richieste. Non memorizza nulla e non registra nulla; Cloudflare può trattare dati di connessione come il tuo indirizzo IP per distribuire e proteggere il sito, come fa qualsiasi servizio di hosting.</p>
    <p>Editori e servizi di hosting ricevono il tuo indirizzo IP quando il browser scarica i loro file, come per qualsiasi richiesta web. L'uso che ne fanno è regolato dalle loro informative.</p>
    <h2>Value 4 Value</h2><p>I Boost e i link di sostegno aprono la tua app wallet o il sito web dell'editore. Il sito non custodisce mai denaro, dati di pagamento o chiavi del wallet. L'elenco dei Boost che hai avviato è conservato solo nel tuo browser.</p>
    <h2>Sostenere Akroasi</h2><p>Se scegli di sostenere Akroasi, il link apre una pagina di pagamento gestita da Stripe. Stripe raccoglie i tuoi dati di pagamento e il tuo indirizzo email secondo la propria informativa sulla privacy. Noi vediamo il tuo nome, l’indirizzo email, l’importo e lo stato del pagamento, ma mai il numero completo della carta. Li usiamo solo per ricevute, rimborsi e per le registrazioni contabili previste dalla legge. Il player non sa se hai pagato.</p>
    <h2>Minori</h2><p>Il sito non raccoglie consapevolmente informazioni da nessuno, compresi i minori.</p>
    <h2>Modifiche</h2><p>Le modifiche a questa informativa vengono pubblicate qui e nel codice sorgente del sito.</p>
    <h2>Contatti</h2><p>Akroasi è pubblicata da Meltemi Apps Ltd, società registrata in Inghilterra e Galles (numero di società 17618449), 5th Floor, 167-169 Great Portland Street, London W1W 5PF, Regno Unito. ${mail}</p>
    <p>Questa informativa è disponibile in inglese, greco, spagnolo, italiano e francese. In caso di differenze tra le traduzioni, fa fede la versione inglese.</p>`],

  support: ['Assistenza', 'Aiuto con Akroasi sul web e nelle app: trovare podcast, sincronizzazione, Boost, lingue e riproduzione.',
    `<p class="lead">Ti serve aiuto? Scrivi a ${mail} e ti risponderemo entro pochi giorni lavorativi.</p>` + faq([
      ['Come trovo un podcast?', "Apri Cerca e digita il nome di un programma, un argomento o una persona. I risultati provengono dal Podcast Index e dalla directory dei podcast di Apple, e il nome di una persona elenca anche gli episodi in cui compare. Tocca un programma per ascoltarlo prima, oppure Segui per aggiungerlo. Attiva “Value attivo” per vedere solo i programmi che accettano Boost. Se un programma non compare, scorri fino in fondo a Cerca, tocca “Aggiungi con un link” e incolla il link del feed (funzionano anche i link podcast://, feed:// e itpc://)."],
      ["Come porto qui i miei programmi da un'altra app?", "Esporta un file OPML dall'altra app. Poi apri Impostazioni, Avanzate, Importa OPML qui e scegli il file. Per passare ad Akroasi su iPhone, iPad o Mac o lasciarla, usa Esporta OPML in Impostazioni › Avanzate dell'app."],
      ['Mi serve un account?', 'No. Non c\'è alcun account da creare. La tua libreria si trova in questo browser. Per conservarne una copia, usa Impostazioni › Avanzate › Esporta backup.'],
      ['Come sincronizzo i miei dispositivi?', "La sincronizzazione è disattivata per impostazione predefinita e tutto funziona anche senza. La sincronizzazione iCloud è disponibile solo nelle app Apple, perché una pagina web non può accedere al tuo iCloud. Se gestisci un server compatibile con gPodder (per esempio Nextcloud con gPodder Sync), apri Impostazioni, Sincronizzazione e inserisci il suo indirizzo: i tuoi programmi e le posizioni ti seguiranno tra questo sito e le app. Non gestiamo alcun servizio di sincronizzazione e non vediamo mai i tuoi dati."],
      ['Posso ascoltare offline?', 'Il player si apre offline e mostra la tua libreria, ma gli episodi vengono riprodotti in streaming dai loro editori. Un browser non può conservare in modo affidabile file audio di grandi dimensioni, quindi i download sono nelle app.'],
      ['Funzionano i tasti multimediali e la schermata di blocco?', "Sì. I tasti di riproduzione, pausa e salto della tastiera, i pulsanti delle cuffie e la schermata di blocco del telefono controllano il player. Sulla tastiera, Spazio avvia e mette in pausa, le frecce sinistra e destra saltano avanti e indietro, Ctrl o Cmd con le frecce passa da un capitolo all'altro e Ctrl o Cmd + F avvia la ricerca."],
      ["Cos'è un Boost?", "Alcuni programmi pubblicano i dati Value 4 Value, così gli ascoltatori possono ringraziarli direttamente. Tocca il pulsante con il fulmine in In riproduzione, scegli un importo in sats e aggiungi un messaggio se vuoi. Akroasi apre il tuo wallet Lightning con il pagamento pronto, oppure mostra un codice per il wallet sul tuo telefono; lo confermi lì. Akroasi non gestisce, non custodisce e non trattiene mai alcuna parte dei pagamenti, e un Boost non sblocca nulla."],
      ['In quali lingue è disponibile Akroasi?', "Inglese, greco, spagnolo (Spagna e Messico), italiano e francese. Il sito segue la lingua del browser; per cambiarla apri Impostazioni, Interfaccia, Lingua. I podcast sono nella lingua scelta dal loro editore."],
      ['Un episodio non parte o un programma non si aggiorna', "Akroasi recupera tutto direttamente dall'editore del programma, quindi un programma può non essere disponibile quando il suo hosting non funziona. Controlla la connessione e riprova più tardi. Alcuni programmi meno recenti offrono l'audio solo senza crittografia (http); una pagina sicura non può riprodurli, quindi il player propone di aprire il file in una nuova scheda."],
      ['Akroasi raccoglie i miei dati?', "No. Non ci sono account, analisi, cookie, pubblicità o tracciamento. Consulta l'<a href=\"/privacy\">informativa sulla privacy</a> per ogni richiesta di rete effettuata dal player."],
      ['Segnalare un bug o un problema di sicurezza', `Scrivi a ${mail}. Per i problemi di sicurezza indica “Sicurezza” nell'oggetto invece di pubblicarli. Akroasi è open source; puoi anche leggere ${out(APPLE_SOURCE, 'il codice su GitHub')}.`],
    ])],

  terms: ['Termini di servizio', 'I brevi termini per usare Akroasi, il player di podcast gratuito e open source, sul web.',
    `<p>Ultimo aggiornamento: 1 gennaio 2027</p><ol>
    <li><b>L'app.</b> Akroasi, su questo sito e su App Store, è un player di podcast gratuito e open source, pubblicato con la GNU General Public License, versione 3 (GPLv3). Puoi usarla, copiarla e modificarla secondo i termini di tale licenza.</li>
    <li><b>Contenuti.</b> I podcast sono pubblicati da terzi. Non li ospitiamo, non li controlliamo e non li approviamo, e non siamo responsabili del loro contenuto, della loro disponibilità o della loro accuratezza. Ai contenuti di ciascun editore si applicano i termini dell'editore stesso.</li>
    <li><b>Il tuo utilizzo.</b> Usa il sito nel rispetto della legge. Non usarlo per violare i diritti altrui, compreso il diritto d'autore sui contenuti dei podcast da cui crei clip, e non usare il nostro server per altro che ascoltare con il player.</li>
    <li><b>Pagamenti.</b> I Boost Value 4 Value e i link di finanziamento rimandano a servizi scelti da te, come la tua app wallet o il sito web di un editore. Qualsiasi pagamento avviene tra te e quel servizio. Non elaboriamo né custodiamo mai questi pagamenti. Separatamente, puoi sostenere Akroasi con un pagamento volontario a Meltemi Apps Ltd, gestito da Stripe. Non è obbligatorio e non sblocca nulla. Puoi chiedere il rimborso completo entro 14 giorni scrivendo a support@meltemiapps.co.uk.</li>
    <li><b>Sincronizzazione.</b> La sincronizzazione facoltativa usa un server gestito da te (o, nelle app Apple, il tuo account iCloud). Non gestiamo alcun servizio di sincronizzazione.</li>
    <li><b>Nessuna garanzia.</b> Il sito e l'app sono forniti "così come sono", senza garanzie di alcun tipo, come previsto dalla GPLv3. Nei limiti consentiti dalla legge, non siamo responsabili di eventuali perdite derivanti dal loro utilizzo.</li>
    <li><b>Modifiche.</b> Possiamo aggiornare questi termini. La versione in vigore è sempre disponibile in questa pagina e nel codice sorgente.</li>
    <li><b>Legge applicabile.</b> Questi termini sono regolati dalle leggi di Inghilterra e Galles, fatte salve le tutele obbligatorie per i consumatori previste nel tuo paese di residenza.</li></ol>
    <p>Contatti: ${mail}</p><p>Akroasi è pubblicata da Meltemi Apps Ltd, società registrata in Inghilterra e Galles (numero di società 17618449), 5th Floor, 167-169 Great Portland Street, London W1W 5PF, Regno Unito.</p>`],

  licence: ['Licenza', 'Akroasi è software libero distribuito con la GNU General Public License, versione 3 o successiva, con un permesso aggiuntivo per App Store.',
    `<p class="lead">Akroasi è software libero: puoi ridistribuirlo e modificarlo secondo i termini della GNU General Public License pubblicata dalla Free Software Foundation, nella versione 3 della licenza o (a tua scelta) in qualsiasi versione successiva.</p>
    <p>È distribuito nella speranza che sia utile, ma senza alcuna garanzia; senza nemmeno la garanzia implicita di commerciabilità o di idoneità a un particolare scopo. Per i dettagli consulta la licenza.</p>
    <p><a href="/license.txt">Il testo completo della GNU GPL versione 3</a> · ${out(GPL, 'gnu.org')}</p>
    <h2>Permesso aggiuntivo per gli store di app</h2><p>Ai sensi della sezione 7 della GPL, i titolari del copyright concedono un permesso aggiuntivo: un'opera basata su Akroasi può essere distribuita tramite l'App Store di Apple, o uno store simile i cui termini aggiungono restrizioni come limiti sui dispositivi, a condizione che il relativo Sorgente corrispondente sia reso disponibile come richiesto dalla licenza. <a href="/appstore-exception.txt">Leggi il permesso</a>.</p>
    <h2>Copyright</h2><p>© 2026 Meltemi Apps Ltd. Le opere di altri presenti in questo sito sono elencate nei <a href="/third-party">riconoscimenti</a>.</p>`],

  source: ['Codice sorgente', 'Il codice sorgente di Akroasi: le app su GitHub e questo sito web da scaricare.',
    `<p class="lead">Akroasi è open source con licenza GNU GPL, versione 3 o successiva.</p>` + list(
      `${out(APPLE_SOURCE, 'Akroasi per iPhone, iPad, Mac e Apple TV su GitHub')}`,
      `${out(WEB_SOURCE, 'Questo sito web e il player web su GitHub')}`,
      `<a href="${SOURCE}" download>Questo sito web e il player web, come file ZIP</a>: moduli JavaScript semplici, il Cloudflare Worker, lo script di build e i test.`) +
    `<p>Il player web non usa framework né script di terze parti. Per compilarlo: <code>npm install</code>, poi <code>npm test</code> e <code>npm run build</code>. Consulta il README incluso nel download.</p>`],

  'third-party': ['Riconoscimenti', 'Il software libero e i servizi con cui è realizzata Akroasi sul web.',
    `<p>Akroasi sul web è scritta da Meltemi Apps Ltd. Include queste opere di altri, ciascuna con la propria licenza:</p>` + list(
      `Icone ${out('https://lucide.dev', 'Lucide')} (licenza ISC).`,
      `${out('https://github.com/kazuhikoarase/qrcode-generator', 'qrcode-generator')} di Kazuhiko Arase, per i codici dei Boost (licenza MIT).`,
      "I badge App Store, Mac App Store e Apple TV appartengono ad Apple e sono usati come descritto nelle linee guida di Apple. Apple, il logo Apple, iPhone, iPad, Mac, Apple TV, Apple Watch e CarPlay sono marchi di Apple Inc.") +
    `<h2>Directory</h2>` + list(`${out('https://podcastindex.org', 'Il Podcast Index')}, la directory aperta del Podcasting 2.0.`, 'La directory e le classifiche dei podcast di Apple.') +
    `<p>I podcast, le loro copertine, i capitoli e le trascrizioni appartengono ai rispettivi editori. <a href="/third-party.txt">Elenco in testo semplice</a>.</p>`],
};
export { APP_STORE };
