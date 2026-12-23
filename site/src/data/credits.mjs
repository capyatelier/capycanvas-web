import { brandTranslations } from './branding.mjs';

export const licenses = {
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC0 1.0': 'https://creativecommons.org/publicdomain/zero/1.0/',
  publicDomain: 'https://creativecommons.org/publicdomain/mark/1.0/',
};

const fedora = 'Fedora Design Team';
const owner = 'Zack Drach';

/** @type {{ id: 'licensed' | 'publicDomain' | 'starter' | 'photos', items: { title: string, artist: string, date?: string, license?: keyof typeof licenses, source?: string }[] }[]} */
export const creditGroups = [
  { id: 'licensed', items: [
    { title: 'Green Valley (Fedora 37 wallpaper)', artist: fedora, date: '2022', license: 'CC BY-SA 4.0', source: 'https://src.fedoraproject.org/rpms/f37-backgrounds' },
    { title: 'River and Bridge (Fedora 42 wallpaper)', artist: `Madeline Peck, ${fedora}`, date: '2025', license: 'CC BY-SA 4.0', source: 'https://gitlab.com/fedora/design/team/release-artwork/default-wallpaper/-/issues/21' },
    { title: 'Forest Pond (Fedora 34 wallpaper)', artist: fedora, date: '2021', license: 'CC BY-SA 4.0', source: 'https://src.fedoraproject.org/rpms/f34-backgrounds' },
    { title: 'Shuttle Launch (Fedora 43 wallpaper)', artist: `Madeline Peck, ${fedora}`, date: '2025', license: 'CC BY-SA 4.0', source: 'https://gitlab.com/fedora/design/team/release-artwork/default-wallpaper/-/issues/22' },
    { title: 'Misty Island (Fedora 26 wallpaper)', artist: `Kyle R. Conway, Máirín Duffy, ${fedora}`, date: '2017', license: 'CC BY-SA 4.0', source: 'https://fedoraproject.org/wiki/Wallpapers' },
    { title: 'waves (Fedora 24 supplemental wallpaper)', artist: 'ali4129', date: '2016', license: 'CC BY-SA 4.0', source: 'https://src.fedoraproject.org/rpms/f24-backgrounds' },
    { title: 'I see stars (Fedora 30 supplemental wallpaper)', artist: 'haven1', date: '2019', license: 'CC0 1.0', source: 'https://src.fedoraproject.org/rpms/f30-backgrounds' },
    { title: 'Scarlet Tree (KDE Plasma wallpaper)', artist: 'axo1otl', license: 'CC BY-SA 4.0', source: 'https://invent.kde.org/plasma/plasma-workspace-wallpapers/-/tree/master/ScarletTree' },
    { title: 'Spooky Cute House', artist: 'David Revoy, www.davidrevoy.com', date: '2021', license: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:2021-05-19_Spooky-Cute-House_by-David-Revoy.jpg' },
    { title: 'Pepper&Carrot cottage', artist: 'David Revoy, www.davidrevoy.com', date: '2014', license: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:Pepper%26Carrot_cottage.jpg' },
  ] },
  { id: 'publicDomain', items: [
    { title: 'Shower Below the Summit, from Thirty-Six Views of Mount Fuji', artist: 'Katsushika Hokusai', date: 'c. 1830–33', license: 'CC0 1.0', source: 'https://www.artic.edu/artworks/87008' },
    { title: 'Plovers Flying Across a River above Snow-Laden Reeds', artist: 'Kamisaka Sekka', date: '1909–10', license: 'CC0 1.0', source: 'https://www.artic.edu/artworks/127733' },
    { title: 'Young Hare', artist: 'Albrecht Dürer', date: '1502', license: 'publicDomain', source: 'https://commons.wikimedia.org/wiki/File:Albrecht_D%C3%BCrer_-_Hare,_1502_-_Google_Art_Project.jpg' },
    { title: 'Still Life with Lemons, Oranges and a Rose', artist: 'Francisco de Zurbarán', date: '1633', license: 'publicDomain', source: 'https://commons.wikimedia.org/wiki/File:Francisco_de_Zurbar%C3%A1n_-_Still_Life_with_Lemons,_Oranges_and_a_Rose.jpg' },
    { title: 'Wild Strawberries in a Wan Li Bowl', artist: 'Adriaen Coorte', date: '1704', license: 'publicDomain', source: 'https://commons.wikimedia.org/wiki/File:Wild_Strawberries_in_a_Wan_Li_Bowl_LACMA_M.2009.106.5.jpg' },
    { title: 'Still Life of Asparagus', artist: 'Adriaen Coorte', date: '1703', license: 'publicDomain', source: 'https://commons.wikimedia.org/wiki/File:Adriaen_Coorte_-_Still_Life_of_Asparagus_-_Fitzwilliam.jpg' },
    { title: 'Discomedusae, from Kunstformen der Natur', artist: 'Ernst Haeckel', date: '1904', license: 'publicDomain', source: 'https://commons.wikimedia.org/wiki/File:Haeckel_Discomedusae_8.jpg' },
    { title: 'The Ten Largest, No. 3, Youth', artist: 'Hilma af Klint', date: '1907', license: 'publicDomain', source: 'https://commons.wikimedia.org/wiki/File:Hilma_af_Klint_-_The_Ten_Largest_No._3_-_Youth_-_1907.jpg' },
    { title: 'Non-Objective Composition (Suprematism)', artist: 'Olga Rozanova', date: '1916–17', license: 'publicDomain', source: 'https://commons.wikimedia.org/wiki/File:Non-Objective_Composition_(Suprematism)_(Rozanova,_1916-1917)_-_anagoria.jpg' },
  ] },
  { id: 'starter', items: [
    { title: 'The Suspension Bridge on the Border of Hida and Etchū Provinces', artist: 'Katsushika Hokusai', date: 'c. 1830', license: 'CC0 1.0', source: 'https://www.metmuseum.org/art/collection/search/53192' },
    { title: 'Painterly Architectonic', artist: 'Lyubov Popova', date: '1917', license: 'publicDomain', source: 'https://commons.wikimedia.org/wiki/File:NY_Moma_popova_architectonic.JPG' },
    { title: 'Quince, Cabbage, Melon, and Cucumber', artist: 'Juan Sánchez Cotán', date: 'c. 1602', license: 'publicDomain', source: 'https://commons.wikimedia.org/wiki/File:S%C3%A1nchez_Cot%C3%A1n_(Bodeg%C3%B3n_con_membrillo,_repollo,_mel%C3%B3n_y_pepino).jpg' },
  ] },
  { id: 'photos', items: [
    'Terrarium', 'Driftwood Riparium', 'Driftwood Riparium Wide', 'Moss Tower', 'Moss Tower Corner', 'Moss Tower Close-Up', 'Stone and Fern', 'Tall Planted Tank', 'Leaves Up Close',
  ].map(title => ({ title, artist: owner })) },
];

export const credits = brandTranslations({
  en: {
    title: 'Credits',
    meta: 'The artists behind the pictures we show in {appName}, on capycanvas.art and in our app store screenshots, and the license for each one.',
    lead: 'Thank you to the artists whose work we show in {appName}, on this website and in our app store screenshots.',
    groups: {
      licensed: 'Creative Commons artwork',
      publicDomain: 'Public domain artwork',
      starter: 'In the gallery when you first open the app',
      photos: 'Aquarium and terrarium photos',
    },
    changes: 'We resized these pictures and saved them as layered files, and one store screenshot puts the Halftone filter on half of Shuttle Launch. Our changed versions of the CC BY-SA pictures are shared under CC BY-SA 4.0.',
    publicDomain: 'Public domain',
  },
  ja: {
    title: 'クレジット',
    meta: '{appName}のアプリ、capycanvas.art、ストアのスクリーンショットで使っている作品の作者と、各作品のライセンスです。',
    lead: '{appName}のアプリ、このウェブサイト、ストアのスクリーンショットで作品を使わせていただいているアーティストの皆さんに感謝します。',
    groups: {
      licensed: 'クリエイティブ・コモンズの作品',
      publicDomain: 'パブリックドメインの作品',
      starter: 'アプリを初めて開いたときにギャラリーにある作品',
      photos: 'アクアリウムとテラリウムの写真',
    },
    changes: 'これらの画像はサイズを変え、レイヤー付きのファイルとして保存しました。ストアのスクリーンショットの1枚では、Shuttle Launch の半分に「網点」フィルターをかけています。CC BY-SA の画像に手を加えたものは、CC BY-SA 4.0 で公開しています。',
    publicDomain: 'パブリックドメイン',
  },
  zh: {
    title: '致谢',
    meta: '{appName}应用、capycanvas.art 网站和应用商店截图中所用图片的作者，以及每张图片的许可协议。',
    lead: '感谢这些艺术家，我们在{appName}、本网站和应用商店截图中展示了他们的作品。',
    groups: {
      licensed: '知识共享许可作品',
      publicDomain: '公有领域作品',
      starter: '首次打开应用时图库里的作品',
      photos: '水族箱和生态缸照片',
    },
    changes: '我们调整了这些图片的尺寸，并保存为带图层的文件。其中一张商店截图给 Shuttle Launch 的一半加上了“半调”滤镜。我们修改过的 CC BY-SA 图片以 CC BY-SA 4.0 共享。',
    publicDomain: '公有领域',
  },
  'zh-Hant': {
    title: '致謝',
    meta: '{appName}應用程式、capycanvas.art 網站和應用程式商店截圖中所用圖片的作者，以及每張圖片的授權條款。',
    lead: '感謝這些藝術家，我們在{appName}、本網站和應用程式商店截圖中展示了他們的作品。',
    groups: {
      licensed: '創用 CC 授權作品',
      publicDomain: '公有領域作品',
      starter: '首次開啟應用程式時圖庫裡的作品',
      photos: '水族箱與生態缸照片',
    },
    changes: '我們調整了這些圖片的尺寸，並儲存為含圖層的檔案。其中一張商店截圖在 Shuttle Launch 的一半套用了「半色調」濾鏡。我們修改過的 CC BY-SA 圖片以 CC BY-SA 4.0 分享。',
    publicDomain: '公有領域',
  },
  ko: {
    title: '크레딧',
    meta: '{appName} 앱과 capycanvas.art, 앱 스토어 스크린샷에 쓰인 이미지의 작가와 작품별 라이선스입니다.',
    lead: '{appName} 앱과 이 웹사이트, 앱 스토어 스크린샷에 작품이 실린 작가분들께 감사드립니다.',
    groups: {
      licensed: '크리에이티브 커먼즈 작품',
      publicDomain: '퍼블릭 도메인 작품',
      starter: '앱을 처음 열 때 갤러리에 있는 작품',
      photos: '어항과 테라리움 사진',
    },
    changes: '이 이미지들은 크기를 조정한 뒤 레이어가 있는 파일로 저장했습니다. 스토어 스크린샷 한 장에서는 Shuttle Launch의 절반에 ‘하프톤’ 필터를 적용했습니다. CC BY-SA 이미지를 수정한 버전은 CC BY-SA 4.0으로 공유합니다.',
    publicDomain: '퍼블릭 도메인',
  },
  es: {
    title: 'Créditos',
    meta: 'Los artistas de las imágenes que mostramos en {appName}, en capycanvas.art y en nuestras capturas para las tiendas de apps, con la licencia de cada una.',
    lead: 'Gracias a los artistas cuyas obras aparecen en {appName}, en esta web y en nuestras capturas para las tiendas de apps.',
    groups: {
      licensed: 'Obras con licencia Creative Commons',
      publicDomain: 'Obras de dominio público',
      starter: 'En la galería al abrir la app por primera vez',
      photos: 'Fotos de acuarios y terrarios',
    },
    changes: 'Cambiamos el tamaño de estas imágenes y las guardamos como archivos con capas. En una de las capturas para las tiendas, la mitad de Shuttle Launch lleva el filtro «Semitono». Nuestras versiones modificadas de las imágenes CC BY-SA se comparten bajo CC BY-SA 4.0.',
    publicDomain: 'Dominio público',
  },
  'pt-BR': {
    title: 'Créditos',
    meta: 'Os artistas das imagens que mostramos no {appName}, em capycanvas.art e nas nossas capturas de tela das lojas de apps, com a licença de cada uma.',
    lead: 'Obrigado aos artistas cujas obras aparecem no {appName}, neste site e nas nossas capturas de tela das lojas de apps.',
    groups: {
      licensed: 'Obras com licença Creative Commons',
      publicDomain: 'Obras em domínio público',
      starter: 'Na galeria quando você abre o app pela primeira vez',
      photos: 'Fotos de aquários e terrários',
    },
    changes: 'Redimensionamos estas imagens e as salvamos como arquivos com camadas. Em uma das capturas de tela das lojas, metade de Shuttle Launch está com o filtro “Meio-tom”. Compartilhamos nossas versões modificadas das imagens CC BY-SA sob CC BY-SA 4.0.',
    publicDomain: 'Domínio público',
  },
  id: {
    title: 'Kredit',
    meta: 'Para seniman di balik gambar yang kami tampilkan di {appName}, di capycanvas.art, dan di tangkapan layar toko aplikasi kami, beserta lisensi tiap gambar.',
    lead: 'Terima kasih kepada para seniman yang karyanya kami tampilkan di {appName}, di situs ini, dan di tangkapan layar toko aplikasi kami.',
    groups: {
      licensed: 'Karya berlisensi Creative Commons',
      publicDomain: 'Karya domain publik',
      starter: 'Di galeri saat aplikasi pertama kali dibuka',
      photos: 'Foto akuarium dan terarium',
    },
    changes: 'Kami mengubah ukuran gambar-gambar ini dan menyimpannya sebagai file berlapis. Di salah satu tangkapan layar toko, separuh Shuttle Launch diberi filter “Raster Titik”. Gambar CC BY-SA yang sudah kami ubah dibagikan dengan lisensi CC BY-SA 4.0.',
    publicDomain: 'Domain publik',
  },
  fr: {
    title: 'Crédits',
    meta: 'Les artistes des images que nous montrons dans {appName}, sur capycanvas.art et dans nos captures d’écran pour les boutiques d’applications, avec la licence de chacune.',
    lead: 'Merci aux artistes dont nous montrons les œuvres dans {appName}, sur ce site et dans nos captures d’écran pour les boutiques d’applications.',
    groups: {
      licensed: 'Œuvres sous licence Creative Commons',
      publicDomain: 'Œuvres du domaine public',
      starter: 'Dans la galerie à la première ouverture de l’appli',
      photos: 'Photos d’aquariums et de terrariums',
    },
    changes: 'Nous avons redimensionné ces images et les avons enregistrées en fichiers à calques. Sur une des captures d’écran des boutiques, le filtre « Demi-teintes » couvre la moitié de Shuttle Launch. Nos versions modifiées des images CC BY-SA sont partagées sous CC BY-SA 4.0.',
    publicDomain: 'Domaine public',
  },
  de: {
    title: 'Bildnachweise',
    meta: 'Die Künstlerinnen und Künstler hinter den Bildern in {appName}, auf capycanvas.art und in unseren App-Store-Screenshots, mit der Lizenz jedes Bildes.',
    lead: 'Danke an die Künstlerinnen und Künstler, deren Werke wir in {appName}, auf dieser Website und in unseren App-Store-Screenshots zeigen.',
    groups: {
      licensed: 'Werke unter Creative-Commons-Lizenz',
      publicDomain: 'Gemeinfreie Werke',
      starter: 'Beim ersten Öffnen der App in der Galerie',
      photos: 'Fotos von Aquarien und Terrarien',
    },
    changes: 'Wir haben die Größe dieser Bilder angepasst und sie als Dateien mit Ebenen gespeichert. Auf einem Store-Screenshot liegt der Filter „Rasterung“ über einer Hälfte von Shuttle Launch. Die Bilder unter CC BY-SA geben wir in unserer bearbeiteten Fassung unter CC BY-SA 4.0 weiter.',
    publicDomain: 'Gemeinfrei',
  },
  ru: {
    title: 'Благодарности',
    meta: 'Авторы изображений, которые мы показываем в {appName}, на capycanvas.art и на скриншотах для магазинов приложений, и лицензия каждого из них.',
    lead: 'Спасибо художникам, чьи работы мы показываем в {appName}, на этом сайте и на скриншотах для магазинов приложений.',
    groups: {
      licensed: 'Работы под лицензиями Creative Commons',
      publicDomain: 'Работы в общественном достоянии',
      starter: 'В галерее при первом запуске приложения',
      photos: 'Фото аквариумов и террариумов',
    },
    changes: 'Мы изменили размер этих изображений и сохранили их как файлы со слоями. На одном из скриншотов для магазинов мы применили фильтр «Растровые точки» к половине Shuttle Launch. Наши изменённые версии изображений под CC BY-SA распространяются по лицензии CC BY-SA 4.0.',
    publicDomain: 'Общественное достояние',
  },
  th: {
    title: 'เครดิต',
    meta: 'ศิลปินเจ้าของภาพที่เราใช้ใน {appName} บน capycanvas.art และในภาพหน้าจอบนสโตร์แอป พร้อมสัญญาอนุญาตของแต่ละภาพ',
    lead: 'ขอบคุณศิลปินทุกท่านที่เรานำผลงานมาแสดงใน {appName} บนเว็บไซต์นี้ และในภาพหน้าจอบนสโตร์แอป',
    groups: {
      licensed: 'ผลงานที่ใช้สัญญาอนุญาตครีเอทีฟคอมมอนส์',
      publicDomain: 'ผลงานที่เป็นสาธารณสมบัติ',
      starter: 'ในแกลเลอรีเมื่อเปิดแอปครั้งแรก',
      photos: 'ภาพถ่ายตู้ปลาและเทอร์ราเรียม',
    },
    changes: 'เราปรับขนาดภาพเหล่านี้และบันทึกเป็นไฟล์ที่มีเลเยอร์ ในภาพหน้าจอบนสโตร์ภาพหนึ่ง เราใส่ฟิลเตอร์ฮาล์ฟโทนไว้ครึ่งหนึ่งของ Shuttle Launch ส่วนภาพ CC BY-SA ที่เราแก้ไขแล้วเผยแพร่ภายใต้ CC BY-SA 4.0',
    publicDomain: 'สาธารณสมบัติ',
  },
  vi: {
    title: 'Ghi công',
    meta: 'Các nghệ sĩ đứng sau những hình ảnh chúng tôi dùng trong {appName}, trên capycanvas.art và trong ảnh chụp màn hình trên cửa hàng ứng dụng, kèm giấy phép của từng hình.',
    lead: 'Cảm ơn các nghệ sĩ có tác phẩm xuất hiện trong {appName}, trên trang web này và trong ảnh chụp màn hình trên cửa hàng ứng dụng của chúng tôi.',
    groups: {
      licensed: 'Tác phẩm theo giấy phép Creative Commons',
      publicDomain: 'Tác phẩm thuộc phạm vi công cộng',
      starter: 'Trong thư viện khi bạn mở ứng dụng lần đầu',
      photos: 'Ảnh bể thủy sinh và terrarium',
    },
    changes: 'Chúng tôi đã đổi kích thước các hình này và lưu thành tệp nhiều lớp. Trong một ảnh chụp màn hình trên cửa hàng, một nửa bức Shuttle Launch được áp bộ lọc Tram. Các phiên bản chúng tôi chỉnh sửa từ hình CC BY-SA được chia sẻ theo CC BY-SA 4.0.',
    publicDomain: 'Phạm vi công cộng',
  },
  tr: {
    title: 'Emeği geçenler',
    meta: '{appName} uygulamasında, capycanvas.art’ta ve uygulama mağazası ekran görüntülerimizde yer alan görsellerin sanatçıları ve her birinin lisansı.',
    lead: '{appName} uygulamasında, bu sitede ve uygulama mağazası ekran görüntülerimizde eserlerine yer verdiğimiz sanatçılara teşekkür ederiz.',
    groups: {
      licensed: 'Creative Commons lisanslı eserler',
      publicDomain: 'Kamu malı eserler',
      starter: 'Uygulamayı ilk açtığında galeride bulunanlar',
      photos: 'Akvaryum ve teraryum fotoğrafları',
    },
    changes: 'Bu görsellerin boyutunu değiştirip katmanlı dosyalar olarak kaydettik. Mağaza ekran görüntülerinden birinde Shuttle Launch adlı görselin yarısına “Yarım ton” filtresini uyguladık. CC BY-SA görsellerin değiştirdiğimiz sürümlerini CC BY-SA 4.0 ile paylaşıyoruz.',
    publicDomain: 'Kamu malı',
  },
  it: {
    title: 'Crediti',
    meta: 'Gli artisti delle immagini che mostriamo in {appName}, su capycanvas.art e nei nostri screenshot per gli store delle app, con la licenza di ciascuna.',
    lead: 'Grazie agli artisti di cui mostriamo le opere in {appName}, su questo sito e nei nostri screenshot per gli store delle app.',
    groups: {
      licensed: 'Opere con licenza Creative Commons',
      publicDomain: 'Opere di pubblico dominio',
      starter: 'Nella galleria alla prima apertura dell’app',
      photos: 'Foto di acquari e terrari',
    },
    changes: 'Abbiamo ridimensionato queste immagini e le abbiamo salvate come file a livelli. In uno degli screenshot per gli store, metà di Shuttle Launch ha il filtro «Retino». Condividiamo le nostre versioni modificate delle immagini CC BY-SA con licenza CC BY-SA 4.0.',
    publicDomain: 'Pubblico dominio',
  },
});
