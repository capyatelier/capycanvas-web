// Static translations; no translation service is used at build time or in the browser.
export const additionalContent = {
  "es": {
    "footer": {
      "madeBy": "Hecho por Capy Atelier"
    },
    "lang": "es",
    "locale": "es_ES",
    "name": "Español",
    "nav": {
      "privacy": "Privacidad",
      "webDemo": "Demo web",
      "download": "Descargar",
      "documentation": "Documentación",
      "home": "Inicio",
      "language": "Idioma",
      "main": "Navegación principal",
      "skip": "Saltar al contenido",
      "github": "{appName} en GitHub"
    },
    "home": {
      "title": "{appName}",
      "description": "{appName} es una aplicación gratuita para bocetos, ilustración y fotografía, con un potente motor de pintura acelerado por GPU.",
      "workspaces": "Espacio de trabajo",
      "slides": {
        "sketch": "Un dibujo a tinta de un tren debajo de un gran árbol en el espacio de trabajo Sketch, donde el dibujo llena la pantalla y algunas herramientas se ubican en los bordes.",
        "paint": "Una pintura al óleo de una casa junto al mar al atardecer en el espacio de trabajo Paint, con pinceles, colores y capas al lado del lienzo.",
        "photo": "Una fotografía de un pequeño terrario en el espacio de trabajo Photo, con el motivo guardado como capa de selección sobre la foto."
      },
      "meta": "{appName} es una aplicación gratuita para bocetos, ilustración y fotografía, con un potente motor de pintura acelerado por GPU."
    },
    "download": {
      "title": "Descargar",
      "heading": "Gratis en todas las plataformas",
      "intro": "Si algo se puede mejorar, {feedback}.",
      "feedback": "cuéntenoslo en GitHub",

      "platforms": [
        "iPhone y iPad",
        "Android",
        "Linux",
        "Windows",
        "macOS"
      ],
      "otherPlatforms": "Otras plataformas",
      "web": "Web",

      "downloadFor": "Descargar {version} · {platform}",
      "openWebApp": "Abrir la aplicación web",

      "variants": {
        "apk": "APK",
        "flatpak": "Flatpak",
        "x64": "x64",
        "arm64": "ARM64",
        "appleSilicon": "Apple silicon"
      },
      "copy": "Copiar",
      "copied": "Copiado",
      "pastVersions": "Versiones anteriores",
      "allReleases": "Versiones en GitHub",
      "notesLanguage": "Las notas de la versión están en inglés.",
      "meta": "Descargue {appName}."
    },
    "versions": {
      "title": "Versiones anteriores",
      "intro": "Si una actualización le da problemas, puede volver a una versión anterior.",
      "empty": "Todavía no se ha publicado ninguna versión.",
      "version": "Versión {version}",
      "released": "Publicada el {date}",
      "latest": "Más reciente",
      "upcoming": "Próximamente",
      "files": "Archivos",
      "github": "Más descargas en GitHub",
      "meta": "Todas las versiones publicadas de {appName}, con notas de la versión y enlaces de descarga."
    },
    "beta": {
      "title": "Programa beta",
      "heading": "Pruebe las novedades antes que nadie",
      "meta": "Pruebe la beta de {appName} en la web, Android, iPhone, iPad, Mac o Linux.",
      "intro": "Las betas pueden fallar, así que {backup} antes. Si algo va mal, {feedback}.",
      "backup": "haga una copia de seguridad de sus dibujos",
      "openWeb": "Abrir la beta web",
      "joinPlay": "Unirse a la beta en Google Play",
      "joinTestFlight": "Unirse a la beta en TestFlight",
      "getFlatpak": "Descargar el Flatpak beta",
      "notes": {
        "android": "Cuando se una, actualice {appName} en Google Play. La beta sustituye a la versión estable.",
        "ipad": "Usa la app TestFlight de Apple. La beta sustituye a la versión de la App Store.",
        "mac": "Para Mac con Apple silicon. La beta sustituye a la versión de la App Store.",
        "linux": "Se instala junto a la versión estable y usa los mismos dibujos.",
        "windows": "Aún no hay beta para Windows. La beta web tiene su propia galería.",
        "other": "La beta web tiene su propia galería, aparte de la de la aplicación web."
      },
      "regular": "Versión estable"
    },
    "betaHelp": {
      "title": "Ayuda de la beta",
      "meta": "Cómo instalar la beta de {appName} y volver a la versión estable.",
      "saveCopy": "Archivo > Guardar una copia…",
      "openFile": "Archivo > Abrir…",
      "mainMenu": "Menú principal",
      "webApp": "aplicación web",
      "backupLink": "Haga una copia de seguridad de sus dibujos.",
      "backup": {
        "title": "Antes de empezar",
        "text": "Las betas reciben antes las novedades y se actualizan a menudo, así que puede haber errores. En Android, iPhone, iPad y Mac, la beta sustituye a la versión estable. En Linux, comparte los dibujos de la versión estable. Los dibujos que usen una novedad quizá solo se abran como vista previa en la versión estable.",
        "steps": [
          "Abra cada dibujo que quiera conservar y elija {saveCopy} para guardarlo como archivo. En Boceto, **Archivo** está en el {mainMenu}, o en la barra de menús en un Mac.",
          "Guarde las copias fuera de {appName}, por ejemplo en iCloud Drive o en la carpeta Descargas."
        ]
      },
      "web": {
        "title": "Web",
        "drawings": "**¿Dónde están mis dibujos?** La beta web tiene su propia galería. Sus dibujos siguen en la {webApp}. Para traer uno, elija {saveCopy} en la aplicación web y luego {openFile} en la beta.",
        "updates": "**Actualizaciones.** La beta web es la que más se actualiza, a veces a diario. Recargue la página para tener la última versión.",
        "back": "**Volver.** Abra la {webApp}. Para conservar un dibujo hecho en la beta, guarde allí una copia y ábrala en la aplicación web."
      },
      "android": {
        "title": "Android",
        "steps": [
          "{join} con la cuenta que usa en su teléfono o tableta.",
          "Abra {listing} y toque **Actualizar** o **Instalar**. A partir de entonces, Google Play instalará las nuevas betas."
        ],
        "join": "Únase a la prueba en Google Play",
        "listing": "{appName} en Google Play",
        "noUpdate": "**¿Aún no hay actualización?** Compruebe que se unió con la misma cuenta. Una beta nueva puede tardar unas horas en aparecer mientras Google la revisa. El APK suele ser más reciente.",
        "apk": "El APK se instala sobre la versión de Google Play y conserva sus dibujos. Descárguelo desde la {apkPage} y ábralo. Si Android lo pide, permita que su navegador instale aplicaciones. El APK no se actualiza solo: descargue cada uno nuevo desde la misma página o use Obtainium.",
        "apkPage": "página del APK",
        "obtainium": "{add}. Si el enlace no se abre, añada esta dirección en Obtainium:",
        "add": "Añadir {appName} a Obtainium",
        "back": "**Volver.** En la página de {appName} en Google Play, abandone la prueba. Conserve la app hasta que Google Play ofrezca la siguiente versión estable y actualícela entonces. Android no puede instalar una versión anterior sobre la beta. Para cambiar hoy mismo, haga una copia de seguridad de sus dibujos, desinstale {appName} y vuelva a instalarlo desde Google Play. Al desinstalar se borran los dibujos guardados en la app."
      },
      "apple": {
        "title": "iPhone, iPad y Mac",
        "steps": [
          "Abra la {invitation} en el dispositivo que quiera usar. Si no tiene TestFlight, instálelo desde la App Store y vuelva a abrir la invitación.",
          "Acepte la invitación e instale la beta."
        ],
        "invitation": "invitación de TestFlight",
        "updates": "**Actualizaciones.** TestFlight instala las nuevas betas si tiene activadas las actualizaciones automáticas. Cada beta deja de funcionar a los 90 días, así que actualice antes.",
        "back": "**Volver.** En TestFlight, abra {appName} y deje de probarlo. Después, instale {appName} desde la {appStore}."
      },
      "linux": {
        "title": "Linux",
        "install": "Abra el {flatpak} en GNOME Software o KDE Discover, o instálelo desde el terminal:",
        "flatpak": "Flatpak beta",
        "shared": "La beta se instala junto a la versión estable y usa los mismos dibujos. El menú de aplicaciones abre la versión que instaló por última vez. Su centro de software la actualiza.",
        "back": "**Volver.** Para que el menú de aplicaciones vuelva a abrir la versión estable:",
        "remove": "Para quitar la beta:"
      },
      "feedback": {
        "title": "Informar de un problema",
        "text": "{report}. Indique qué dispositivo y versión usó, y qué hizo justo antes de que fallara.",
        "report": "Infórmenos en GitHub"
      }
    },
    "documentation": {
      "title": "Documentación",
      "meta": "Documentación de {appName}: espacios de trabajo, pinceles, color, capas, filtros, selecciones, edición de fotos y tutoriales de ilustración y fotografía."
    },
    "privacy": {
      "title": "Política de privacidad",
      "effectiveDate": "Fecha de vigencia",
      "meta": "Cómo maneja {appName} los datos de las aplicaciones, el alojamiento, los diagnósticos y las solicitudes de soporte."
    },
    "notFound": {
      "title": "Página no encontrada",
      "text": "La página solicitada no existe.",
      "action": "Inicio"
    }
  },
  "pt-BR": {
    "footer": {
      "madeBy": "Feito por Capy Atelier"
    },
    "lang": "pt-BR",
    "locale": "pt_BR",
    "name": "Português (Brasil)",
    "nav": {
      "privacy": "Privacidade",
      "webDemo": "Demonstração na Web",
      "download": "Baixar",
      "documentation": "Documentação",
      "home": "Página inicial",
      "language": "Idioma",
      "main": "Navegação principal",
      "skip": "Pular para o conteúdo",
      "github": "{appName} no GitHub"
    },
    "home": {
      "title": "{appName}",
      "description": "{appName} é um aplicativo gratuito para esboços, ilustração e fotografia, com um poderoso motor de pintura acelerado por GPU.",
      "workspaces": "Espaço de trabalho",
      "slides": {
        "sketch": "Um desenho a tinta de um trem sob uma grande árvore na área de trabalho Sketch, onde o desenho preenche a tela e algumas ferramentas ficam nas bordas.",
        "paint": "Pintura a óleo de uma casa à beira-mar ao pôr do sol na área de trabalho Paint, com pincéis, cores e camadas ao lado da tela.",
        "photo": "Uma fotografia de um pequeno terrário na área de trabalho Photo, com o tema salvo como camada de seleção acima da foto."
      },
      "meta": "{appName} é um aplicativo gratuito para esboços, ilustração e fotografia, com um poderoso motor de pintura acelerado por GPU."
    },
    "download": {
      "title": "Baixar",
      "heading": "Grátis em todas as plataformas",
      "intro": "Se algo puder melhorar, {feedback}.",
      "feedback": "conte para nós no GitHub",

      "platforms": [
        "iPhone e iPad",
        "Android",
        "Linux",
        "Windows",
        "macOS"
      ],
      "otherPlatforms": "Outras plataformas",
      "web": "Web",

      "downloadFor": "Baixar {version} · {platform}",
      "openWebApp": "Abrir o aplicativo da web",

      "variants": {
        "apk": "APK",
        "flatpak": "Flatpak",
        "x64": "x64",
        "arm64": "ARM64",
        "appleSilicon": "Apple silicon"
      },
      "copy": "Copiar",
      "copied": "Copiado",
      "pastVersions": "Versões anteriores",
      "allReleases": "Versões no GitHub",
      "notesLanguage": "As notas da versão estão em inglês.",
      "meta": "Baixe o {appName}."
    },
    "versions": {
      "title": "Versões anteriores",
      "intro": "Se uma atualização der problema, você pode voltar para uma versão anterior.",
      "empty": "Nenhuma versão foi lançada ainda.",
      "version": "Versão {version}",
      "released": "Lançada em {date}",
      "latest": "Mais recente",
      "upcoming": "Em breve",
      "files": "Arquivos",
      "github": "Mais downloads no GitHub",
      "meta": "Todas as versões lançadas do {appName}, com notas da versão e links para download."
    },
    "beta": {
      "title": "Programa beta",
      "heading": "Experimente as novidades primeiro",
      "meta": "Experimente o beta do {appName} na web, no Android, iPhone, iPad, Mac ou Linux.",
      "intro": "Betas podem dar problema, então {backup} antes. Se algo der errado, {feedback}.",
      "backup": "faça backup dos seus desenhos",
      "openWeb": "Abrir o beta da web",
      "joinPlay": "Entrar no beta pelo Google Play",
      "joinTestFlight": "Entrar no beta pelo TestFlight",
      "getFlatpak": "Baixar o Flatpak beta",
      "notes": {
        "android": "Depois de entrar, atualize o {appName} no Google Play. O beta substitui a versão estável.",
        "ipad": "Usa o app TestFlight da Apple. O beta substitui a versão da App Store.",
        "mac": "Para Macs com Apple silicon. O beta substitui a versão da App Store.",
        "linux": "É instalado ao lado da versão estável e usa os mesmos desenhos.",
        "windows": "Ainda não há beta para Windows. O beta da web tem uma galeria própria.",
        "other": "O beta da web tem uma galeria própria, separada da do aplicativo da web."
      },
      "regular": "Versão estável"
    },
    "betaHelp": {
      "title": "Ajuda do beta",
      "meta": "Como instalar o beta do {appName} e voltar para a versão estável.",
      "saveCopy": "Arquivo > Salvar uma cópia…",
      "openFile": "Arquivo > Abrir…",
      "mainMenu": "Menu principal",
      "webApp": "aplicativo da web",
      "backupLink": "Faça backup dos seus desenhos.",
      "backup": {
        "title": "Antes de começar",
        "text": "Os betas recebem as novidades primeiro e são atualizados com frequência, então espere bugs. No Android, iPhone, iPad e Mac, o beta substitui a versão estável. No Linux, ele usa os mesmos desenhos da versão estável. Desenhos que usam um recurso novo podem abrir só como prévia na versão estável.",
        "steps": [
          "Abra cada desenho que você quer guardar e escolha {saveCopy} para salvá-lo como arquivo. Em Esboço, **Arquivo** fica no {mainMenu}, ou na barra de menus no Mac.",
          "Salve as cópias fora do {appName}, por exemplo no iCloud Drive ou na pasta Downloads."
        ]
      },
      "web": {
        "title": "Web",
        "drawings": "**Onde estão meus desenhos?** O beta da web tem uma galeria própria. Seus desenhos continuam no {webApp}. Para trazer um deles, escolha {saveCopy} no aplicativo da web e depois {openFile} no beta.",
        "updates": "**Atualizações.** O beta da web é o que mais recebe atualizações, às vezes todo dia. Recarregue a página para ter a versão mais recente.",
        "back": "**Voltar.** Abra o {webApp}. Para guardar um desenho feito no beta, salve uma cópia nele e abra no aplicativo da web."
      },
      "android": {
        "title": "Android",
        "steps": [
          "{join} com a conta que você usa no celular ou tablet.",
          "Abra o {listing} e toque em **Atualizar** ou **Instalar**. Daí em diante, o Google Play instala os novos betas."
        ],
        "join": "Participe do teste no Google Play",
        "listing": "{appName} no Google Play",
        "noUpdate": "**Nenhuma atualização ainda?** Confira se você entrou com a mesma conta. Um beta novo pode levar algumas horas para aparecer enquanto o Google o analisa. O APK costuma ser mais recente.",
        "apk": "O APK é instalado por cima da versão do Google Play e mantém seus desenhos. Baixe na {apkPage} e abra o arquivo. Se o Android pedir, permita que o navegador instale apps. O APK não se atualiza sozinho: baixe cada novo na mesma página ou use o Obtainium.",
        "apkPage": "página do APK",
        "obtainium": "{add}. Se o link não abrir, adicione este endereço no Obtainium:",
        "add": "Adicionar o {appName} ao Obtainium",
        "back": "**Voltar.** Na página do {appName} no Google Play, saia do teste. Mantenha o app até o Google Play oferecer a próxima versão estável e então atualize. O Android não instala uma versão mais antiga por cima do beta. Para trocar hoje, faça backup dos seus desenhos, desinstale o {appName} e instale de novo pelo Google Play. Desinstalar apaga os desenhos guardados no app."
      },
      "apple": {
        "title": "iPhone, iPad e Mac",
        "steps": [
          "Abra o {invitation} no dispositivo que você quer usar. Se não tiver o TestFlight, instale pela App Store e abra o convite de novo.",
          "Aceite o convite e instale o beta."
        ],
        "invitation": "convite do TestFlight",
        "updates": "**Atualizações.** O TestFlight instala os novos betas se as atualizações automáticas estiverem ativadas. Cada beta para de funcionar depois de 90 dias, então atualize antes disso.",
        "back": "**Voltar.** No TestFlight, abra o {appName} e pare de testar. Depois, instale o {appName} pela {appStore}."
      },
      "linux": {
        "title": "Linux",
        "install": "Abra o {flatpak} no GNOME Software ou no KDE Discover, ou instale pelo terminal:",
        "flatpak": "Flatpak beta",
        "shared": "O beta é instalado ao lado da versão estável e usa os mesmos desenhos. O menu de aplicativos abre a versão instalada por último. A central de programas cuida das atualizações.",
        "back": "**Voltar.** Para o menu de aplicativos abrir a versão estável de novo:",
        "remove": "Para remover o beta:"
      },
      "feedback": {
        "title": "Relatar um problema",
        "text": "{report}. Diga qual dispositivo e versão você usou e o que fez logo antes do problema.",
        "report": "Relate no GitHub"
      }
    },
    "documentation": {
      "title": "Documentação",
      "meta": "Documentação do {appName}: áreas de trabalho, pincéis, cores, camadas, filtros, seleções, edição de fotos e tutoriais de ilustração e fotografia."
    },
    "privacy": {
      "title": "Política de Privacidade",
      "effectiveDate": "Data efetiva",
      "meta": "Como {appName} lida com dados de aplicativos, hospedagem, diagnósticos e solicitações de suporte."
    },
    "notFound": {
      "title": "Página não encontrada",
      "text": "A página solicitada não existe.",
      "action": "Página inicial"
    }
  },
  "id": {
    "footer": {
      "madeBy": "Dibuat oleh Capy Atelier"
    },
    "lang": "id",
    "locale": "id_ID",
    "name": "Bahasa Indonesia",
    "nav": {
      "privacy": "Privasi",
      "webDemo": "Demo Web",
      "download": "Unduh",
      "documentation": "Dokumentasi",
      "home": "Beranda",
      "language": "Bahasa",
      "main": "Navigasi utama",
      "skip": "Lewati ke konten",
      "github": "{appName} di GitHub"
    },
    "home": {
      "title": "{appName}",
      "description": "{appName} adalah aplikasi gratis untuk sketsa, ilustrasi, dan fotografi, dengan mesin lukis canggih yang dipercepat GPU.",
      "workspaces": "Ruang kerja",
      "slides": {
        "sketch": "Gambar tinta kereta api di bawah pohon besar di ruang kerja Sketch, tempat gambar memenuhi layar dan beberapa alat berada di tepinya.",
        "paint": "Lukisan cat minyak sebuah rumah di tepi laut saat matahari terbenam di ruang kerja Paint, dengan kuas, warna, dan lapisan di samping kanvas.",
        "photo": "Foto terarium kecil di ruang kerja Photo, dengan subjek tersimpan sebagai lapisan seleksi di atas foto."
      },
      "meta": "{appName} adalah aplikasi gratis untuk sketsa, ilustrasi, dan fotografi, dengan mesin lukis canggih yang dipercepat GPU."
    },
    "download": {
      "title": "Unduh",
      "heading": "Gratis di semua platform",
      "intro": "Jika ada yang bisa lebih baik, {feedback}.",
      "feedback": "beri tahu kami di GitHub",

      "platforms": [
        "iPhone dan iPad",
        "Android",
        "Linux",
        "Windows",
        "macOS"
      ],
      "otherPlatforms": "Platform lainnya",
      "web": "Web",

      "downloadFor": "Unduh {version} · {platform}",
      "openWebApp": "Buka aplikasi web",

      "variants": {
        "apk": "APK",
        "flatpak": "Flatpak",
        "x64": "x64",
        "arm64": "ARM64",
        "appleSilicon": "Apple silicon"
      },
      "copy": "Salin",
      "copied": "Disalin",
      "pastVersions": "Versi sebelumnya",
      "allReleases": "Rilis di GitHub",
      "notesLanguage": "Catatan rilis tersedia dalam bahasa Inggris.",
      "meta": "Unduh {appName}."
    },
    "versions": {
      "title": "Versi sebelumnya",
      "intro": "Jika pembaruan menimbulkan masalah, Anda dapat kembali ke versi sebelumnya.",
      "empty": "Belum ada versi yang dirilis.",
      "version": "Versi {version}",
      "released": "Dirilis {date}",
      "latest": "Terbaru",
      "upcoming": "Mendatang",
      "files": "Berkas",
      "github": "Unduhan lainnya di GitHub",
      "meta": "Semua versi {appName} yang telah dirilis, beserta catatan rilis dan tautan unduhan."
    },
    "beta": {
      "title": "Program beta",
      "heading": "Coba fitur baru lebih dulu",
      "meta": "Coba beta {appName} di web, Android, iPhone, iPad, Mac, atau Linux.",
      "intro": "Beta bisa bermasalah, jadi {backup} lebih dulu. Jika ada yang tidak beres, {feedback}.",
      "backup": "cadangkan gambar Anda",
      "openWeb": "Buka beta web",
      "joinPlay": "Ikuti beta di Google Play",
      "joinTestFlight": "Ikuti beta di TestFlight",
      "getFlatpak": "Unduh Flatpak beta",
      "notes": {
        "android": "Setelah bergabung, perbarui {appName} di Google Play. Beta menggantikan versi stabil.",
        "ipad": "Menggunakan aplikasi TestFlight dari Apple. Beta menggantikan versi App Store.",
        "mac": "Untuk Mac dengan Apple silicon. Beta menggantikan versi App Store.",
        "linux": "Terpasang di samping versi stabil dan memakai gambar yang sama.",
        "windows": "Belum ada beta untuk Windows. Beta web memiliki galerinya sendiri.",
        "other": "Beta web memiliki galerinya sendiri, terpisah dari aplikasi web."
      },
      "regular": "Versi stabil"
    },
    "betaHelp": {
      "title": "Bantuan beta",
      "meta": "Cara menginstal beta {appName} dan kembali ke versi stabil.",
      "saveCopy": "Berkas > Simpan Salinan…",
      "openFile": "Berkas > Buka…",
      "mainMenu": "Menu Utama",
      "webApp": "aplikasi web",
      "backupLink": "Cadangkan gambar Anda.",
      "backup": {
        "title": "Sebelum mulai",
        "text": "Beta mendapat fitur baru lebih dulu dan sering diperbarui, jadi bersiaplah menemukan bug. Di Android, iPhone, iPad, dan Mac, beta menggantikan versi stabil. Di Linux, beta memakai gambar yang sama dengan versi stabil. Gambar yang memakai fitur baru mungkin hanya terbuka sebagai pratinjau di versi stabil.",
        "steps": [
          "Buka setiap gambar yang ingin Anda simpan, lalu pilih {saveCopy} untuk menyimpannya sebagai berkas. Di Sketsa, **Berkas** ada di {mainMenu}, atau di bar menu pada Mac.",
          "Simpan salinannya di luar {appName}, misalnya di iCloud Drive atau folder Unduhan."
        ]
      },
      "web": {
        "title": "Web",
        "drawings": "**Di mana gambar saya?** Beta web memiliki galerinya sendiri. Gambar Anda masih ada di {webApp}. Untuk memindahkannya, pilih {saveCopy} di aplikasi web, lalu {openFile} di beta.",
        "updates": "**Pembaruan.** Beta web paling sering diperbarui, terkadang setiap hari. Muat ulang halaman untuk mendapatkan versi terbaru.",
        "back": "**Kembali.** Buka {webApp}. Untuk menyimpan gambar yang Anda buat di beta, simpan salinannya di sana, lalu buka di aplikasi web."
      },
      "android": {
        "title": "Android",
        "steps": [
          "{join} dengan akun yang Anda pakai di ponsel atau tablet.",
          "Buka {listing}, lalu instal atau perbarui aplikasinya. Setelah itu, Google Play akan memasang beta baru."
        ],
        "join": "Ikuti pengujian di Google Play",
        "listing": "{appName} di Google Play",
        "noUpdate": "**Belum ada pembaruan?** Pastikan Anda bergabung dengan akun yang sama. Beta baru bisa butuh beberapa jam untuk muncul selama Google meninjaunya. APK sering kali lebih baru.",
        "apk": "APK terpasang di atas versi Google Play dan gambar Anda tetap ada. Unduh dari {apkPage}, lalu buka. Jika Android meminta, izinkan browser Anda menginstal aplikasi. APK tidak memperbarui dirinya sendiri: unduh setiap versi baru dari halaman yang sama, atau gunakan Obtainium.",
        "apkPage": "halaman APK",
        "obtainium": "{add}. Jika tautannya tidak terbuka, tambahkan alamat ini di Obtainium:",
        "add": "Tambahkan {appName} ke Obtainium",
        "back": "**Kembali.** Di halaman {appName} di Google Play, keluar dari pengujian. Biarkan aplikasinya terpasang sampai Google Play menawarkan versi stabil berikutnya, lalu perbarui. Android tidak bisa memasang versi lama di atas beta. Untuk beralih sekarang juga, cadangkan gambar Anda, copot {appName}, lalu instal lagi dari Google Play. Mencopot aplikasi akan menghapus gambar yang tersimpan di dalamnya."
      },
      "apple": {
        "title": "iPhone, iPad, dan Mac",
        "steps": [
          "Buka {invitation} di perangkat yang ingin Anda pakai. Jika belum punya TestFlight, instal dari App Store, lalu buka undangannya lagi.",
          "Terima undangannya, lalu instal betanya."
        ],
        "invitation": "undangan TestFlight",
        "updates": "**Pembaruan.** TestFlight memasang beta baru jika pembaruan otomatis aktif. Setiap beta berhenti berfungsi setelah 90 hari, jadi perbarui sebelum itu.",
        "back": "**Kembali.** Di TestFlight, buka {appName}, lalu berhenti menguji. Setelah itu, instal {appName} dari {appStore}."
      },
      "linux": {
        "title": "Linux",
        "install": "Buka {flatpak} di GNOME Software atau KDE Discover, atau instal dari terminal:",
        "flatpak": "Flatpak beta",
        "shared": "Beta terpasang di samping versi stabil dan memakai gambar yang sama. Menu aplikasi membuka versi yang terakhir Anda instal. Pusat perangkat lunak Anda yang memperbaruinya.",
        "back": "**Kembali.** Agar menu aplikasi membuka versi stabil lagi:",
        "remove": "Untuk menghapus beta:"
      },
      "feedback": {
        "title": "Laporkan masalah",
        "text": "{report}. Sebutkan perangkat dan versi yang Anda pakai, serta apa yang Anda lakukan tepat sebelum masalahnya muncul.",
        "report": "Laporkan di GitHub"
      }
    },
    "documentation": {
      "title": "Dokumentasi",
      "meta": "Dokumentasi {appName}: ruang kerja, kuas, warna, lapisan, filter, seleksi, pengeditan foto, serta tutorial ilustrasi dan foto."
    },
    "privacy": {
      "title": "Kebijakan Privasi",
      "effectiveDate": "Tanggal efektif",
      "meta": "Bagaimana {appName} menangani data aplikasi, hosting, diagnostik, dan permintaan dukungan."
    },
    "notFound": {
      "title": "Halaman tidak ditemukan",
      "text": "Halaman yang diminta tidak ada.",
      "action": "Beranda"
    }
  },
  "fr": {
    "footer": {
      "madeBy": "Fabriqué par Capy Atelier"
    },
    "lang": "fr",
    "locale": "fr_FR",
    "name": "Français",
    "nav": {
      "privacy": "Confidentialité",
      "webDemo": "Démo Web",
      "download": "Télécharger",
      "documentation": "Documentation",
      "home": "Accueil",
      "language": "Langue",
      "main": "Navigation principale",
      "skip": "Passer au contenu",
      "github": "{appName} sur GitHub"
    },
    "home": {
      "title": "{appName}",
      "description": "{appName} est une application gratuite pour le dessin, l'illustration et la photographie, dotée d'un puissant moteur de peinture accéléré par GPU.",
      "workspaces": "Espace de travail",
      "slides": {
        "sketch": "Un dessin à l'encre d'un train sous un grand arbre dans l'espace de travail Sketch, où le dessin remplit l'écran et quelques outils se trouvent sur les bords.",
        "paint": "Une peinture à l'huile d'une maison au bord de la mer au coucher du soleil dans l'espace de travail Paint, avec des pinceaux, des couleurs et des calques à côté de la toile.",
        "photo": "Une photographie d'un petit terrarium dans l'espace de travail Photo, avec le sujet enregistré comme calque de sélection au-dessus de la photo."
      },
      "meta": "{appName} est une application gratuite pour le dessin, l'illustration et la photographie, dotée d'un puissant moteur de peinture accéléré par GPU."
    },
    "download": {
      "title": "Télécharger",
      "heading": "Gratuit sur toutes les plateformes",
      "intro": "Si quelque chose peut être amélioré, {feedback}.",
      "feedback": "dites-le-nous sur GitHub",

      "platforms": [
        "iPhone et iPad",
        "Android",
        "Linux",
        "Windows",
        "macOS"
      ],
      "otherPlatforms": "Autres plateformes",
      "web": "Web",

      "downloadFor": "Télécharger {version} · {platform}",
      "openWebApp": "Ouvrir l'application Web",

      "variants": {
        "apk": "APK",
        "flatpak": "Flatpak",
        "x64": "x64",
        "arm64": "ARM64",
        "appleSilicon": "Apple silicon"
      },
      "copy": "Copier",
      "copied": "Copié",
      "pastVersions": "Versions précédentes",
      "allReleases": "Versions sur GitHub",
      "notesLanguage": "Les notes de version sont en anglais.",
      "meta": "Téléchargez {appName}."
    },
    "versions": {
      "title": "Versions précédentes",
      "intro": "Si une mise à jour vous pose problème, vous pouvez revenir à une version précédente.",
      "empty": "Aucune version n'a encore été publiée.",
      "version": "Version {version}",
      "released": "Publiée le {date}",
      "latest": "Dernière version",
      "upcoming": "À venir",
      "files": "Fichiers",
      "github": "Autres téléchargements sur GitHub",
      "meta": "Toutes les versions publiées de {appName}, avec leurs notes de version et leurs liens de téléchargement."
    },
    "beta": {
      "title": "Programme bêta",
      "heading": "Essayez les nouveautés en avant-première",
      "meta": "Essayez la bêta de {appName} sur le Web, Android, iPhone, iPad, Mac ou Linux.",
      "intro": "Les bêtas peuvent avoir des bugs, alors {backup} d'abord. Si quelque chose ne va pas, {feedback}.",
      "backup": "sauvegardez vos dessins",
      "openWeb": "Ouvrir la bêta Web",
      "joinPlay": "Rejoindre la bêta sur Google Play",
      "joinTestFlight": "Rejoindre la bêta dans TestFlight",
      "getFlatpak": "Télécharger le Flatpak bêta",
      "notes": {
        "android": "Une fois inscrit, mettez à jour {appName} dans Google Play. La bêta remplace la version stable.",
        "ipad": "Passe par l'app TestFlight d'Apple. La bêta remplace la version de l'App Store.",
        "mac": "Pour les Mac avec Apple silicon. La bêta remplace la version de l'App Store.",
        "linux": "S'installe à côté de la version stable et utilise les mêmes dessins.",
        "windows": "Il n'y a pas encore de bêta pour Windows. La bêta Web a sa propre galerie.",
        "other": "La bêta Web a sa propre galerie, distincte de celle de l'application Web."
      },
      "regular": "Version stable"
    },
    "betaHelp": {
      "title": "Aide de la bêta",
      "meta": "Comment installer la bêta de {appName} et revenir à la version stable.",
      "saveCopy": "Fichier > Enregistrer une copie…",
      "openFile": "Fichier > Ouvrir…",
      "mainMenu": "Menu principal",
      "webApp": "application Web",
      "backupLink": "Sauvegardez vos dessins.",
      "backup": {
        "title": "Avant de commencer",
        "text": "Les bêtas reçoivent les nouveautés en premier et sont mises à jour souvent, donc des bugs sont à prévoir. Sur Android, iPhone, iPad et Mac, la bêta remplace la version stable. Sur Linux, elle partage les dessins de la version stable. Un dessin qui utilise une nouveauté risque de ne s'ouvrir qu'en aperçu dans la version stable.",
        "steps": [
          "Ouvrez chaque dessin à conserver et choisissez {saveCopy} pour l'enregistrer dans un fichier. Dans Croquis, **Fichier** se trouve dans le {mainMenu}, ou dans la barre des menus sur Mac.",
          "Enregistrez les copies en dehors de {appName}, par exemple dans iCloud Drive ou dans le dossier Téléchargements."
        ]
      },
      "web": {
        "title": "Web",
        "drawings": "**Où sont mes dessins ?** La bêta Web a sa propre galerie. Vos dessins sont toujours dans l'{webApp}. Pour en apporter un, choisissez {saveCopy} dans l'application Web, puis {openFile} dans la bêta.",
        "updates": "**Mises à jour.** La bêta Web est la plus souvent mise à jour, parfois tous les jours. Rechargez la page pour avoir la dernière version.",
        "back": "**Revenir en arrière.** Ouvrez l'{webApp}. Pour garder un dessin fait dans la bêta, enregistrez-en une copie dans la bêta et ouvrez-la dans l'application Web."
      },
      "android": {
        "title": "Android",
        "steps": [
          "{join} avec le compte que vous utilisez sur votre téléphone ou votre tablette.",
          "Ouvrez {listing} et appuyez sur **Mettre à jour** ou **Installer**. Google Play installera ensuite les nouvelles bêtas."
        ],
        "join": "Rejoignez le test sur Google Play",
        "listing": "{appName} dans Google Play",
        "noUpdate": "**Pas encore de mise à jour ?** Vérifiez que vous avez rejoint le test avec le même compte. Une nouvelle bêta peut mettre quelques heures à apparaître pendant que Google l'examine. L'APK est souvent plus récent.",
        "apk": "L'APK s'installe par-dessus la version Google Play et conserve vos dessins. Téléchargez-le depuis la {apkPage}, puis ouvrez-le. Si Android le demande, autorisez votre navigateur à installer des applications. L'APK ne se met pas à jour tout seul. Téléchargez chaque nouvelle version depuis la même page, ou utilisez Obtainium.",
        "apkPage": "page de l'APK",
        "obtainium": "{add}. Si le lien ne s'ouvre pas, ajoutez cette adresse dans Obtainium :",
        "add": "Ajouter {appName} à Obtainium",
        "back": "**Revenir en arrière.** Sur la page de {appName} dans Google Play, quittez le test. Gardez l'app jusqu'à ce que Google Play propose la prochaine version stable, puis mettez-la à jour. Android ne peut pas installer une version plus ancienne par-dessus la bêta. Pour changer dès maintenant, sauvegardez vos dessins, désinstallez {appName} et réinstallez-le depuis Google Play. La désinstallation supprime les dessins enregistrés dans l'app."
      },
      "apple": {
        "title": "iPhone, iPad et Mac",
        "steps": [
          "Ouvrez l'{invitation} sur l'appareil que vous voulez utiliser. Si vous n'avez pas TestFlight, installez-le depuis l'App Store, puis rouvrez l'invitation.",
          "Acceptez l'invitation, puis installez la bêta."
        ],
        "invitation": "invitation TestFlight",
        "updates": "**Mises à jour.** TestFlight installe les nouvelles bêtas si les mises à jour automatiques sont activées. Chaque bêta cesse de fonctionner au bout de 90 jours, alors mettez-la à jour avant.",
        "back": "**Revenir en arrière.** Dans TestFlight, ouvrez {appName} et arrêtez le test. Installez ensuite {appName} depuis l'{appStore}."
      },
      "linux": {
        "title": "Linux",
        "install": "Ouvrez le {flatpak} dans GNOME Logiciels ou KDE Discover, ou installez-le depuis le terminal :",
        "flatpak": "Flatpak bêta",
        "shared": "La bêta s'installe à côté de la version stable et utilise les mêmes dessins. Le menu des applications ouvre la version installée en dernier. Votre logithèque se charge des mises à jour.",
        "back": "**Revenir en arrière.** Pour que le menu des applications ouvre de nouveau la version stable :",
        "remove": "Pour supprimer la bêta :"
      },
      "feedback": {
        "title": "Signaler un problème",
        "text": "{report}. Indiquez l'appareil et la version utilisés, et ce que vous faisiez juste avant le problème.",
        "report": "Signalez-le sur GitHub"
      }
    },
    "documentation": {
      "title": "Documentation",
      "meta": "Documentation {appName} : espaces de travail, pinceaux, couleurs, calques, filtres, sélections, retouche photo, et tutoriels d'illustration et de photo."
    },
    "privacy": {
      "title": "Politique de confidentialité",
      "effectiveDate": "Date d'entrée en vigueur",
      "meta": "Comment {appName} gère les données d'application, l'hébergement, les diagnostics et les demandes d'assistance."
    },
    "notFound": {
      "title": "Page introuvable",
      "text": "La page demandée n'existe pas.",
      "action": "Accueil"
    }
  },
  "de": {
    "footer": {
      "madeBy": "Hergestellt von Capy Atelier"
    },
    "lang": "de",
    "locale": "de_DE",
    "name": "Deutsch",
    "nav": {
      "privacy": "Privatsphäre",
      "webDemo": "Web-Demo",
      "download": "Herunterladen",
      "documentation": "Dokumentation",
      "home": "Startseite",
      "language": "Sprache",
      "main": "Hauptnavigation",
      "skip": "Zum Inhalt springen",
      "github": "{appName} auf GitHub"
    },
    "home": {
      "title": "{appName}",
      "description": "{appName} ist eine kostenlose App für Skizzen, Illustration und Fotografie mit einer leistungsstarken GPU-beschleunigten Mal-Engine.",
      "workspaces": "Arbeitsbereich",
      "slides": {
        "sketch": "Eine Tuschezeichnung eines Zuges unter einem großen Baum im Sketch-Arbeitsbereich, wobei die Zeichnung den Bildschirm ausfüllt und an den Rändern einige Werkzeuge sitzen.",
        "paint": "Ein Ölgemälde eines Hauses am Meer bei Sonnenuntergang im Paint-Arbeitsbereich, mit Pinseln, Farben und Ebenen neben der Leinwand.",
        "photo": "Ein Foto eines kleinen Terrariums im Photo-Arbeitsbereich, mit dem Motiv als Auswahlebene über dem Foto gespeichert."
      },
      "meta": "{appName} ist eine kostenlose App für Skizzen, Illustration und Fotografie mit einer leistungsstarken GPU-beschleunigten Mal-Engine."
    },
    "download": {
      "title": "Herunterladen",
      "heading": "Auf allen Plattformen kostenlos",
      "intro": "Wenn etwas besser sein könnte, {feedback}.",
      "feedback": "sagen Sie es uns auf GitHub",

      "platforms": [
        "iPhone und iPad",
        "Android",
        "Linux",
        "Windows",
        "macOS"
      ],
      "otherPlatforms": "Weitere Plattformen",
      "web": "Web",

      "downloadFor": "{version} herunterladen · {platform}",
      "openWebApp": "Web-App öffnen",

      "variants": {
        "apk": "APK",
        "flatpak": "Flatpak",
        "x64": "x64",
        "arm64": "ARM64",
        "appleSilicon": "Apple silicon"
      },
      "copy": "Kopieren",
      "copied": "Kopiert",
      "pastVersions": "Frühere Versionen",
      "allReleases": "Versionen auf GitHub",
      "notesLanguage": "Die Versionshinweise sind auf Englisch.",
      "meta": "Laden Sie {appName} herunter."
    },
    "versions": {
      "title": "Frühere Versionen",
      "intro": "Wenn ein Update Probleme macht, können Sie zu einer früheren Version zurückkehren.",
      "empty": "Bisher wurde noch keine Version veröffentlicht.",
      "version": "Version {version}",
      "released": "Veröffentlicht am {date}",
      "latest": "Neueste",
      "upcoming": "Demnächst",
      "files": "Dateien",
      "github": "Weitere Downloads auf GitHub",
      "meta": "Alle veröffentlichten Versionen von {appName} mit Versionshinweisen und Download-Links."
    },
    "beta": {
      "title": "Betaprogramm",
      "heading": "Neue Funktionen zuerst ausprobieren",
      "meta": "Testen Sie die Beta von {appName} im Web, auf Android, iPhone, iPad, Mac oder Linux.",
      "intro": "Betas können Fehler haben, also {backup}. Wenn etwas schiefgeht, {feedback}.",
      "backup": "sichern Sie vorher Ihre Zeichnungen",
      "openWeb": "Web-Beta öffnen",
      "joinPlay": "Bei Google Play an der Beta teilnehmen",
      "joinTestFlight": "In TestFlight an der Beta teilnehmen",
      "getFlatpak": "Beta-Flatpak herunterladen",
      "notes": {
        "android": "Aktualisieren Sie {appName} nach der Teilnahme in Google Play. Die Beta ersetzt die stabile Version.",
        "ipad": "Läuft über die TestFlight-App von Apple. Die Beta ersetzt die Version aus dem App Store.",
        "mac": "Für Macs mit Apple silicon. Die Beta ersetzt die Version aus dem App Store.",
        "linux": "Wird neben der stabilen Version installiert und verwendet dieselben Zeichnungen.",
        "windows": "Für Windows gibt es noch keine Beta. Die Web-Beta hat eine eigene Galerie.",
        "other": "Die Web-Beta hat eine eigene Galerie, getrennt von der Web-App."
      },
      "regular": "Stabile Version"
    },
    "betaHelp": {
      "title": "Hilfe zur Beta",
      "meta": "So installieren Sie die Beta von {appName} und kehren zur stabilen Version zurück.",
      "saveCopy": "Datei > Kopie speichern…",
      "openFile": "Datei > Öffnen…",
      "mainMenu": "Hauptmenü",
      "webApp": "Web-App",
      "backupLink": "Sichern Sie Ihre Zeichnungen.",
      "backup": {
        "title": "Bevor Sie beginnen",
        "text": "Betas bekommen neue Funktionen zuerst und werden oft aktualisiert, rechnen Sie also mit Fehlern. Auf Android, iPhone, iPad und Mac ersetzt die Beta die stabile Version. Unter Linux verwendet sie dieselben Zeichnungen wie die stabile Version. Zeichnungen mit einer neuen Funktion lassen sich in der stabilen Version eventuell nur als Vorschau öffnen.",
        "steps": [
          "Öffnen Sie jede Zeichnung, die Sie behalten möchten, und wählen Sie {saveCopy}, um sie als Datei zu speichern. Im Arbeitsbereich Skizze finden Sie **Datei** im {mainMenu}, auf dem Mac in der Menüleiste.",
          "Speichern Sie die Kopien außerhalb von {appName}, zum Beispiel in iCloud Drive oder im Ordner Downloads."
        ]
      },
      "web": {
        "title": "Web",
        "drawings": "**Wo sind meine Zeichnungen?** Die Web-Beta hat eine eigene Galerie. Ihre Zeichnungen sind weiterhin in der {webApp}. Um eine mitzunehmen, wählen Sie {saveCopy} in der Web-App und dann {openFile} in der Beta.",
        "updates": "**Updates.** Die Web-Beta wird am häufigsten aktualisiert, manchmal täglich. Laden Sie die Seite neu, um die neueste Version zu bekommen.",
        "back": "**Zurückwechseln.** Öffnen Sie die {webApp}. Um eine Zeichnung aus der Beta zu behalten, speichern Sie dort eine Kopie und öffnen Sie sie in der Web-App."
      },
      "android": {
        "title": "Android",
        "steps": [
          "{join}. Verwenden Sie dafür das Konto von Ihrem Smartphone oder Tablet.",
          "Öffnen Sie {listing} und tippen Sie auf **Aktualisieren** oder **Installieren**. Ab dann installiert Google Play neue Betas."
        ],
        "join": "Nehmen Sie bei Google Play am Test teil",
        "listing": "{appName} in Google Play",
        "noUpdate": "**Noch kein Update?** Prüfen Sie, ob Sie mit demselben Konto teilgenommen haben. Während Google eine neue Beta prüft, kann es einige Stunden dauern, bis sie erscheint. Die APK ist oft neuer.",
        "apk": "Die APK wird über die Version aus Google Play installiert, und Ihre Zeichnungen bleiben erhalten. Laden Sie sie von der {apkPage} herunter und öffnen Sie sie. Wenn Android fragt, erlauben Sie Ihrem Browser, Apps zu installieren. Die APK aktualisiert sich nicht selbst. Laden Sie jede neue Version von derselben Seite herunter oder verwenden Sie Obtainium.",
        "apkPage": "APK-Seite",
        "obtainium": "{add}. Wenn sich der Link nicht öffnet, fügen Sie diese Adresse in Obtainium hinzu:",
        "add": "{appName} zu Obtainium hinzufügen",
        "back": "**Zurückwechseln.** Verlassen Sie auf der Seite von {appName} in Google Play den Test. Behalten Sie die App, bis Google Play die nächste stabile Version anbietet, und aktualisieren Sie dann. Android kann keine ältere Version über die Beta installieren. Um sofort zu wechseln, sichern Sie Ihre Zeichnungen, deinstallieren Sie {appName} und installieren Sie die App erneut aus Google Play. Beim Deinstallieren werden die in der App gespeicherten Zeichnungen gelöscht."
      },
      "apple": {
        "title": "iPhone, iPad und Mac",
        "steps": [
          "Öffnen Sie die {invitation} auf dem Gerät, das Sie verwenden möchten. Wenn Sie TestFlight nicht haben, installieren Sie es aus dem App Store und öffnen Sie die Einladung erneut.",
          "Nehmen Sie die Einladung an und installieren Sie die Beta."
        ],
        "invitation": "TestFlight-Einladung",
        "updates": "**Updates.** TestFlight installiert neue Betas, wenn automatische Updates aktiviert sind. Jede Beta funktioniert nach 90 Tagen nicht mehr, aktualisieren Sie also vorher.",
        "back": "**Zurückwechseln.** Öffnen Sie {appName} in TestFlight und beenden Sie den Test. Installieren Sie {appName} dann aus dem {appStore}."
      },
      "linux": {
        "title": "Linux",
        "install": "Öffnen Sie das {flatpak} in GNOME Software oder KDE Discover, oder installieren Sie es im Terminal:",
        "flatpak": "Beta-Flatpak",
        "shared": "Die Beta wird neben der stabilen Version installiert und verwendet dieselben Zeichnungen. Das App-Menü öffnet die zuletzt installierte Version. Ihre Softwareverwaltung aktualisiert sie.",
        "back": "**Zurückwechseln.** So öffnet das App-Menü wieder die stabile Version:",
        "remove": "So entfernen Sie die Beta:"
      },
      "feedback": {
        "title": "Problem melden",
        "text": "{report}. Nennen Sie Gerät und Version und was Sie kurz vor dem Fehler getan haben.",
        "report": "Melden Sie es auf GitHub"
      }
    },
    "documentation": {
      "title": "Dokumentation",
      "meta": "{appName}-Dokumentation: Arbeitsbereiche, Pinsel, Farben, Ebenen, Filter, Auswahlen, Fotobearbeitung sowie Illustrations- und Foto-Tutorials."
    },
    "privacy": {
      "title": "Datenschutzrichtlinie",
      "effectiveDate": "Datum des Inkrafttretens",
      "meta": "Wie {appName} App-Daten, Hosting, Diagnose und Supportanfragen verarbeitet."
    },
    "notFound": {
      "title": "Seite nicht gefunden",
      "text": "Die angeforderte Seite existiert nicht.",
      "action": "Startseite"
    }
  },
  "ru": {
    "footer": {
      "madeBy": "Сделано Capy Atelier"
    },
    "lang": "ru",
    "locale": "ru_RU",
    "name": "Русский",
    "nav": {
      "privacy": "Конфиденциальность",
      "webDemo": "Веб-демо",
      "download": "Скачать",
      "documentation": "Документация",
      "home": "Главная",
      "language": "Язык",
      "main": "Основная навигация",
      "skip": "Перейти к содержимому",
      "github": "{appName} на GitHub"
    },
    "home": {
      "title": "{appName}",
      "description": "{appName} — это бесплатное приложение для создания эскизов, иллюстраций и фотографий с мощным механизмом рисования с ускорением GPU.",
      "workspaces": "Рабочая область",
      "slides": {
        "sketch": "Чернильный рисунок поезда под большим деревом в рабочем пространстве Sketch, где рисунок заполняет экран, а по краям расположено несколько инструментов.",
        "paint": "Картина маслом дома у моря на закате в рабочем пространстве Paint, с кистями, цветами и слоями рядом с холстом.",
        "photo": "Фотография небольшого террариума в рабочей области Photo; объект сохранён как слой выделения над фотографией."
      },
      "meta": "{appName} — это бесплатное приложение для создания эскизов, иллюстраций и фотографий с мощным механизмом рисования с ускорением GPU."
    },
    "download": {
      "title": "Скачать",
      "heading": "Бесплатно на всех платформах",
      "intro": "Если что-то можно улучшить, {feedback}.",
      "feedback": "сообщите нам на GitHub",

      "platforms": [
        "iPhone и iPad",
        "Android",
        "Linux",
        "Windows",
        "macOS"
      ],
      "otherPlatforms": "Другие платформы",
      "web": "Веб",

      "downloadFor": "Скачать {version} · {platform}",
      "openWebApp": "Открыть веб-приложение",

      "variants": {
        "apk": "APK",
        "flatpak": "Flatpak",
        "x64": "x64",
        "arm64": "ARM64",
        "appleSilicon": "Apple silicon"
      },
      "copy": "Копировать",
      "copied": "Скопировано",
      "pastVersions": "Предыдущие версии",
      "allReleases": "Выпуски на GitHub",
      "notesLanguage": "Примечания к выпуску на английском языке.",
      "meta": "Скачайте {appName}."
    },
    "versions": {
      "title": "Предыдущие версии",
      "intro": "Если обновление вызвало проблемы, можно вернуться к одной из прежних версий.",
      "empty": "Пока не выпущено ни одной версии.",
      "version": "Версия {version}",
      "released": "Выпущена {date}",
      "latest": "Последняя",
      "upcoming": "Скоро",
      "files": "Файлы",
      "github": "Другие загрузки на GitHub",
      "meta": "Все выпущенные версии {appName} с примечаниями к выпуску и ссылками для скачивания."
    },
    "beta": {
      "title": "Бета-программа",
      "heading": "Новые функции раньше всех",
      "meta": "Попробуйте бета-версию {appName} в браузере, на Android, iPhone, iPad, Mac или Linux.",
      "intro": "Бета-версии бывают нестабильными, поэтому сначала {backup}. Если что-то пошло не так, {feedback}.",
      "backup": "сделайте резервную копию рисунков",
      "openWeb": "Открыть веб-бету",
      "joinPlay": "Присоединиться к бете в Google Play",
      "joinTestFlight": "Присоединиться к бете в TestFlight",
      "getFlatpak": "Скачать бета-версию Flatpak",
      "notes": {
        "android": "После этого обновите {appName} в Google Play. Бета-версия заменит обычную.",
        "ipad": "Через приложение Apple TestFlight. Бета-версия заменит версию из App Store.",
        "mac": "Для Mac с Apple silicon. Бета-версия заменит версию из App Store.",
        "linux": "Устанавливается рядом с обычной версией и использует те же рисунки.",
        "windows": "Бета-версии для Windows пока нет. У веб-беты своя галерея.",
        "other": "У веб-беты своя галерея, отдельная от веб-приложения."
      },
      "regular": "Обычная версия"
    },
    "betaHelp": {
      "title": "Помощь по бета-версии",
      "meta": "Как установить бета-версию {appName} и вернуться к обычной версии.",
      "saveCopy": "Файл > Сохранить копию…",
      "openFile": "Файл > Открыть…",
      "mainMenu": "Главное меню",
      "webApp": "веб-приложении",
      "backupLink": "Сделайте резервную копию рисунков.",
      "backup": {
        "title": "Прежде чем начать",
        "text": "Бета-версии первыми получают новые функции и часто обновляются, поэтому в них бывают ошибки. На Android, iPhone, iPad и Mac бета-версия заменяет обычную. В Linux она использует те же рисунки, что и обычная версия. Рисунки с новыми функциями в обычной версии могут открыться только как превью.",
        "steps": [
          "Откройте каждый рисунок, который хотите сохранить, и выберите {saveCopy}, чтобы сохранить его в файл. В рабочем пространстве «Набросок» меню **Файл** находится в разделе {mainMenu}, а на Mac — в строке меню.",
          "Сохраните копии вне {appName}, например в iCloud Drive или в папке «Загрузки»."
        ]
      },
      "web": {
        "title": "Веб",
        "drawings": "**Где мои рисунки?** У веб-беты своя галерея. Ваши рисунки по-прежнему в {webApp}. Чтобы перенести рисунок, выберите {saveCopy} в веб-приложении, а затем {openFile} в бета-версии.",
        "updates": "**Обновления.** Веб-бета обновляется чаще всего, иногда каждый день. Обновите страницу, чтобы получить последнюю версию.",
        "back": "**Как вернуться.** Продолжайте работать в {webApp}. Чтобы сохранить рисунок, сделанный в бета-версии, сохраните в ней копию и откройте её в веб-приложении."
      },
      "android": {
        "title": "Android",
        "steps": [
          "{join} с аккаунтом, который вы используете на телефоне или планшете.",
          "Откройте {listing} и нажмите **Обновить** или **Установить**. Дальше Google Play будет сам устанавливать новые бета-версии."
        ],
        "join": "Присоединитесь к тесту в Google Play",
        "listing": "{appName} в Google Play",
        "noUpdate": "**Обновления всё нет?** Проверьте, что вы присоединились с тем же аккаунтом. Пока Google проверяет новую бета-версию, она может появиться только через несколько часов. APK часто бывает новее.",
        "apk": "APK устанавливается поверх версии из Google Play, а рисунки сохраняются. Скачайте его со {apkPage} и откройте. Если Android спросит, разрешите браузеру устанавливать приложения. APK не обновляется сам: скачивайте каждую новую версию с той же страницы или используйте Obtainium.",
        "apkPage": "страницы APK",
        "obtainium": "{add}. Если ссылка не открывается, добавьте в Obtainium этот адрес:",
        "add": "Добавить {appName} в Obtainium",
        "back": "**Как вернуться.** На странице {appName} в Google Play выйдите из теста. Не удаляйте приложение, пока Google Play не предложит следующую обычную версию, а затем обновите его. Android не может установить более старую версию поверх бета-версии. Чтобы перейти прямо сейчас, сделайте резервную копию рисунков, удалите {appName} и установите заново из Google Play. При удалении стираются рисунки, хранящиеся в приложении."
      },
      "apple": {
        "title": "iPhone, iPad и Mac",
        "steps": [
          "Откройте {invitation} на устройстве, которым хотите пользоваться. Если TestFlight нет, установите его из App Store и снова откройте приглашение.",
          "Примите приглашение и установите бета-версию."
        ],
        "invitation": "приглашение TestFlight",
        "updates": "**Обновления.** TestFlight устанавливает новые бета-версии, если включены автоматические обновления. Каждая бета-версия перестаёт работать через 90 дней, поэтому обновляйтесь заранее.",
        "back": "**Как вернуться.** Откройте {appName} в TestFlight и прекратите тестирование. Затем установите {appName} из {appStore}."
      },
      "linux": {
        "title": "Linux",
        "install": "Откройте {flatpak} в GNOME Software или KDE Discover либо установите её из терминала:",
        "flatpak": "бета-версию Flatpak",
        "shared": "Бета-версия устанавливается рядом с обычной и использует те же рисунки. Меню приложений открывает версию, установленную последней. Обновляет её центр приложений.",
        "back": "**Как вернуться.** Чтобы меню приложений снова открывало обычную версию:",
        "remove": "Чтобы удалить бета-версию:"
      },
      "feedback": {
        "title": "Сообщить о проблеме",
        "text": "{report}. Укажите устройство и версию, а также что вы делали прямо перед тем, как возникла проблема.",
        "report": "Сообщите о ней на GitHub"
      }
    },
    "documentation": {
      "title": "Документация",
      "meta": "Документация {appName}: рабочие пространства, кисти, цвет, слои, фильтры, выделение, обработка фотографий и уроки по иллюстрации и фотографии."
    },
    "privacy": {
      "title": "Политика конфиденциальности",
      "effectiveDate": "Дата вступления в силу",
      "meta": "Как {appName} обрабатывает данные приложений, хостинг, диагностику и запросы на поддержку."
    },
    "notFound": {
      "title": "Страница не найдена",
      "text": "Запрошенная страница не существует.",
      "action": "Главная"
    }
  },
  "th": {
    "footer": {
      "madeBy": "สร้างโดย Capy Atelier"
    },
    "lang": "th",
    "locale": "th_TH",
    "name": "ไทย",
    "nav": {
      "privacy": "ความเป็นส่วนตัว",
      "webDemo": "การสาธิตเว็บ",
      "download": "ดาวน์โหลด",
      "documentation": "เอกสารประกอบ",
      "home": "หน้าหลัก",
      "language": "ภาษา",
      "main": "การนำทางหลัก",
      "skip": "ข้ามไปที่เนื้อหา",
      "github": "{appName} บน GitHub"
    },
    "home": {
      "title": "{appName}",
      "description": "{appName} เป็นแอปฟรีสำหรับการสเก็ตช์ภาพ ภาพประกอบ และการถ่ายภาพ พร้อมด้วยกลไกการลงสีที่เร่งประสิทธิภาพ GPU อันทรงพลัง",
      "workspaces": "พื้นที่ทำงาน",
      "slides": {
        "sketch": "ภาพวาดหมึกของรถไฟใต้ต้นไม้ใหญ่ในพื้นที่ทำงาน Sketch โดยที่ภาพวาดนั้นเต็มหน้าจอและมีเครื่องมือสองสามชิ้นอยู่ที่ขอบ",
        "paint": "ภาพวาดสีน้ำมันของบ้านริมทะเลยามพระอาทิตย์ตกดินในพื้นที่ทำงาน Paint พร้อมด้วยพู่กัน สี และเลเยอร์ข้างผ้าใบ",
        "photo": "รูปถ่ายของตู้กระจกขนาดเล็กในพื้นที่ทำงาน Photo โดยบันทึกวัตถุหลักเป็นเลเยอร์พื้นที่เลือกไว้เหนือภาพถ่าย"
      },
      "meta": "{appName} เป็นแอปฟรีสำหรับการสเก็ตช์ภาพ ภาพประกอบ และการถ่ายภาพ พร้อมด้วยกลไกการลงสีที่เร่งประสิทธิภาพ GPU อันทรงพลัง"
    },
    "download": {
      "title": "ดาวน์โหลด",
      "heading": "ฟรีทุกแพลตฟอร์ม",
      "intro": "หากมีอะไรที่ควรปรับปรุง {feedback}",
      "feedback": "บอกเราได้ที่ GitHub",

      "platforms": [
        "iPhone และ iPad",
        "Android",
        "Linux",
        "Windows",
        "macOS"
      ],
      "otherPlatforms": "แพลตฟอร์มอื่นๆ",
      "web": "เว็บ",

      "downloadFor": "ดาวน์โหลด {version} · {platform}",
      "openWebApp": "เปิดเว็บแอป",

      "variants": {
        "apk": "APK",
        "flatpak": "Flatpak",
        "x64": "x64",
        "arm64": "ARM64",
        "appleSilicon": "Apple silicon"
      },
      "copy": "คัดลอก",
      "copied": "คัดลอกแล้ว",
      "pastVersions": "เวอร์ชันก่อนหน้า",
      "allReleases": "รุ่นที่เผยแพร่บน GitHub",
      "notesLanguage": "บันทึกประจำรุ่นเป็นภาษาอังกฤษ",
      "meta": "ดาวน์โหลด {appName}"
    },
    "versions": {
      "title": "เวอร์ชันก่อนหน้า",
      "intro": "หากอัปเดตแล้วเกิดปัญหา คุณกลับไปใช้เวอร์ชันก่อนหน้าได้",
      "empty": "ยังไม่มีเวอร์ชันที่เผยแพร่",
      "version": "เวอร์ชัน {version}",
      "released": "เผยแพร่เมื่อ {date}",
      "latest": "ล่าสุด",
      "upcoming": "เร็วๆ นี้",
      "files": "ไฟล์",
      "github": "ดาวน์โหลดเพิ่มเติมบน GitHub",
      "meta": "{appName} ทุกเวอร์ชันที่เผยแพร่แล้ว พร้อมบันทึกประจำรุ่นและลิงก์ดาวน์โหลด"
    },
    "beta": {
      "title": "โปรแกรมเบต้า",
      "heading": "ลองฟีเจอร์ใหม่ก่อนใคร",
      "meta": "ลองใช้ {appName} เวอร์ชันเบต้าบนเว็บ, Android, iPhone, iPad, Mac หรือ Linux",
      "intro": "เวอร์ชันเบต้าอาจมีปัญหาได้ จึงควร{backup}ก่อน หากเกิดปัญหา {feedback}",
      "backup": "สำรองภาพของคุณ",
      "openWeb": "เปิดเบต้าบนเว็บ",
      "joinPlay": "เข้าร่วมเบต้าบน Google Play",
      "joinTestFlight": "เข้าร่วมเบต้าใน TestFlight",
      "getFlatpak": "ดาวน์โหลด Flatpak เวอร์ชันเบต้า",
      "notes": {
        "android": "หลังเข้าร่วมแล้ว ให้อัปเดต {appName} ใน Google Play เวอร์ชันเบต้าจะแทนที่เวอร์ชันเสถียร",
        "ipad": "ใช้แอป TestFlight ของ Apple เวอร์ชันเบต้าจะแทนที่เวอร์ชันจาก App Store",
        "mac": "สำหรับ Mac ที่ใช้ Apple silicon เวอร์ชันเบต้าจะแทนที่เวอร์ชันจาก App Store",
        "linux": "ติดตั้งคู่กับเวอร์ชันเสถียรและใช้ภาพชุดเดียวกัน",
        "windows": "ยังไม่มีเวอร์ชันเบต้าสำหรับ Windows เบต้าบนเว็บมีแกลเลอรีแยกต่างหาก",
        "other": "เบต้าบนเว็บมีแกลเลอรีของตัวเอง แยกจากเว็บแอป"
      },
      "regular": "เวอร์ชันเสถียร"
    },
    "betaHelp": {
      "title": "ความช่วยเหลือเวอร์ชันเบต้า",
      "meta": "วิธีติดตั้ง {appName} เวอร์ชันเบต้า และกลับไปใช้เวอร์ชันเสถียร",
      "saveCopy": "ไฟล์ > บันทึกสำเนา…",
      "openFile": "ไฟล์ > เปิด…",
      "mainMenu": "เมนูหลัก",
      "webApp": "เว็บแอป",
      "backupLink": "สำรองภาพของคุณ",
      "backup": {
        "title": "ก่อนเริ่มต้น",
        "text": "เวอร์ชันเบต้าได้ฟีเจอร์ใหม่ก่อนและอัปเดตบ่อย จึงอาจมีข้อผิดพลาด บน Android, iPhone, iPad และ Mac เวอร์ชันเบต้าจะแทนที่เวอร์ชันเสถียร บน Linux เวอร์ชันเบต้าใช้ภาพชุดเดียวกับเวอร์ชันเสถียร ภาพที่ใช้ฟีเจอร์ใหม่อาจเปิดได้เพียงเป็นภาพตัวอย่างในเวอร์ชันเสถียร",
        "steps": [
          "เปิดภาพแต่ละภาพที่ต้องการเก็บไว้ แล้วเลือก {saveCopy} เพื่อบันทึกเป็นไฟล์ ในพื้นที่ทำงานร่างภาพ **ไฟล์**จะอยู่ใน {mainMenu} หรืออยู่ในแถบเมนูบน Mac",
          "บันทึกสำเนาไว้นอก {appName} เช่น ใน iCloud Drive หรือโฟลเดอร์ดาวน์โหลด"
        ]
      },
      "web": {
        "title": "เว็บ",
        "drawings": "**ภาพของฉันอยู่ที่ไหน** เบต้าบนเว็บมีแกลเลอรีของตัวเอง ภาพของคุณยังอยู่ใน{webApp} หากต้องการย้ายภาพมา ให้เลือก {saveCopy} ในเว็บแอป แล้วเลือก {openFile} ในเวอร์ชันเบต้า",
        "updates": "**การอัปเดต** เบต้าบนเว็บได้รับอัปเดตบ่อยที่สุด บางครั้งทุกวัน โหลดหน้าเว็บซ้ำเพื่อรับเวอร์ชันล่าสุด",
        "back": "**กลับไปใช้เวอร์ชันเดิม** เปิด{webApp} หากต้องการเก็บภาพที่วาดในเวอร์ชันเบต้า ให้บันทึกสำเนาในเวอร์ชันเบต้า แล้วเปิดในเว็บแอป"
      },
      "android": {
        "title": "Android",
        "steps": [
          "{join} ด้วยบัญชีที่คุณใช้บนโทรศัพท์หรือแท็บเล็ต",
          "เปิด {listing} แล้วแตะ **อัปเดต** หรือ **ติดตั้ง** หลังจากนั้น Google Play จะติดตั้งเวอร์ชันเบต้าใหม่ให้"
        ],
        "join": "เข้าร่วมการทดสอบบน Google Play",
        "listing": "{appName} ใน Google Play",
        "noUpdate": "**ยังไม่มีอัปเดตใช่ไหม** ตรวจสอบว่าคุณเข้าร่วมด้วยบัญชีเดียวกัน เวอร์ชันเบต้าใหม่อาจใช้เวลาสองสามชั่วโมงกว่าจะปรากฏระหว่างที่ Google ตรวจสอบ APK มักจะใหม่กว่า",
        "apk": "APK ติดตั้งทับเวอร์ชันจาก Google Play ได้ และภาพของคุณยังอยู่ครบ ดาวน์โหลดจาก{apkPage} แล้วเปิดไฟล์ หาก Android ถาม ให้อนุญาตให้เบราว์เซอร์ติดตั้งแอป APK ไม่อัปเดตเอง ต้องดาวน์โหลดไฟล์ใหม่แต่ละรุ่นจากหน้าเดิม หรือใช้ Obtainium",
        "apkPage": "หน้า APK",
        "obtainium": "{add} หากลิงก์ไม่เปิด ให้เพิ่มที่อยู่นี้ใน Obtainium",
        "add": "เพิ่ม {appName} ใน Obtainium",
        "back": "**กลับไปใช้เวอร์ชันเดิม** ในหน้า {appName} บน Google Play ให้ออกจากการทดสอบ เก็บแอปไว้จนกว่า Google Play จะมีเวอร์ชันเสถียรรุ่นถัดไป แล้วจึงอัปเดต Android ติดตั้งเวอร์ชันที่เก่ากว่าทับเวอร์ชันเบต้าไม่ได้ หากต้องการเปลี่ยนทันที ให้สำรองภาพ ถอนการติดตั้ง {appName} แล้วติดตั้งใหม่จาก Google Play การถอนการติดตั้งจะลบภาพที่เก็บไว้ในแอป"
      },
      "apple": {
        "title": "iPhone, iPad และ Mac",
        "steps": [
          "เปิด{invitation}บนอุปกรณ์ที่ต้องการใช้ หากยังไม่มี TestFlight ให้ติดตั้งจาก App Store แล้วเปิดคำเชิญอีกครั้ง",
          "ตอบรับคำเชิญ แล้วติดตั้งเวอร์ชันเบต้า"
        ],
        "invitation": "คำเชิญ TestFlight",
        "updates": "**การอัปเดต** TestFlight จะติดตั้งเวอร์ชันเบต้าใหม่ให้หากเปิดการอัปเดตอัตโนมัติไว้ เวอร์ชันเบต้าแต่ละรุ่นจะใช้งานไม่ได้หลังผ่านไป 90 วัน จึงควรอัปเดตก่อนครบกำหนด",
        "back": "**กลับไปใช้เวอร์ชันเดิม** ใน TestFlight ให้เปิด {appName} แล้วหยุดการทดสอบ จากนั้นติดตั้ง {appName} จาก {appStore}"
      },
      "linux": {
        "title": "Linux",
        "install": "เปิด {flatpak} ใน GNOME Software หรือ KDE Discover หรือติดตั้งจากเทอร์มินัล",
        "flatpak": "Flatpak เวอร์ชันเบต้า",
        "shared": "เวอร์ชันเบต้าติดตั้งคู่กับเวอร์ชันเสถียรและใช้ภาพชุดเดียวกัน เมนูแอปจะเปิดเวอร์ชันที่คุณติดตั้งล่าสุด ศูนย์ซอฟต์แวร์จะอัปเดตให้",
        "back": "**กลับไปใช้เวอร์ชันเดิม** หากต้องการให้เมนูแอปเปิดเวอร์ชันเสถียรอีกครั้ง ให้รันคำสั่งนี้",
        "remove": "หากต้องการลบเวอร์ชันเบต้า ให้รันคำสั่งนี้"
      },
      "feedback": {
        "title": "รายงานปัญหา",
        "text": "{report} บอกเราว่าคุณใช้อุปกรณ์และเวอร์ชันใด และทำอะไรอยู่ก่อนเกิดปัญหา",
        "report": "รายงานบน GitHub"
      }
    },
    "documentation": {
      "title": "เอกสารประกอบ",
      "meta": "เอกสาร {appName}: พื้นที่ทำงาน พู่กัน สี เลเยอร์ ฟิลเตอร์ พื้นที่เลือก การแก้ไขภาพถ่าย และบทเรียนการวาดภาพประกอบและภาพถ่าย"
    },
    "privacy": {
      "title": "นโยบายความเป็นส่วนตัว",
      "effectiveDate": "วันที่มีผลบังคับใช้",
      "meta": "{appName} จัดการข้อมูลแอป โฮสติ้ง การวินิจฉัย และคำขอการสนับสนุนอย่างไร"
    },
    "notFound": {
      "title": "ไม่พบหน้า",
      "text": "ไม่มีหน้าที่ร้องขอ",
      "action": "หน้าหลัก"
    }
  },
  "vi": {
    "footer": {
      "madeBy": "Được thực hiện bởi Capy Atelier"
    },
    "lang": "vi",
    "locale": "vi_VN",
    "name": "Tiếng Việt",
    "nav": {
      "privacy": "Quyền riêng tư",
      "webDemo": "Bản demo web",
      "download": "Tải xuống",
      "documentation": "Tài liệu",
      "home": "Trang chủ",
      "language": "Ngôn ngữ",
      "main": "Điều hướng chính",
      "skip": "Chuyển đến nội dung",
      "github": "{appName} trên GitHub"
    },
    "home": {
      "title": "{appName}",
      "description": "{appName} là một ứng dụng miễn phí để phác thảo, minh họa và chụp ảnh, với công cụ vẽ tăng tốc GPU mạnh mẽ.",
      "workspaces": "Không gian làm việc",
      "slides": {
        "sketch": "Bản vẽ bằng mực về một chiếc xe lửa bên dưới một cái cây lớn trong không gian làm việc Sketch, nơi bản vẽ lấp đầy màn hình và một vài công cụ nằm ở các cạnh.",
        "paint": "Bức tranh sơn dầu về một ngôi nhà bên bờ biển lúc hoàng hôn trong không gian làm việc Paint, với bút vẽ, màu sắc và các lớp bên cạnh khung vẽ.",
        "photo": "Ảnh chụp một hồ cạn nhỏ trong không gian làm việc Photo, với chủ thể được lưu thành lớp vùng chọn phía trên ảnh."
      },
      "meta": "{appName} là một ứng dụng miễn phí để phác thảo, minh họa và chụp ảnh, với công cụ vẽ tăng tốc GPU mạnh mẽ."
    },
    "download": {
      "title": "Tải xuống",
      "heading": "Miễn phí trên mọi nền tảng",
      "intro": "Nếu có điểm nào có thể cải thiện, {feedback}.",
      "feedback": "hãy cho chúng tôi biết trên GitHub",

      "platforms": [
        "iPhone và iPad",
        "Android",
        "Linux",
        "Windows",
        "macOS"
      ],
      "otherPlatforms": "Nền tảng khác",
      "web": "Web",

      "downloadFor": "Tải xuống {version} · {platform}",
      "openWebApp": "Mở ứng dụng web",

      "variants": {
        "apk": "APK",
        "flatpak": "Flatpak",
        "x64": "x64",
        "arm64": "ARM64",
        "appleSilicon": "Apple silicon"
      },
      "copy": "Sao chép",
      "copied": "Đã sao chép",
      "pastVersions": "Các phiên bản trước",
      "allReleases": "Các bản phát hành trên GitHub",
      "notesLanguage": "Ghi chú phát hành bằng tiếng Anh.",
      "meta": "Tải xuống {appName}."
    },
    "versions": {
      "title": "Các phiên bản trước",
      "intro": "Nếu bản cập nhật gây lỗi, bạn có thể quay lại phiên bản trước.",
      "empty": "Chưa có phiên bản nào được phát hành.",
      "version": "Phiên bản {version}",
      "released": "Phát hành ngày {date}",
      "latest": "Mới nhất",
      "upcoming": "Sắp ra mắt",
      "files": "Tệp",
      "github": "Thêm bản tải xuống trên GitHub",
      "meta": "Mọi phiên bản {appName} đã phát hành, kèm ghi chú phát hành và liên kết tải xuống."
    },
    "beta": {
      "title": "Chương trình beta",
      "heading": "Dùng thử tính năng mới trước",
      "meta": "Dùng thử bản beta của {appName} trên web, Android, iPhone, iPad, Mac hoặc Linux.",
      "intro": "Bản beta có thể gặp lỗi, nên hãy {backup} trước. Nếu có gì trục trặc, {feedback}.",
      "backup": "sao lưu các bản vẽ của bạn",
      "openWeb": "Mở bản beta web",
      "joinPlay": "Tham gia bản beta trên Google Play",
      "joinTestFlight": "Tham gia bản beta trong TestFlight",
      "getFlatpak": "Tải xuống Flatpak bản beta",
      "notes": {
        "android": "Sau khi tham gia, hãy cập nhật {appName} trong Google Play. Bản beta sẽ thay thế bản ổn định.",
        "ipad": "Dùng ứng dụng TestFlight của Apple. Bản beta sẽ thay thế bản trên App Store.",
        "mac": "Dành cho máy Mac dùng Apple silicon. Bản beta sẽ thay thế bản trên App Store.",
        "linux": "Được cài cạnh bản ổn định và dùng chung các bản vẽ.",
        "windows": "Chưa có bản beta cho Windows. Bản beta web có thư viện riêng.",
        "other": "Bản beta web có thư viện riêng, tách biệt với ứng dụng web."
      },
      "regular": "Bản ổn định"
    },
    "betaHelp": {
      "title": "Trợ giúp bản beta",
      "meta": "Cách cài đặt bản beta của {appName} và quay lại bản ổn định.",
      "saveCopy": "Tệp > Lưu bản sao…",
      "openFile": "Tệp > Mở…",
      "mainMenu": "Trình đơn chính",
      "webApp": "ứng dụng web",
      "backupLink": "Sao lưu các bản vẽ của bạn.",
      "backup": {
        "title": "Trước khi bắt đầu",
        "text": "Bản beta có tính năng mới trước và được cập nhật thường xuyên, nên có thể có lỗi. Trên Android, iPhone, iPad và Mac, bản beta thay thế bản ổn định. Trên Linux, bản beta dùng chung bản vẽ với bản ổn định. Bản vẽ dùng tính năng mới có thể chỉ mở được dưới dạng bản xem trước trong bản ổn định.",
        "steps": [
          "Mở từng bản vẽ bạn muốn giữ và chọn {saveCopy} để lưu thành tệp. Trong Phác thảo, **Tệp** nằm trong {mainMenu}, hoặc trên thanh menu nếu dùng Mac.",
          "Lưu các bản sao bên ngoài {appName}, chẳng hạn trong iCloud Drive hoặc thư mục Tải về."
        ]
      },
      "web": {
        "title": "Web",
        "drawings": "**Bản vẽ của tôi đâu?** Bản beta web có thư viện riêng. Các bản vẽ của bạn vẫn nằm trong {webApp}. Để mang một bản vẽ sang, hãy chọn {saveCopy} trong ứng dụng web, rồi chọn {openFile} trong bản beta.",
        "updates": "**Cập nhật.** Bản beta web được cập nhật nhiều nhất, có khi mỗi ngày. Tải lại trang để có phiên bản mới nhất.",
        "back": "**Quay lại.** Mở {webApp}. Để giữ một bản vẽ đã làm trong bản beta, hãy lưu bản sao ở đó rồi mở nó trong ứng dụng web."
      },
      "android": {
        "title": "Android",
        "steps": [
          "{join} bằng tài khoản bạn dùng trên điện thoại hoặc máy tính bảng.",
          "Mở {listing} và nhấn **Cập nhật** hoặc **Cài đặt**. Từ đó trở đi, Google Play sẽ cài các bản beta mới."
        ],
        "join": "Tham gia thử nghiệm trên Google Play",
        "listing": "{appName} trên Google Play",
        "noUpdate": "**Chưa thấy bản cập nhật?** Hãy kiểm tra xem bạn đã tham gia bằng cùng một tài khoản chưa. Bản beta mới có thể mất vài giờ mới xuất hiện trong lúc Google xét duyệt. APK thường mới hơn.",
        "apk": "APK cài đè lên bản trên Google Play và giữ nguyên các bản vẽ của bạn. Tải xuống từ {apkPage}, rồi mở tệp. Nếu Android hỏi, hãy cho phép trình duyệt cài đặt ứng dụng. APK không tự cập nhật: hãy tải từng bản mới từ cùng trang đó, hoặc dùng Obtainium.",
        "apkPage": "trang APK",
        "obtainium": "{add}. Nếu liên kết không mở được, hãy thêm địa chỉ này trong Obtainium:",
        "add": "Thêm {appName} vào Obtainium",
        "back": "**Quay lại.** Trên trang {appName} trong Google Play, hãy rời khỏi chương trình thử nghiệm. Giữ ứng dụng cho đến khi Google Play có bản ổn định tiếp theo, rồi cập nhật. Android không thể cài bản cũ hơn đè lên bản beta. Để chuyển ngay, hãy sao lưu bản vẽ, gỡ cài đặt {appName} và cài lại từ Google Play. Gỡ cài đặt sẽ xóa các bản vẽ lưu trong ứng dụng."
      },
      "apple": {
        "title": "iPhone, iPad và Mac",
        "steps": [
          "Mở {invitation} trên thiết bị bạn muốn dùng. Nếu chưa có TestFlight, hãy cài đặt từ App Store rồi mở lại lời mời.",
          "Chấp nhận lời mời, rồi cài đặt bản beta."
        ],
        "invitation": "lời mời TestFlight",
        "updates": "**Cập nhật.** TestFlight sẽ cài các bản beta mới nếu bạn bật cập nhật tự động. Mỗi bản beta ngừng hoạt động sau 90 ngày, nên hãy cập nhật trước thời hạn đó.",
        "back": "**Quay lại.** Trong TestFlight, mở {appName} và ngừng thử nghiệm. Sau đó cài đặt {appName} từ {appStore}."
      },
      "linux": {
        "title": "Linux",
        "install": "Mở {flatpak} trong GNOME Software hoặc KDE Discover, hoặc cài đặt từ terminal:",
        "flatpak": "Flatpak bản beta",
        "shared": "Bản beta được cài cạnh bản ổn định và dùng chung các bản vẽ. Menu ứng dụng sẽ mở bản bạn cài sau cùng. Trung tâm phần mềm sẽ cập nhật nó.",
        "back": "**Quay lại.** Để menu ứng dụng mở lại bản ổn định:",
        "remove": "Để gỡ bản beta:"
      },
      "feedback": {
        "title": "Báo lỗi",
        "text": "{report}. Cho biết bạn dùng thiết bị và phiên bản nào, và bạn vừa làm gì ngay trước khi lỗi xảy ra.",
        "report": "Báo lỗi trên GitHub"
      }
    },
    "documentation": {
      "title": "Tài liệu",
      "meta": "Tài liệu {appName}: không gian làm việc, cọ, màu, lớp, bộ lọc, vùng chọn, xử lý ảnh, cùng các hướng dẫn về minh họa và ảnh."
    },
    "privacy": {
      "title": "Chính sách bảo mật",
      "effectiveDate": "Ngày có hiệu lực",
      "meta": "Cách {appName} xử lý dữ liệu ứng dụng, lưu trữ, chẩn đoán và yêu cầu hỗ trợ."
    },
    "notFound": {
      "title": "Không tìm thấy trang",
      "text": "Trang được yêu cầu không tồn tại.",
      "action": "Trang chủ"
    }
  },
  "tr": {
    "footer": {
      "madeBy": "Capy Atelier tarafından yapılmıştır"
    },
    "lang": "tr",
    "locale": "tr_TR",
    "name": "Türkçe",
    "nav": {
      "privacy": "Gizlilik",
      "webDemo": "Web Demosu",
      "download": "İndir",
      "documentation": "Dokümantasyon",
      "home": "Ana sayfa",
      "language": "Dil",
      "main": "Ana gezinme",
      "skip": "İçeriğe atla",
      "github": "GitHub üzerinde {appName}"
    },
    "home": {
      "title": "{appName}",
      "description": "{appName}, güçlü bir GPU hızlandırmalı boyama motoruna sahip, eskiz, illüstrasyon ve fotoğrafçılık için ücretsiz bir uygulamadır.",
      "workspaces": "Çalışma alanı",
      "slides": {
        "sketch": "Sketch çalışma alanındaki büyük bir ağacın altındaki bir trenin mürekkepli çizimi; burada çizim ekranı dolduruyor ve kenarlarda birkaç araç bulunuyor.",
        "paint": "Paint çalışma alanında, tuvalin yanında fırçalar, renkler ve katmanlar bulunan, gün batımında deniz kenarındaki bir evin yağlıboya tablosu.",
        "photo": "Photo çalışma alanında küçük bir teraryumun fotoğrafı; konu, fotoğrafın üstünde seçim katmanı olarak kaydedilmiş."
      },
      "meta": "{appName}, güçlü bir GPU hızlandırmalı boyama motoruna sahip, eskiz, illüstrasyon ve fotoğrafçılık için ücretsiz bir uygulamadır."
    },
    "download": {
      "title": "İndir",
      "heading": "Tüm platformlarda ücretsiz",
      "intro": "Daha iyi olabilecek bir şey varsa {feedback}.",
      "feedback": "GitHub'da bize bildirin",

      "platforms": [
        "iPhone ve iPad",
        "Android",
        "Linux",
        "Windows",
        "macOS"
      ],
      "otherPlatforms": "Diğer platformlar",
      "web": "Web",

      "downloadFor": "{version} sürümünü indir · {platform}",
      "openWebApp": "Web uygulamasını aç",

      "variants": {
        "apk": "APK",
        "flatpak": "Flatpak",
        "x64": "x64",
        "arm64": "ARM64",
        "appleSilicon": "Apple silicon"
      },
      "copy": "Kopyala",
      "copied": "Kopyalandı",
      "pastVersions": "Önceki sürümler",
      "allReleases": "GitHub'daki sürümler",
      "notesLanguage": "Sürüm notları İngilizcedir.",
      "meta": "{appName}'i indirin."
    },
    "versions": {
      "title": "Önceki sürümler",
      "intro": "Bir güncelleme sorun çıkarırsa önceki bir sürüme dönebilirsiniz.",
      "empty": "Henüz yayımlanmış bir sürüm yok.",
      "version": "Sürüm {version}",
      "released": "{date} tarihinde yayımlandı",
      "latest": "En yeni",
      "upcoming": "Yakında",
      "files": "Dosyalar",
      "github": "GitHub'daki diğer indirmeler",
      "meta": "{appName} uygulamasının yayımlanan tüm sürümleri, sürüm notları ve indirme bağlantılarıyla."
    },
    "beta": {
      "title": "Beta programı",
      "heading": "Yeni özellikleri ilk siz deneyin",
      "meta": "{appName} betasını web'de, Android, iPhone, iPad, Mac veya Linux'ta deneyin.",
      "intro": "Betalarda sorun çıkabilir, bu yüzden önce {backup}. Bir şeyler ters giderse {feedback}.",
      "backup": "çizimlerinizi yedekleyin",
      "openWeb": "Web betasını aç",
      "joinPlay": "Google Play'de betaya katıl",
      "joinTestFlight": "TestFlight'ta betaya katıl",
      "getFlatpak": "Beta Flatpak dosyasını indir",
      "notes": {
        "android": "Katıldıktan sonra {appName} uygulamasını Google Play'de güncelleyin. Beta, kararlı sürümün yerini alır.",
        "ipad": "Apple'ın TestFlight uygulamasını kullanır. Beta, App Store sürümünün yerini alır.",
        "mac": "Apple silicon işlemcili Mac'ler içindir. Beta, App Store sürümünün yerini alır.",
        "linux": "Kararlı sürümün yanına kurulur ve aynı çizimleri kullanır.",
        "windows": "Henüz Windows betası yok. Web betasının kendi galerisi vardır.",
        "other": "Web betasının, web uygulamasından ayrı kendi galerisi vardır."
      },
      "regular": "Kararlı sürüm"
    },
    "betaHelp": {
      "title": "Beta yardımı",
      "meta": "{appName} betası nasıl kurulur ve kararlı sürüme nasıl dönülür.",
      "saveCopy": "Dosya > Kopyasını Kaydet…",
      "openFile": "Dosya > Aç…",
      "mainMenu": "Ana menü",
      "webApp": "web uygulamasında",
      "backupLink": "Çizimlerinizi yedekleyin.",
      "backup": {
        "title": "Başlamadan önce",
        "text": "Betalar yeni özellikleri ilk alır ve sık güncellenir, bu yüzden hatalarla karşılaşabilirsiniz. Android, iPhone, iPad ve Mac'te beta, kararlı sürümün yerini alır. Linux'ta beta, kararlı sürümün çizimlerini paylaşır. Yeni bir özellik kullanan çizimler kararlı sürümde yalnızca önizleme olarak açılabilir.",
        "steps": [
          "Saklamak istediğiniz her çizimi açın ve dosya olarak kaydetmek için {saveCopy} seçeneğini seçin. Eskiz'de **Dosya**, {mainMenu} içindedir; Mac'te menü çubuğundadır.",
          "Kopyaları {appName} dışına kaydedin, örneğin iCloud Drive'a veya İndirilenler klasörüne."
        ]
      },
      "web": {
        "title": "Web",
        "drawings": "**Çizimlerim nerede?** Web betasının kendi galerisi vardır. Çizimleriniz hâlâ {webApp}. Birini taşımak için web uygulamasında {saveCopy} seçeneğini, ardından betada {openFile} seçeneğini seçin.",
        "updates": "**Güncellemeler.** Web betası en sık güncellenen sürümdür, bazen her gün. En yeni sürümü almak için sayfayı yenileyin.",
        "back": "**Geri dönüş.** Çalışmaya {webApp} devam edin. Betada yaptığınız bir çizimi saklamak için betada bir kopyasını kaydedin ve web uygulamasında açın."
      },
      "android": {
        "title": "Android",
        "steps": [
          "{join}. Telefonunuzda veya tabletinizde kullandığınız hesabı kullanın.",
          "{listing} açın ve **Güncelle** veya **Yükle** düğmesine dokunun. Bundan sonra yeni betaları Google Play yükler."
        ],
        "join": "Google Play'de teste katılın",
        "listing": "Google Play'de {appName} sayfasını",
        "noUpdate": "**Henüz güncelleme yok mu?** Aynı hesapla katıldığınızdan emin olun. Google yeni betayı incelerken görünmesi birkaç saat sürebilir. APK çoğu zaman daha yenidir.",
        "apk": "APK, Google Play sürümünün üzerine kurulur ve çizimleriniz korunur. {apkPage} indirip açın. Android sorarsa tarayıcınızın uygulama yüklemesine izin verin. APK kendini güncellemez: her yeni sürümü aynı sayfadan indirin ya da Obtainium kullanın.",
        "apkPage": "APK sayfasından",
        "obtainium": "{add}. Bağlantı açılmazsa bu adresi Obtainium'a ekleyin:",
        "add": "{appName} uygulamasını Obtainium'a ekle",
        "back": "**Geri dönüş.** Google Play'deki {appName} sayfasında testten ayrılın. Google Play bir sonraki kararlı sürümü sunana kadar uygulamayı silmeyin, sonra güncelleyin. Android, betanın üzerine daha eski bir sürüm kuramaz. Hemen geçmek isterseniz çizimlerinizi yedekleyin, {appName} uygulamasını kaldırın ve Google Play'den yeniden yükleyin. Kaldırma işlemi uygulamada saklanan çizimleri siler."
      },
      "apple": {
        "title": "iPhone, iPad ve Mac",
        "steps": [
          "{invitation} kullanmak istediğiniz cihazda açın. TestFlight yoksa App Store'dan yükleyin ve daveti yeniden açın.",
          "Daveti kabul edin, ardından betayı yükleyin."
        ],
        "invitation": "TestFlight davetini",
        "updates": "**Güncellemeler.** Otomatik güncellemeler açıksa TestFlight yeni betaları yükler. Her beta 90 gün sonra çalışmayı bırakır, bu yüzden bu süre dolmadan güncelleyin.",
        "back": "**Geri dönüş.** TestFlight'ta {appName} uygulamasını açın ve testi durdurun. Ardından {appName} uygulamasını {appStore}'dan yükleyin."
      },
      "linux": {
        "title": "Linux",
        "install": "{flatpak} GNOME Software veya KDE Discover'da açın ya da terminalden kurun:",
        "flatpak": "Beta Flatpak dosyasını",
        "shared": "Beta, kararlı sürümün yanına kurulur ve aynı çizimleri kullanır. Uygulama menüsü en son kurduğunuz sürümü açar. Güncellemeleri yazılım merkeziniz yapar.",
        "back": "**Geri dönüş.** Uygulama menüsünün yeniden kararlı sürümü açması için:",
        "remove": "Betayı kaldırmak için:"
      },
      "feedback": {
        "title": "Sorun bildir",
        "text": "{report}. Hangi cihazı ve sürümü kullandığınızı ve sorun çıkmadan hemen önce ne yaptığınızı yazın.",
        "report": "GitHub'da bildirin"
      }
    },
    "documentation": {
      "title": "Dokümantasyon",
      "meta": "{appName} belgeleri: çalışma alanları, fırçalar, renk, katmanlar, filtreler, seçimler, fotoğraf düzenleme ile illüstrasyon ve fotoğraf eğitimleri."
    },
    "privacy": {
      "title": "Gizlilik Politikası",
      "effectiveDate": "Geçerlilik tarihi",
      "meta": "{appName}'nun uygulama verilerini, barındırmayı, tanılamayı ve destek isteklerini nasıl ele aldığı."
    },
    "notFound": {
      "title": "Sayfa bulunamadı",
      "text": "İstenilen sayfa mevcut değil.",
      "action": "Ana sayfa"
    }
  },
  "it": {
    "footer": {
      "madeBy": "Prodotto da Capy Atelier"
    },
    "lang": "it",
    "locale": "it_IT",
    "name": "Italiano",
    "nav": {
      "privacy": "Privacy",
      "webDemo": "Demo Web",
      "download": "Scarica",
      "documentation": "Documentazione",
      "home": "Pagina iniziale",
      "language": "Lingua",
      "main": "Navigazione principale",
      "skip": "Vai al contenuto",
      "github": "{appName} su GitHub"
    },
    "home": {
      "title": "{appName}",
      "description": "{appName} è un'app gratuita per schizzi, illustrazioni e fotografie, con un potente motore di pittura accelerato GPU.",
      "workspaces": "Spazio di lavoro",
      "slides": {
        "sketch": "Un disegno a inchiostro di un treno sotto un grande albero nell'area di lavoro Sketch, dove il disegno riempie lo schermo e alcuni strumenti si trovano ai bordi.",
        "paint": "Un dipinto a olio di una casa al mare al tramonto nello spazio di lavoro Paint, con pennelli, colori e strati accanto alla tela.",
        "photo": "Una fotografia di un piccolo terrario nell'area di lavoro Photo, con il soggetto salvato come livello di selezione sopra la foto."
      },
      "meta": "{appName} è un'app gratuita per schizzi, illustrazioni e fotografie, con un potente motore di pittura accelerato GPU."
    },
    "download": {
      "title": "Scarica",
      "heading": "Gratis su tutte le piattaforme",
      "intro": "Se c’è qualcosa da migliorare, {feedback}.",
      "feedback": "faccelo sapere su GitHub",

      "platforms": [
        "iPhone e iPad",
        "Android",
        "Linux",
        "Windows",
        "macOS"
      ],
      "otherPlatforms": "Altre piattaforme",
      "web": "Web",

      "downloadFor": "Scarica {version} · {platform}",
      "openWebApp": "Apri l'app Web",

      "variants": {
        "apk": "APK",
        "flatpak": "Flatpak",
        "x64": "x64",
        "arm64": "ARM64",
        "appleSilicon": "Apple silicon"
      },
      "copy": "Copia",
      "copied": "Copiato",
      "pastVersions": "Versioni precedenti",
      "allReleases": "Versioni su GitHub",
      "notesLanguage": "Le note di rilascio sono in inglese.",
      "meta": "Scarica {appName}."
    },
    "versions": {
      "title": "Versioni precedenti",
      "intro": "Se un aggiornamento ti dà problemi, puoi tornare a una versione precedente.",
      "empty": "Non è ancora stata pubblicata nessuna versione.",
      "version": "Versione {version}",
      "released": "Pubblicata il {date}",
      "latest": "Più recente",
      "upcoming": "In arrivo",
      "files": "File",
      "github": "Altri download su GitHub",
      "meta": "Tutte le versioni pubblicate di {appName}, con note di rilascio e link per il download."
    },
    "beta": {
      "title": "Programma beta",
      "heading": "Prova per primo le novità",
      "meta": "Prova la beta di {appName} sul Web, su Android, iPhone, iPad, Mac o Linux.",
      "intro": "Le beta possono avere problemi, quindi {backup} prima. Se qualcosa va storto, {feedback}.",
      "backup": "fai un backup dei tuoi disegni",
      "openWeb": "Apri la beta Web",
      "joinPlay": "Partecipa alla beta su Google Play",
      "joinTestFlight": "Partecipa alla beta in TestFlight",
      "getFlatpak": "Scarica il Flatpak beta",
      "notes": {
        "android": "Dopo l'iscrizione, aggiorna {appName} su Google Play. La beta sostituisce la versione stabile.",
        "ipad": "Usa l'app TestFlight di Apple. La beta sostituisce la versione dell'App Store.",
        "mac": "Per Mac con Apple silicon. La beta sostituisce la versione dell'App Store.",
        "linux": "Si installa accanto alla versione stabile e usa gli stessi disegni.",
        "windows": "Non c'è ancora una beta per Windows. La beta Web ha una galleria tutta sua.",
        "other": "La beta Web ha una galleria tutta sua, separata da quella dell'app Web."
      },
      "regular": "Versione stabile"
    },
    "betaHelp": {
      "title": "Aiuto per la beta",
      "meta": "Come installare la beta di {appName} e tornare alla versione stabile.",
      "saveCopy": "File > Salva una copia…",
      "openFile": "File > Apri…",
      "mainMenu": "Menu principale",
      "webApp": "app Web",
      "backupLink": "Fai un backup dei tuoi disegni.",
      "backup": {
        "title": "Prima di iniziare",
        "text": "Le beta ricevono per prime le novità e si aggiornano spesso, quindi aspettati qualche bug. Su Android, iPhone, iPad e Mac la beta sostituisce la versione stabile. Su Linux usa gli stessi disegni della versione stabile. I disegni che usano una novità potrebbero aprirsi solo come anteprima nella versione stabile.",
        "steps": [
          "Apri ogni disegno che vuoi conservare e scegli {saveCopy} per salvarlo come file. In Schizzo, **File** si trova nel {mainMenu}, o nella barra dei menu su Mac.",
          "Salva le copie fuori da {appName}, per esempio in iCloud Drive o nella cartella Download."
        ]
      },
      "web": {
        "title": "Web",
        "drawings": "**Dove sono i miei disegni?** La beta Web ha una galleria tutta sua. I tuoi disegni sono ancora nell'{webApp}. Per portarne uno nella beta, scegli {saveCopy} nell'app Web, poi {openFile} nella beta.",
        "updates": "**Aggiornamenti.** La beta Web è quella aggiornata più spesso, a volte ogni giorno. Ricarica la pagina per avere l'ultima versione.",
        "back": "**Tornare indietro.** Apri l'{webApp}. Per tenere un disegno fatto nella beta, salvane una copia lì e aprila nell'app Web."
      },
      "android": {
        "title": "Android",
        "steps": [
          "{join} con l'account che usi sul telefono o sul tablet.",
          "Apri {listing} e tocca **Aggiorna** o **Installa**. Da quel momento Google Play installa le nuove beta."
        ],
        "join": "Partecipa al test su Google Play",
        "listing": "{appName} su Google Play",
        "noUpdate": "**Nessun aggiornamento?** Controlla di aver partecipato con lo stesso account. Una nuova beta può impiegare qualche ora a comparire mentre Google la esamina. Spesso l'APK è più recente.",
        "apk": "L'APK si installa sopra la versione di Google Play e conserva i tuoi disegni. Scaricalo dalla {apkPage}, poi aprilo. Se Android lo chiede, consenti al browser di installare app. L'APK non si aggiorna da solo: scarica ogni nuova versione dalla stessa pagina oppure usa Obtainium.",
        "apkPage": "pagina dell'APK",
        "obtainium": "{add}. Se il link non si apre, aggiungi questo indirizzo in Obtainium:",
        "add": "Aggiungi {appName} a Obtainium",
        "back": "**Tornare indietro.** Nella pagina di {appName} su Google Play, abbandona il test. Tieni l'app finché Google Play non offre la prossima versione stabile, poi aggiornala. Android non può installare una versione precedente sopra la beta. Per cambiare subito, fai un backup dei tuoi disegni, disinstalla {appName} e reinstallalo da Google Play. La disinstallazione elimina i disegni salvati nell'app."
      },
      "apple": {
        "title": "iPhone, iPad e Mac",
        "steps": [
          "Apri l'{invitation} sul dispositivo che vuoi usare. Se non hai TestFlight, installalo dall'App Store e riapri l'invito.",
          "Accetta l'invito, poi installa la beta."
        ],
        "invitation": "invito di TestFlight",
        "updates": "**Aggiornamenti.** TestFlight installa le nuove beta se gli aggiornamenti automatici sono attivi. Ogni beta smette di funzionare dopo 90 giorni, quindi aggiorna prima.",
        "back": "**Tornare indietro.** In TestFlight, apri {appName} e interrompi il test. Poi installa {appName} dall'{appStore}."
      },
      "linux": {
        "title": "Linux",
        "install": "Apri il {flatpak} in GNOME Software o KDE Discover, oppure installalo dal terminale:",
        "flatpak": "Flatpak beta",
        "shared": "La beta si installa accanto alla versione stabile e usa gli stessi disegni. Il menu delle app apre la versione installata per ultima. Il centro software si occupa degli aggiornamenti.",
        "back": "**Tornare indietro.** Per far aprire di nuovo la versione stabile dal menu delle app:",
        "remove": "Per rimuovere la beta:"
      },
      "feedback": {
        "title": "Segnala un problema",
        "text": "{report}. Indica quale dispositivo e versione hai usato e cosa hai fatto subito prima del problema.",
        "report": "Segnalalo su GitHub"
      }
    },
    "documentation": {
      "title": "Documentazione",
      "meta": "Documentazione {appName}: aree di lavoro, pennelli, colore, livelli, filtri, selezioni, fotoritocco e tutorial su illustrazione e foto."
    },
    "privacy": {
      "title": "Informativa sulla privacy",
      "effectiveDate": "Data di entrata in vigore",
      "meta": "In che modo {appName} gestisce i dati delle app, l'hosting, la diagnostica e le richieste di supporto."
    },
    "notFound": {
      "title": "Pagina non trovata",
      "text": "La pagina richiesta non esiste.",
      "action": "Pagina iniziale"
    }
  }
};
