import { brandTranslations } from './branding.mjs';

export const licenses = {
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC0 1.0': 'https://creativecommons.org/publicdomain/zero/1.0/',
  publicDomain: 'https://creativecommons.org/publicdomain/mark/1.0/',
};

const fedora = 'Fedora Design Team';
const owner = 'Zack Drach';

/** @type {{ id: 'licensed' | 'publicDomain' | 'starter' | 'stock' | 'photos', items: { title: string, image: string, artist: string, date?: string, license?: keyof typeof licenses, source?: string }[] }[]} */
export const creditGroups = [
  { id: 'licensed', items: [
    { title: 'Green Valley (Fedora 37 wallpaper)', image: 'green-valley', artist: fedora, date: '2022', license: 'CC BY-SA 4.0', source: 'https://src.fedoraproject.org/rpms/f37-backgrounds' },
    { title: 'River and Bridge (Fedora 42 wallpaper)', image: 'river-and-bridge', artist: `Madeline Peck, ${fedora}`, date: '2025', license: 'CC BY-SA 4.0', source: 'https://gitlab.com/fedora/design/team/release-artwork/default-wallpaper/-/issues/21' },
    { title: 'Forest Pond (Fedora 34 wallpaper)', image: 'forest-pond', artist: fedora, date: '2021', license: 'CC BY-SA 4.0', source: 'https://src.fedoraproject.org/rpms/f34-backgrounds' },
    { title: 'Shuttle Launch (Fedora 43 wallpaper)', image: 'shuttle-launch', artist: `Madeline Peck, ${fedora}`, date: '2025', license: 'CC BY-SA 4.0', source: 'https://gitlab.com/fedora/design/team/release-artwork/default-wallpaper/-/issues/22' },
    { title: 'Misty Island (Fedora 26 wallpaper)', image: 'misty-island', artist: `Kyle R. Conway, Máirín Duffy, ${fedora}`, date: '2017', license: 'CC BY-SA 4.0', source: 'https://fedoraproject.org/wiki/Wallpapers' },
    { title: 'waves (Fedora 24 supplemental wallpaper)', image: 'waves', artist: 'ali4129', date: '2016', license: 'CC BY-SA 4.0', source: 'https://src.fedoraproject.org/rpms/f24-backgrounds' },
    { title: 'I see stars (Fedora 30 supplemental wallpaper)', image: 'i-see-stars', artist: 'haven1', date: '2019', license: 'CC0 1.0', source: 'https://src.fedoraproject.org/rpms/f30-backgrounds' },
    { title: 'Scarlet Tree (KDE Plasma wallpaper)', image: 'scarlet-tree', artist: 'axo1otl', license: 'CC BY-SA 4.0', source: 'https://invent.kde.org/plasma/plasma-workspace-wallpapers/-/tree/master/ScarletTree' },
    { title: 'Spooky Cute House', image: 'spooky-cute-house', artist: 'David Revoy, www.davidrevoy.com', date: '2021', license: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:2021-05-19_Spooky-Cute-House_by-David-Revoy.jpg' },
    { title: 'Pepper&Carrot cottage', image: 'cottage', artist: 'David Revoy, www.davidrevoy.com', date: '2014', license: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:Pepper%26Carrot_cottage.jpg' },
    { title: 'Capybara in Petrópolis, Brazil', image: 'capybara', artist: 'Wilfredo Rodríguez', date: '2023', license: 'CC0 1.0', source: 'https://commons.wikimedia.org/wiki/File:Hydrochoerus_hydrochaeris_in_Petr%C3%B3polis,_Rio_de_Janeiro,_Brazil_09.jpg' },
  ] },
  { id: 'publicDomain', items: [
    { title: 'Shower Below the Summit, from Thirty-Six Views of Mount Fuji', image: 'shower-below-the-summit', artist: 'Katsushika Hokusai', date: 'c. 1830–33', license: 'CC0 1.0', source: 'https://www.artic.edu/artworks/87008' },
    { title: 'Plovers Flying Across a River above Snow-Laden Reeds', image: 'plovers', artist: 'Kamisaka Sekka', date: '1909–10', license: 'CC0 1.0', source: 'https://www.artic.edu/artworks/127733' },
    { title: 'Young Hare', image: 'young-hare', artist: 'Albrecht Dürer', date: '1502', license: 'publicDomain', source: 'https://commons.wikimedia.org/wiki/File:Albrecht_D%C3%BCrer_-_Hare,_1502_-_Google_Art_Project.jpg' },
    { title: 'Still Life with Lemons, Oranges and a Rose', image: 'lemons-oranges-rose', artist: 'Francisco de Zurbarán', date: '1633', license: 'publicDomain', source: 'https://commons.wikimedia.org/wiki/File:Francisco_de_Zurbar%C3%A1n_-_Still_Life_with_Lemons,_Oranges_and_a_Rose.jpg' },
    { title: 'Wild Strawberries in a Wan Li Bowl', image: 'wild-strawberries', artist: 'Adriaen Coorte', date: '1704', license: 'publicDomain', source: 'https://commons.wikimedia.org/wiki/File:Wild_Strawberries_in_a_Wan_Li_Bowl_LACMA_M.2009.106.5.jpg' },
    { title: 'Still Life of Asparagus', image: 'asparagus', artist: 'Adriaen Coorte', date: '1703', license: 'publicDomain', source: 'https://commons.wikimedia.org/wiki/File:Adriaen_Coorte_-_Still_Life_of_Asparagus_-_Fitzwilliam.jpg' },
    { title: 'Turgot map of Paris', image: 'turgot-map-of-paris', artist: 'Louis Bretez, Claude Lucas', date: '1739', license: 'publicDomain', source: 'https://commons.wikimedia.org/wiki/File:Turgot_map_of_Paris_-_Norman_B._Leventhal_Map_Center.jpg' },
    { title: 'Discomedusae, from Kunstformen der Natur', image: 'discomedusae', artist: 'Ernst Haeckel', date: '1904', license: 'publicDomain', source: 'https://commons.wikimedia.org/wiki/File:Haeckel_Discomedusae_8.jpg' },
    { title: 'The Ten Largest, No. 3, Youth', image: 'youth', artist: 'Hilma af Klint', date: '1907', license: 'publicDomain', source: 'https://commons.wikimedia.org/wiki/File:Hilma_af_Klint_-_The_Ten_Largest_No._3_-_Youth_-_1907.jpg' },
    { title: 'Non-Objective Composition (Suprematism)', image: 'suprematism', artist: 'Olga Rozanova', date: '1916–17', license: 'publicDomain', source: 'https://commons.wikimedia.org/wiki/File:Non-Objective_Composition_(Suprematism)_(Rozanova,_1916-1917)_-_anagoria.jpg' },
  ] },
  { id: 'starter', items: [
    { title: 'The Suspension Bridge on the Border of Hida and Etchū Provinces', image: 'suspension-bridge', artist: 'Katsushika Hokusai', date: 'c. 1830', license: 'CC0 1.0', source: 'https://www.metmuseum.org/art/collection/search/53192' },
    { title: 'Painterly Architectonic', image: 'architectonic', artist: 'Lyubov Popova', date: '1917', license: 'publicDomain', source: 'https://commons.wikimedia.org/wiki/File:NY_Moma_popova_architectonic.JPG' },
    { title: 'Quince, Cabbage, Melon, and Cucumber', image: 'still-life', artist: 'Juan Sánchez Cotán', date: 'c. 1602', license: 'publicDomain', source: 'https://commons.wikimedia.org/wiki/File:S%C3%A1nchez_Cot%C3%A1n_(Bodeg%C3%B3n_con_membrillo,_repollo,_mel%C3%B3n_y_pepino).jpg' },
  ] },
  { id: 'stock', items: [
    { title: 'Portrait Head of a Youth', image: 'portrait-head-of-a-youth', artist: 'Roman, The Art Institute of Chicago', date: '14–68', license: 'CC0 1.0', source: 'https://www.artic.edu/artworks/262' },
    { title: 'Macro Flower', image: 'macro-flower', artist: 'Kelly Ishmael', license: 'CC0 1.0', source: 'https://stocksnap.io/photo/macro-flower-LBA8TQASNP' },
    { title: 'Food Bowl', image: 'food-bowl', artist: 'Peter Hershey', license: 'CC0 1.0', source: 'https://stocksnap.io/photo/food-bowl-MAV40P63HW' },
    { title: 'Old Door', image: 'old-door', artist: 'Nathalie E. Julien', license: 'CC0 1.0', source: 'https://stocksnap.io/photo/old-door-GQVQESD35N' },
    { title: 'Vintage Car', image: 'vintage-car', artist: 'Kace Rodriguez', license: 'CC0 1.0', source: 'https://stocksnap.io/photo/vintage-car-7S5XVTZ2OU' },
    ...[
      ['Neon Photostudio', 'Sergej Majboroda', '2022'], ['Cobblestone Street Night', 'Greg Zaal', '2024'], ['Venice Sunset', 'Greg Zaal', '2018'],
      ['Shanghai Bund', 'Greg Zaal', '2018'], ['The Sky Is On Fire', 'Greg Zaal', '2017'], ['Table Mountain 1', 'Greg Zaal', '2017'], ['Cape Hill', 'Greg Zaal', '2018'],
    ].map(([title, artist, date]) => ({ title, image: title.toLowerCase().replaceAll(' ', '-'), artist: `${artist}, Poly Haven`, date, license: /** @type {const} */ ('CC0 1.0'), source: `https://polyhaven.com/a/${title.toLowerCase().replaceAll(' ', '_')}` })),
  ] },
  { id: 'photos', items: [
    'Driftwood Riparium', 'Driftwood Riparium Wide', 'Moss Tower', 'Moss Tower Corner', 'Moss Tower Close-Up', 'Stone and Fern', 'Tall Planted Tank', 'Leaves Up Close',
  ].map(title => ({ title, image: title.toLowerCase().replace(/ /g, '-'), artist: owner, license: 'CC BY 4.0' })) },
];

export const credits = brandTranslations({
  en: {
    title: 'Credits',
    meta: 'The artists behind the pictures we show in {appName}, on capycanvas.art and in our app store screenshots, and the license for each one.',
    lead: 'Thank you to the artists whose work we show in {appName}, on this website and in our app store screenshots.',
    modified: 'Any modified images are CC BY-SA 4.0.',
    publicDomain: 'Public domain',
  },
  ja: {
    title: 'クレジット',
    meta: '{appName}のアプリ、capycanvas.art、ストアのスクリーンショットで使っている作品の作者と、各作品のライセンスです。',
    lead: '{appName}のアプリ、このウェブサイト、ストアのスクリーンショットで作品を使わせていただいているアーティストの皆さんに感謝します。',
    modified: '手を加えた画像は、すべて CC BY-SA 4.0 で公開しています。',
    publicDomain: 'パブリックドメイン',
  },
  zh: {
    title: '致谢',
    meta: '{appName}应用、capycanvas.art 网站和应用商店截图中所用图片的作者，以及每张图片的许可协议。',
    lead: '感谢这些艺术家，我们在{appName}、本网站和应用商店截图中展示了他们的作品。',
    modified: '我们修改过的图片均以 CC BY-SA 4.0 共享。',
    publicDomain: '公有领域',
  },
  'zh-Hant': {
    title: '致謝',
    meta: '{appName}應用程式、capycanvas.art 網站和應用程式商店截圖中所用圖片的作者，以及每張圖片的授權條款。',
    lead: '感謝這些藝術家，我們在{appName}、本網站和應用程式商店截圖中展示了他們的作品。',
    modified: '我們修改過的圖片均以 CC BY-SA 4.0 分享。',
    publicDomain: '公有領域',
  },
  ko: {
    title: '크레딧',
    meta: '{appName} 앱과 capycanvas.art, 앱 스토어 스크린샷에 쓰인 이미지의 작가와 작품별 라이선스입니다.',
    lead: '{appName} 앱과 이 웹사이트, 앱 스토어 스크린샷에 작품이 실린 작가분들께 감사드립니다.',
    modified: '수정한 이미지는 모두 CC BY-SA 4.0으로 공유합니다.',
    publicDomain: '퍼블릭 도메인',
  },
  es: {
    title: 'Créditos',
    meta: 'Los artistas de las imágenes que mostramos en {appName}, en capycanvas.art y en nuestras capturas para las tiendas de apps, con la licencia de cada una.',
    lead: 'Gracias a los artistas cuyas obras aparecen en {appName}, en esta web y en nuestras capturas para las tiendas de apps.',
    modified: 'Todas las imágenes modificadas se comparten bajo CC BY-SA 4.0.',
    publicDomain: 'Dominio público',
  },
  'pt-BR': {
    title: 'Créditos',
    meta: 'Os artistas das imagens que mostramos no {appName}, em capycanvas.art e nas nossas capturas de tela das lojas de apps, com a licença de cada uma.',
    lead: 'Obrigado aos artistas cujas obras aparecem no {appName}, neste site e nas nossas capturas de tela das lojas de apps.',
    modified: 'Todas as imagens modificadas são compartilhadas sob CC BY-SA 4.0.',
    publicDomain: 'Domínio público',
  },
  id: {
    title: 'Kredit',
    meta: 'Para seniman di balik gambar yang kami tampilkan di {appName}, di capycanvas.art, dan di tangkapan layar toko aplikasi kami, beserta lisensi tiap gambar.',
    lead: 'Terima kasih kepada para seniman yang karyanya kami tampilkan di {appName}, di situs ini, dan di tangkapan layar toko aplikasi kami.',
    modified: 'Semua gambar yang kami ubah dibagikan dengan lisensi CC BY-SA 4.0.',
    publicDomain: 'Domain publik',
  },
  fr: {
    title: 'Crédits',
    meta: 'Les artistes des images que nous montrons dans {appName}, sur capycanvas.art et dans nos captures d’écran pour les boutiques d’applications, avec la licence de chacune.',
    lead: 'Merci aux artistes dont nous montrons les œuvres dans {appName}, sur ce site et dans nos captures d’écran pour les boutiques d’applications.',
    modified: 'Toutes les images modifiées sont sous CC BY-SA 4.0.',
    publicDomain: 'Domaine public',
  },
  de: {
    title: 'Bildnachweise',
    meta: 'Die Künstlerinnen und Künstler hinter den Bildern in {appName}, auf capycanvas.art und in unseren App-Store-Screenshots, mit der Lizenz jedes Bildes.',
    lead: 'Danke an die Künstlerinnen und Künstler, deren Werke wir in {appName}, auf dieser Website und in unseren App-Store-Screenshots zeigen.',
    modified: 'Alle bearbeiteten Bilder stehen unter CC BY-SA 4.0.',
    publicDomain: 'Gemeinfrei',
  },
  ru: {
    title: 'Благодарности',
    meta: 'Авторы изображений, которые мы показываем в {appName}, на capycanvas.art и на скриншотах для магазинов приложений, и лицензия каждого из них.',
    lead: 'Спасибо художникам, чьи работы мы показываем в {appName}, на этом сайте и на скриншотах для магазинов приложений.',
    modified: 'Все изменённые изображения распространяются по лицензии CC BY-SA 4.0.',
    publicDomain: 'Общественное достояние',
  },
  th: {
    title: 'เครดิต',
    meta: 'ศิลปินเจ้าของภาพที่เราใช้ใน {appName} บน capycanvas.art และในภาพหน้าจอบนสโตร์แอป พร้อมสัญญาอนุญาตของแต่ละภาพ',
    lead: 'ขอบคุณศิลปินทุกท่านที่เรานำผลงานมาแสดงใน {appName} บนเว็บไซต์นี้ และในภาพหน้าจอบนสโตร์แอป',
    modified: 'ภาพที่เราแก้ไขทั้งหมดเผยแพร่ภายใต้ CC BY-SA 4.0',
    publicDomain: 'สาธารณสมบัติ',
  },
  vi: {
    title: 'Ghi công',
    meta: 'Các nghệ sĩ đứng sau những hình ảnh chúng tôi dùng trong {appName}, trên capycanvas.art và trong ảnh chụp màn hình trên cửa hàng ứng dụng, kèm giấy phép của từng hình.',
    lead: 'Cảm ơn các nghệ sĩ có tác phẩm xuất hiện trong {appName}, trên trang web này và trong ảnh chụp màn hình trên cửa hàng ứng dụng của chúng tôi.',
    modified: 'Mọi hình đã chỉnh sửa đều được chia sẻ theo CC BY-SA 4.0.',
    publicDomain: 'Phạm vi công cộng',
  },
  tr: {
    title: 'Emeği geçenler',
    meta: '{appName} uygulamasında, capycanvas.art’ta ve uygulama mağazası ekran görüntülerimizde yer alan görsellerin sanatçıları ve her birinin lisansı.',
    lead: '{appName} uygulamasında, bu sitede ve uygulama mağazası ekran görüntülerimizde eserlerine yer verdiğimiz sanatçılara teşekkür ederiz.',
    modified: 'Değiştirilen tüm görseller CC BY-SA 4.0 ile paylaşılır.',
    publicDomain: 'Kamu malı',
  },
  it: {
    title: 'Crediti',
    meta: 'Gli artisti delle immagini che mostriamo in {appName}, su capycanvas.art e nei nostri screenshot per gli store delle app, con la licenza di ciascuna.',
    lead: 'Grazie agli artisti di cui mostriamo le opere in {appName}, su questo sito e nei nostri screenshot per gli store delle app.',
    modified: 'Tutte le immagini modificate sono condivise con licenza CC BY-SA 4.0.',
    publicDomain: 'Pubblico dominio',
  },
});
