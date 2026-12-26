import { brandTranslations } from './branding.mjs';
// Every locale is rendered to real HTML. Keep the shape identical across translations.
import { additionalContent } from './additional-content.mjs';
export const languages = {
  en: 'English', ja: '日本語', zh: '简体中文', 'zh-Hant': '繁體中文', ko: '한국어',
  es: 'Español', 'pt-BR': 'Português (Brasil)', id: 'Bahasa Indonesia',
  fr: 'Français', de: 'Deutsch', ru: 'Русский', th: 'ไทย',
  vi: 'Tiếng Việt', tr: 'Türkçe', it: 'Italiano',
};
export const content = brandTranslations({
  en: {
    footer: { madeBy: 'Made by Capy Atelier' },
    lang: 'en', locale: 'en_US', name: 'English',
    nav: { privacy: 'Privacy', webDemo: 'Web Demo', download: 'Download', documentation: 'Documentation', home: 'Home', language: 'Language', main: 'Main navigation', skip: 'Skip to content', github: '{appName} on GitHub' },
    home: {
      title: '{appName}',
      description: '{appName} is a free app for sketching, illustration, and photography, with a powerful GPU-accelerated painting engine.',
      workspaces: 'Workspace',
      slides: {
        sketch: 'An ink drawing of a train beneath a large tree in the Sketch workspace, where the drawing fills the screen and a few tools sit at the edges.',
        paint: 'An oil painting of a house by the sea at sunset in the Paint workspace, with brushes, colors and layers beside the canvas.',
        photo: 'A photograph of a small terrarium in the Photo workspace, with the subject saved as a selection layer above the photo.'
      },
      meta: '{appName} is a free app for sketching, illustration, and photography, with a powerful GPU-accelerated painting engine.'
    },
    download: {
      title: 'Download', heading: 'Free on every platform', intro: 'If something could be better, {feedback}.', feedback: "let us know on GitHub",
      platforms: ["iPhone and iPad", 'Android', 'Linux', 'Windows', 'macOS'], otherPlatforms: 'Other platforms', web: 'Web', downloadFor: 'Download {version} · {platform}', openWebApp: 'Open the web app',
      variants: { apk: 'APK', flatpak: 'Flatpak', x64: 'x64', arm64: 'ARM64', appleSilicon: 'Apple silicon' },
      copy: 'Copy', copied: 'Copied',
      pastVersions: 'Past versions', allReleases: 'Releases on GitHub',
      notesLanguage: 'Release notes are in English.',
      meta: "Download {appName}."
    },
    versions: {
      title: 'Past versions', intro: 'If an update gives you trouble, you can go back to an earlier version.',
      empty: 'No versions have been released yet.',
      version: 'Version {version}', released: 'Released {date}', latest: 'Latest', upcoming: 'Upcoming', files: 'Files', github: 'More downloads on GitHub',
      meta: 'Every released version of {appName}, with release notes and download links.'
    },
    beta: {
      title: 'Beta program',
      meta: 'Try the {appName} beta on the web, Android, iPhone, iPad, Mac, or Linux.',
      intro: 'The web beta gets the most updates, often one a day.',
      report: 'Report a problem on GitHub',
      web: {
        open: 'Open the web beta',
        note: 'The beta has its own gallery. To keep working on a drawing, choose {saveCopy} in the {webApp}, then {openFile} in the beta.',
        webApp: 'web app',
        saveCopy: 'File > Save a Copy…',
        openFile: 'File > Open…'
      },
      android: {
        apk: 'Latest APK',
        apkNote: 'The APK updates the Google Play version and keeps your drawings.',
        obtainium: 'Updates with Obtainium',
        obtainiumNote: 'Add this address to Obtainium to get each new beta as an update.',
        play: 'Or {join}, then install {appName}.',
        join: 'join the test',
        playNote: "Google Play sometimes has an older beta."
      },
      ipad: {
        title: 'iPhone, iPad, and Mac',
        testFlight: 'Install TestFlight first.',
        invitation: 'Open invitation'
      },
      linux: {
        note: 'Open the file in your software center. The beta replaces the regular version in your app menu.',
        install: 'Install from the terminal',
        stable: 'Switch back to the regular version'
      }
    },
    documentation: {
      title: 'Documentation',
      meta: '{appName} documentation: workspaces, brushes, color, layers, filters, selections, photo editing, and illustration and photo tutorials.'
    },
    privacy: { title: 'Privacy Policy', effectiveDate: 'Effective date', meta: 'How {appName} handles app data, hosting, diagnostics, and support requests.' },
    notFound: { title: 'Page not found', text: 'The requested page does not exist.', action: 'Home' }
  },
  ja: {
    footer: { madeBy: '制作：Capy Atelier' },
    lang: 'ja', locale: 'ja_JP', name: '日本語',
    nav: { privacy: 'プライバシー', webDemo: 'ウェブデモ', download: 'ダウンロード', documentation: 'ドキュメント', home: 'ホーム', language: '言語', main: 'メインナビゲーション', skip: '本文へ移動', github: 'GitHub の{appName}' },
    home: {
      title: '{appName}',
      description: '{appName}は、強力な GPU 加速ペイントエンジンを備えた、スケッチ、イラスト、写真のための無料アプリです。',
      workspaces: 'ワークスペース',
      slides: {
        sketch: 'Sketchワークスペースで表示した、大きな木の下の電車を描いたペン画。絵が画面いっぱいに広がり、道具は画面の端にまとまっています。',
        paint: 'Paintワークスペースで表示した、夕暮れの海辺の家を描いた油彩。キャンバスの横にブラシ、色、レイヤーが並んでいます。',
        photo: 'Photoワークスペースで表示した、小さなテラリウムの写真。被写体が選択範囲レイヤーとして写真の上に保存されています。'
      },
      meta: '{appName}は、強力な GPU 加速ペイントエンジンを備えた、スケッチ、イラスト、写真のための無料アプリです。'
    },
    download: {
      title: 'ダウンロード', heading: 'どのプラットフォームでも無料', intro: "改善してほしいところがあれば、{feedback}。", feedback: "GitHub でお知らせください",
      platforms: ["iPhone と iPad", 'Android', 'Linux', 'Windows', 'macOS'], otherPlatforms: 'その他のプラットフォーム', web: 'ウェブ', downloadFor: '{version} をダウンロード · {platform}', openWebApp: 'ウェブアプリを開く',
      variants: { apk: 'APK', flatpak: 'Flatpak', x64: 'x64', arm64: 'ARM64', appleSilicon: 'Appleシリコン' },
      copy: 'コピー', copied: 'コピーしました',
      pastVersions: '過去のバージョン', allReleases: 'GitHub のリリース',
      notesLanguage: 'リリースノートは英語です。',
      meta: "{appName}をダウンロードできます。"
    },
    versions: {
      title: '過去のバージョン', intro: 'アップデートで問題が起きたときは、以前のバージョンに戻せます。',
      empty: '公開済みのバージョンはまだありません。',
      version: 'バージョン {version}', released: '{date} 公開', latest: '最新', upcoming: '近日公開', files: 'ファイル', github: 'GitHub のその他のダウンロード',
      meta: 'これまでに公開した{appName}のすべてのバージョンと、リリースノート、ダウンロードリンク。'
    },
    beta: {
      title: 'ベータプログラム',
      meta: 'ウェブ、Android、iPhone、iPad、Mac、Linux で{appName}のベータ版を試せます。',
      intro: 'ウェブのベータ版はいちばん更新が多く、毎日のように新しくなります。',
      report: 'GitHub で問題を報告',
      web: {
        open: 'ウェブのベータ版を開く',
        note: 'ベータ版には専用のギャラリーがあります。絵の続きを描くには、{webApp}で{saveCopy}を選び、ベータ版で{openFile}を選びます。',
        webApp: 'ウェブアプリ',
        saveCopy: 'ファイル > コピーを保存…',
        openFile: 'ファイル > 開く…'
      },
      android: {
        apk: '最新の APK',
        apkNote: 'APK で Google Play 版をそのままアップデートでき、絵も残ります。',
        obtainium: 'Obtainium でアップデート',
        obtainiumNote: '新しいベータ版をアップデートとして受け取るには、このアドレスを Obtainium に追加します。',
        play: 'または{join}してから、{appName}をインストールします。',
        join: 'テストに参加',
        playNote: "Google Play のベータ版は少し古いことがあります。"
      },
      ipad: {
        title: 'iPhone、iPad、Mac',
        testFlight: 'まず TestFlight をインストールします。',
        invitation: '招待を開く'
      },
      linux: {
        note: 'ファイルをソフトウェアセンターで開きます。アプリメニューでは、ベータ版が正式版の代わりに表示されます。',
        install: 'ターミナルからインストール',
        stable: '正式版に戻す'
      }
    },
    documentation: {
      title: 'ドキュメント',
      meta: '{appName}のドキュメント。ワークスペース、ブラシ、色、レイヤー、フィルター、選択範囲、写真編集、イラスト制作と写真のチュートリアル。'
    },
    privacy: { title: 'プライバシーポリシー', effectiveDate: '施行日', meta: '{appName}のアプリデータ、ホスティング、診断情報、お問い合わせの取り扱い。' },
    notFound: { title: 'ページが見つかりません', text: '指定されたページは存在しません。', action: 'ホーム' }
  },
  zh: {
    footer: { madeBy: '由 Capy Atelier 制作' },
    lang: 'zh-Hans', locale: 'zh_CN', name: '简体中文',
    nav: { privacy: '隐私', webDemo: '网页演示', download: '下载', documentation: '文档', home: '首页', language: '语言', main: '主导航', skip: '跳转到正文', github: 'GitHub 上的{appName}' },
    home: {
      title: '{appName}',
      description: '{appName}是一款免费应用，配备强大的 GPU 加速绘画引擎，适用于速写、插画和摄影。',
      workspaces: '工作区',
      slides: {
        sketch: 'Sketch工作区中的一幅钢笔画：大树下的一节电车。画面铺满整个屏幕，少量工具位于屏幕边缘。',
        paint: 'Paint工作区中的一幅油画：日落时分海边的房子，画布旁边是笔刷、颜色和图层。',
        photo: 'Photo工作区中的一张小型生态缸照片，主体已作为选区图层保存在照片上方。'
      },
      meta: '{appName}是一款免费应用，配备强大的 GPU 加速绘画引擎，适用于速写、插画和摄影。'
    },
    download: {
      title: '下载', heading: '所有平台都免费', intro: "如果有改进建议，欢迎{feedback}。", feedback: "在 GitHub 上告诉我们",
      platforms: ["iPhone 和 iPad", 'Android', 'Linux', 'Windows', 'macOS'], otherPlatforms: '其他平台', web: '网页', downloadFor: '下载 {version} · {platform}', openWebApp: '打开网页应用',
      variants: { apk: 'APK', flatpak: 'Flatpak', x64: 'x64', arm64: 'ARM64', appleSilicon: 'Apple 芯片' },
      copy: '复制', copied: '已复制',
      pastVersions: '历史版本', allReleases: 'GitHub 上的发布页面',
      notesLanguage: '发布说明为英文。',
      meta: "下载{appName}。"
    },
    versions: {
      title: '历史版本', intro: '如果更新后遇到问题，可以换回之前的版本。',
      empty: '目前还没有发布任何版本。',
      version: '版本 {version}', released: '发布于 {date}', latest: '最新', upcoming: '即将推出', files: '文件', github: 'GitHub 上的更多下载',
      meta: '{appName}已发布的所有版本，附发布说明和下载链接。'
    },
    beta: {
      title: '测试计划',
      meta: '在网页、Android、iPhone、iPad、Mac 或 Linux 上试用{appName}测试版。',
      intro: '网页测试版更新最频繁，常常每天都有新版本。',
      report: '在 GitHub 上报告问题',
      web: {
        open: '打开网页测试版',
        note: '测试版有自己的图库。要继续画某幅作品，请在{webApp}中选择{saveCopy}，然后在测试版中选择{openFile}。',
        webApp: '网页应用',
        saveCopy: '文件 > 另存副本…',
        openFile: '文件 > 打开…'
      },
      android: {
        apk: '最新 APK',
        apkNote: 'APK 会直接更新 Google Play 版本，你的作品都会保留。',
        obtainium: '通过 Obtainium 更新',
        obtainiumNote: '在 Obtainium 中添加这个网址，即可以更新的方式获取每个新测试版。',
        play: '也可以先{join}，再安装{appName}。',
        join: '加入测试',
        playNote: "Google Play 上的测试版有时会旧一些。"
      },
      ipad: {
        title: 'iPhone、iPad 和 Mac',
        testFlight: '请先安装 TestFlight。',
        invitation: '打开邀请'
      },
      linux: {
        note: '在软件中心打开这个文件。在应用菜单中，测试版会取代正式版。',
        install: '从终端安装',
        stable: '换回正式版'
      }
    },
    documentation: {
      title: '文档',
      meta: '{appName}文档：工作区、画笔、颜色、图层、滤镜、选区、照片编辑，以及插画与照片教程。'
    },
    privacy: { title: '隐私政策', effectiveDate: '生效日期', meta: '{appName}如何处理应用数据、网站托管、诊断信息和支持请求。' },
    notFound: { title: '页面不存在', text: '找不到所请求的页面。', action: '首页' }
  },
  'zh-Hant': {
    footer: { madeBy: '由 Capy Atelier 製作' },
    lang: 'zh-Hant', locale: 'zh_TW', name: '繁體中文',
    nav: { privacy: '隱私權', webDemo: '網頁示範', download: '下載', documentation: '文件', home: '首頁', language: '語言', main: '主導航', skip: '跳至主要內容', github: 'GitHub 上的{appName}' },
    home: {
      title: '{appName}',
      description: '{appName}是一款免費應用程式，配備強大的 GPU 加速繪畫引擎，適用於速寫、插畫和攝影。',
      workspaces: '工作區',
      slides: {
        sketch: 'Sketch工作區中的一幅鋼筆畫：大樹下的一節電車。畫面鋪滿整個螢幕，少量工具位於螢幕邊緣。',
        paint: 'Paint工作區中的一幅油畫：日落時分海邊的房子，畫布旁邊是筆刷、色彩和圖層。',
        photo: 'Photo工作區中的一張小型生態缸照片，主體已作為選取範圍圖層儲存在照片上方。'
      },
      meta: '{appName}是一款免費應用程式，配備強大的 GPU 加速繪畫引擎，適用於速寫、插畫和攝影。'
    },
    download: {
      title: '下載', heading: '所有平台都免費', intro: "如果有改進建議，歡迎{feedback}。", feedback: "在 GitHub 上告訴我們",
      platforms: ["iPhone 和 iPad", 'Android', 'Linux', 'Windows', 'macOS'], otherPlatforms: '其他平台', web: '網頁', downloadFor: '下載 {version} · {platform}', openWebApp: '開啟網頁應用程式',
      variants: { apk: 'APK', flatpak: 'Flatpak', x64: 'x64', arm64: 'ARM64', appleSilicon: 'Apple 晶片' },
      copy: '複製', copied: '已複製',
      pastVersions: '歷史版本', allReleases: 'GitHub 上的釋出頁面',
      notesLanguage: '釋出說明為英文。',
      meta: "下載{appName}。"
    },
    versions: {
      title: '歷史版本', intro: '如果更新後遇到問題，可以換回之前的版本。',
      empty: '目前還沒有釋出任何版本。',
      version: '版本 {version}', released: '釋出於 {date}', latest: '最新', upcoming: '即將推出', files: '檔案', github: 'GitHub 上的更多下載',
      meta: '{appName}已釋出的所有版本，附釋出說明和下載連結。'
    },
    beta: {
      title: '測試計畫',
      meta: '在網頁、Android、iPhone、iPad、Mac 或 Linux 上試用{appName}測試版。',
      intro: '網頁測試版更新最頻繁，常常每天都有新版本。',
      report: '在 GitHub 上回報問題',
      web: {
        open: '開啟網頁測試版',
        note: '測試版有自己的圖庫。若要繼續畫某幅作品，請在{webApp}中選擇{saveCopy}，再到測試版中選擇{openFile}。',
        webApp: '網頁應用程式',
        saveCopy: '檔案 > 另存複本…',
        openFile: '檔案 > 開啟…'
      },
      android: {
        apk: '最新 APK',
        apkNote: 'APK 會直接更新 Google Play 版本，你的作品都會保留。',
        obtainium: '透過 Obtainium 更新',
        obtainiumNote: '在 Obtainium 中新增這個網址，即可以更新的方式取得每個新測試版。',
        play: '也可以先{join}，再安裝{appName}。',
        join: '加入測試',
        playNote: "Google Play 上的測試版有時會舊一點。"
      },
      ipad: {
        title: 'iPhone、iPad 和 Mac',
        testFlight: '請先安裝 TestFlight。',
        invitation: '開啟邀請'
      },
      linux: {
        note: '在軟體中心開啟這個檔案。在應用程式選單中，測試版會取代正式版。',
        install: '從終端機安裝',
        stable: '換回正式版'
      }
    },
    documentation: {
      title: '文件',
      meta: '{appName}文件：工作區、筆刷、色彩、圖層、濾鏡、選取範圍、照片編輯，以及插畫與照片教學。'
    },
    privacy: { title: '隱私權政策', effectiveDate: '生效日期', meta: '{appName}如何處理應用程式資料、網站託管、診斷資訊和支援請求。' },
    notFound: { title: '頁面不存在', text: '找不到所請求的頁面。', action: '首頁' }
  },
  ko: {
    footer: { madeBy: 'Capy Atelier 제작' },
    lang: 'ko', locale: 'ko_KR', name: '한국어',
    nav: { privacy: '개인정보', webDemo: '웹 데모', download: '다운로드', documentation: '문서', home: '홈', language: '언어', main: '주요 탐색', skip: '본문으로 건너뛰기', github: 'GitHub의 {appName}' },
    home: {
      title: '{appName}',
      description: '{appName}는 강력한 GPU 가속 페인팅 엔진을 갖춘, 스케치와 일러스트, 사진을 위한 무료 앱입니다.',
      workspaces: '작업 공간',
      slides: {
        sketch: 'Sketch 작업 공간에 표시한, 큰 나무 아래의 전차를 그린 펜화. 그림이 화면을 가득 채우고 몇 가지 도구만 가장자리에 있습니다.',
        paint: 'Paint 작업 공간에 표시한, 해 질 녘 바닷가의 집을 그린 유화. 캔버스 옆에 브러시, 색상, 레이어가 있습니다.',
        photo: 'Photo 작업 공간에 표시한 작은 테라리움 사진. 피사체가 사진 위에 선택 영역 레이어로 저장되어 있습니다.'
      },
      meta: '{appName}는 강력한 GPU 가속 페인팅 엔진을 갖춘, 스케치와 일러스트, 사진을 위한 무료 앱입니다.'
    },
    download: {
      title: '다운로드', heading: '모든 플랫폼에서 무료', intro: "개선할 점이 있으면 {feedback}.", feedback: "GitHub에서 알려 주세요",
      platforms: ["iPhone 및 iPad", 'Android', 'Linux', 'Windows', 'macOS'], otherPlatforms: '다른 플랫폼', web: '웹', downloadFor: '{version} 다운로드 · {platform}', openWebApp: '웹 앱 열기',
      variants: { apk: 'APK', flatpak: 'Flatpak', x64: 'x64', arm64: 'ARM64', appleSilicon: 'Apple 실리콘' },
      copy: '복사', copied: '복사됨',
      pastVersions: '이전 버전', allReleases: 'GitHub 릴리스',
      notesLanguage: '릴리스 노트는 영어로 제공됩니다.',
      meta: "{appName} 다운로드."
    },
    versions: {
      title: '이전 버전', intro: '업데이트 후 문제가 생기면 이전 버전으로 되돌릴 수 있습니다.',
      empty: '아직 출시된 버전이 없습니다.',
      version: '버전 {version}', released: '{date} 출시', latest: '최신', upcoming: '출시 예정', files: '파일', github: 'GitHub의 추가 다운로드',
      meta: '지금까지 출시된 {appName}의 모든 버전과 릴리스 노트, 다운로드 링크.'
    },
    beta: {
      title: '베타 프로그램',
      meta: '웹, Android, iPhone, iPad, Mac, Linux에서 {appName} 베타를 사용해 보세요.',
      intro: '웹 베타는 업데이트가 가장 잦으며, 하루 한 번 나올 때가 많습니다.',
      report: 'GitHub에서 문제 신고하기',
      web: {
        open: '웹 베타 열기',
        note: '베타에는 별도의 갤러리가 있습니다. 그리던 그림을 이어서 그리려면 {webApp}에서 {saveCopy}, 베타에서 {openFile} 메뉴를 차례로 선택하세요.',
        webApp: '웹 앱',
        saveCopy: '파일 > 사본 저장…',
        openFile: '파일 > 열기…'
      },
      android: {
        apk: '최신 APK',
        apkNote: 'APK로 Google Play 버전을 업데이트해도 그림은 그대로 남습니다.',
        obtainium: 'Obtainium으로 업데이트',
        obtainiumNote: '새 베타를 업데이트로 받으려면 이 주소를 Obtainium에 추가하세요.',
        play: '또는 {join}한 다음 {appName}를 설치하세요.',
        join: '테스트에 참여',
        playNote: "Google Play의 베타는 최신이 아닐 때가 있습니다."
      },
      ipad: {
        title: 'iPhone, iPad 및 Mac',
        testFlight: '먼저 TestFlight를 설치하세요.',
        invitation: '초대 열기'
      },
      linux: {
        note: '소프트웨어 센터에서 파일을 여세요. 앱 메뉴에서는 베타가 정식 버전을 대신합니다.',
        install: '터미널에서 설치',
        stable: '정식 버전으로 돌아가기'
      }
    },
    documentation: {
      title: '문서',
      meta: '{appName} 문서: 작업 영역, 브러시, 색상, 레이어, 필터, 선택 영역, 사진 편집, 일러스트와 사진 튜토리얼.'
    },
    privacy: { title: '개인정보 처리방침', effectiveDate: '시행일', meta: '{appName}의 앱 데이터, 호스팅, 진단 정보 및 문의 처리 방침.' },
    notFound: { title: '페이지를 찾을 수 없습니다', text: '요청한 페이지가 존재하지 않습니다.', action: '홈' }
  },
  ...additionalContent
});
