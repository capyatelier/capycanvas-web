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
      title: 'Download', intro: "{appName} is free on every platform. If something doesn't work or could be better, {feedback}.", feedback: "let us know on GitHub",
      platforms: ["iPhone and iPad", 'Android', 'Linux', 'Windows', 'macOS'], otherPlatforms: 'Other platforms', downloadFor: 'Download {version} · {platform}', openWebApp: 'Open the web app',
      variants: { apk: 'APK', flatpak: 'Flatpak', x64: 'x64', arm64: 'ARM64', appleSilicon: 'Apple silicon' },
      copy: 'Copy', copied: 'Copied',
      pastVersions: 'Past versions', allReleases: 'Releases on GitHub',
      notesLanguage: 'Release notes are in English.',
      meta: "Download {appName}.",
      otherDownloads: "Other downloads"
    },
    versions: {
      title: 'Past versions', intro: 'If an update gives you trouble, you can go back to an earlier version.',
      empty: 'No versions have been released yet.',
      version: 'Version {version}', released: 'Released {date}', latest: 'Latest', upcoming: 'Upcoming', files: 'Files', github: 'More downloads on GitHub',
      meta: 'Every released version of {appName}, with release notes and download links.'
    },
    beta: {
      title: "Beta program",
      intro: "Get early access to the next release of {appName} before it launches.",
      feedback: "Tell us about problems and ideas {github}, and help make {appName} better.",
      github: "on GitHub",
      meta: "How to install beta versions of {appName} on iPhone, iPad and Android.",
      ipad: {
        steps: ["Install Apple's TestFlight app from the App Store.", "On your iPhone or iPad, open the {invitation}.", 'Tap Accept, then Install.'],
        links: { invitation: '{appName} beta invitation' }
      },
      android: {
        note: 'Sign in with the Google account you use on your phone or tablet.',
        steps: ['Open the {test} and select Become a tester.', 'Install {appName} from Google Play.'],
        links: { test: 'beta page on Google Play' }
      },
      web: {
        title: 'Web',
        note: "The web beta starts empty. Drawings and settings from the web app don't appear in the beta.",
        steps: ['Open {beta} on a computer or tablet.'],
        links: { beta: 'beta.capycanvas.art' }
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
    nav: { privacy: 'プライバシー', webDemo: 'ウェブデモ', download: 'ダウンロード', documentation: 'ドキュメント', home: 'ホーム', language: '言語', main: 'メインナビゲーション', skip: '本文へ移動', github: 'GitHub の {appName}' },
    home: {
      title: '{appName}',
      description: '{appName} は、強力な GPU 加速ペイントエンジンを備えた、スケッチ、イラスト、写真のための無料アプリです。',
      workspaces: 'ワークスペース',
      slides: {
        sketch: 'Sketchワークスペースで表示した、大きな木の下の電車を描いたペン画。絵が画面いっぱいに広がり、道具は画面の端にまとまっています。',
        paint: 'Paintワークスペースで表示した、夕暮れの海辺の家を描いた油彩。キャンバスの横にブラシ、色、レイヤーが並んでいます。',
        photo: 'Photoワークスペースで表示した、小さなテラリウムの写真。被写体が選択範囲レイヤーとして写真の上に保存されています。'
      },
      meta: '{appName} は、強力な GPU 加速ペイントエンジンを備えた、スケッチ、イラスト、写真のための無料アプリです。'
    },
    download: {
      title: 'ダウンロード', intro: "{appName} はすべてのプラットフォームで無料です。うまく動かないところや改善してほしいところがあれば、{feedback}。", feedback: "GitHub でお知らせください",
      platforms: ["iPhone と iPad", 'Android', 'Linux', 'Windows', 'macOS'], otherPlatforms: 'その他のプラットフォーム', downloadFor: '{version} をダウンロード · {platform}', openWebApp: 'ウェブアプリを開く',
      variants: { apk: 'APK', flatpak: 'Flatpak', x64: 'x64', arm64: 'ARM64', appleSilicon: 'Appleシリコン' },
      copy: 'コピー', copied: 'コピーしました',
      pastVersions: '過去のバージョン', allReleases: 'GitHub のリリース',
      notesLanguage: 'リリースノートは英語です。',
      meta: "{appName} をダウンロードできます。",
      otherDownloads: "その他のダウンロード"
    },
    versions: {
      title: '過去のバージョン', intro: 'アップデートで問題が起きたときは、以前のバージョンに戻せます。',
      empty: '公開済みのバージョンはまだありません。',
      version: 'バージョン {version}', released: '{date} 公開', latest: '最新', upcoming: '近日公開', files: 'ファイル', github: 'GitHub のその他のダウンロード',
      meta: 'これまでに公開した {appName} のすべてのバージョンと、リリースノート、ダウンロードリンク。'
    },
    beta: {
      title: "ベータプログラム",
      intro: "公開前に {appName} の次のバージョンを試せます。",
      feedback: "問題やアイデアを{github}で知らせて、{appName} の改善にご協力ください。",
      github: "GitHub",
      meta: "iPhone、iPad、Android に {appName} のベータ版をインストールする方法。",
      ipad: {
        steps: ['App Store から Apple の TestFlight アプリをインストールします。', "iPhone または iPad で{invitation}を開きます。", '招待を承諾して、{appName} をインストールします。'],
        links: { invitation: '{appName} ベータ版への招待リンク' }
      },
      android: {
        note: 'スマートフォンやタブレットで使っている Google アカウントでログインしてください。',
        steps: ['{test}を開き、テストに参加します。', 'Google Play から {appName} をインストールします。'],
        links: { test: 'Google Play のベータ版ページ' }
      },
      web: {
        title: 'ウェブ',
        note: 'ウェブ版のベータは何もない状態から始まります。ウェブアプリの絵や設定はベータには表示されません。',
        steps: ['パソコンまたはタブレットで{beta}を開きます。'],
        links: { beta: 'beta.capycanvas.art' }
      }
    },
    documentation: {
      title: 'ドキュメント',
      meta: '{appName} のドキュメント。ワークスペース、ブラシ、色、レイヤー、フィルター、選択範囲、写真編集、イラスト制作と写真のチュートリアル。'
    },
    privacy: { title: 'プライバシーポリシー', effectiveDate: '施行日', meta: '{appName} のアプリデータ、ホスティング、診断情報、お問い合わせの取り扱い。' },
    notFound: { title: 'ページが見つかりません', text: '指定されたページは存在しません。', action: 'ホーム' }
  },
  zh: {
    footer: { madeBy: '由 Capy Atelier 制作' },
    lang: 'zh-Hans', locale: 'zh_CN', name: '简体中文',
    nav: { privacy: '隐私', webDemo: '网页演示', download: '下载', documentation: '文档', home: '首页', language: '语言', main: '主导航', skip: '跳转到正文', github: 'GitHub 上的 {appName}' },
    home: {
      title: '{appName}',
      description: '{appName} 是一款免费应用，配备强大的 GPU 加速绘画引擎，适用于速写、插画和摄影。',
      workspaces: '工作区',
      slides: {
        sketch: 'Sketch工作区中的一幅钢笔画：大树下的一节电车。画面铺满整个屏幕，少量工具位于屏幕边缘。',
        paint: 'Paint工作区中的一幅油画：日落时分海边的房子，画布旁边是笔刷、颜色和图层。',
        photo: 'Photo工作区中的一张小型生态缸照片，主体已作为选区图层保存在照片上方。'
      },
      meta: '{appName} 是一款免费应用，配备强大的 GPU 加速绘画引擎，适用于速写、插画和摄影。'
    },
    download: {
      title: '下载', intro: "{appName} 在所有平台上都免费。如果遇到问题或有改进建议，欢迎{feedback}。", feedback: "在 GitHub 上告诉我们",
      platforms: ["iPhone 和 iPad", 'Android', 'Linux', 'Windows', 'macOS'], otherPlatforms: '其他平台', downloadFor: '下载 {version} · {platform}', openWebApp: '打开网页应用',
      variants: { apk: 'APK', flatpak: 'Flatpak', x64: 'x64', arm64: 'ARM64', appleSilicon: 'Apple 芯片' },
      copy: '复制', copied: '已复制',
      pastVersions: '历史版本', allReleases: 'GitHub 上的发布页面',
      notesLanguage: '发布说明为英文。',
      meta: "下载 {appName}。",
      otherDownloads: "其他下载"
    },
    versions: {
      title: '历史版本', intro: '如果更新后遇到问题，可以换回之前的版本。',
      empty: '目前还没有发布任何版本。',
      version: '版本 {version}', released: '发布于 {date}', latest: '最新', upcoming: '即将推出', files: '文件', github: 'GitHub 上的更多下载',
      meta: '{appName} 已发布的所有版本，附发布说明和下载链接。'
    },
    beta: {
      title: "测试计划",
      intro: "抢先体验 {appName} 即将发布的新版本。",
      feedback: "{github}告诉我们遇到的问题和想法，帮助改进 {appName}。",
      github: "在 GitHub 上",
      meta: "如何在 iPhone、iPad 和 Android 上安装 {appName} 的测试版本。",
      ipad: {
        steps: ['从 App Store 安装 Apple 的 TestFlight 应用。', "在 iPhone 或 iPad 上打开{invitation}。", '接受邀请，然后安装 {appName}。'],
        links: { invitation: '{appName} 测试版邀请链接' }
      },
      android: {
        note: '请登录你在手机或平板上使用的 Google 账号。',
        steps: ['打开{test}，加入测试。', '从 Google Play 安装 {appName}。'],
        links: { test: 'Google Play 测试版页面' }
      },
      web: {
        title: '网页',
        note: '网页测试版初次打开时是空的。网页应用中的作品和设置不会出现在测试版中。',
        steps: ['在电脑或平板上打开{beta}。'],
        links: { beta: 'beta.capycanvas.art' }
      }
    },
    documentation: {
      title: '文档',
      meta: '{appName}文档：工作区、画笔、颜色、图层、滤镜、选区、照片编辑，以及插画与照片教程。'
    },
    privacy: { title: '隐私政策', effectiveDate: '生效日期', meta: '{appName} 如何处理应用数据、网站托管、诊断信息和支持请求。' },
    notFound: { title: '页面不存在', text: '找不到所请求的页面。', action: '首页' }
  },
  'zh-Hant': {
    footer: { madeBy: '由 Capy Atelier 製作' },
    lang: 'zh-Hant', locale: 'zh_TW', name: '繁體中文',
    nav: { privacy: '隱私權', webDemo: '網頁示範', download: '下載', documentation: '文件', home: '首頁', language: '語言', main: '主導航', skip: '跳至主要內容', github: 'GitHub 上的 {appName}' },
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
      title: '下載', intro: "{appName} 在所有平台上都免費。如果遇到問題或有改進建議，歡迎{feedback}。", feedback: "在 GitHub 上告訴我們",
      platforms: ["iPhone 和 iPad", 'Android', 'Linux', 'Windows', 'macOS'], otherPlatforms: '其他平台', downloadFor: '下載 {version} · {platform}', openWebApp: '開啟網頁應用程式',
      variants: { apk: 'APK', flatpak: 'Flatpak', x64: 'x64', arm64: 'ARM64', appleSilicon: 'Apple 晶片' },
      copy: '複製', copied: '已複製',
      pastVersions: '歷史版本', allReleases: 'GitHub 上的釋出頁面',
      notesLanguage: '釋出說明為英文。',
      meta: "下載 {appName}。",
      otherDownloads: "其他下載"
    },
    versions: {
      title: '歷史版本', intro: '如果更新後遇到問題，可以換回之前的版本。',
      empty: '目前還沒有釋出任何版本。',
      version: '版本 {version}', released: '釋出於 {date}', latest: '最新', upcoming: '即將推出', files: '檔案', github: 'GitHub 上的更多下載',
      meta: '{appName} 已釋出的所有版本，附釋出說明和下載連結。'
    },
    beta: {
      title: "測試計畫",
      intro: "搶先體驗 {appName} 即將發布的新版本。",
      feedback: "{github}告訴我們遇到的問題和想法，幫助改進 {appName}。",
      github: "在 GitHub 上",
      meta: "如何在 iPhone、iPad 和 Android 上安裝 {appName} 的測試版本。",
      ipad: {
        steps: ['從 App Store 安裝 Apple 的 TestFlight 應用程式。', "在 iPhone 或 iPad 上開啟{invitation}。", '接受邀請，然後安裝 {appName}。'],
        links: { invitation: '{appName} 測試版邀請連結' }
      },
      android: {
        note: '請登入你在手機或平板上使用的 Google 帳號。',
        steps: ['開啟{test}，加入測試。', '從 Google Play 安裝 {appName}。'],
        links: { test: 'Google Play 測試版頁面' }
      },
      web: {
        title: '網頁',
        note: '網頁測試版初次開啟時是空的。網頁應用程式中的作品和設定不會出現在測試版中。',
        steps: ['在電腦或平板上開啟{beta}。'],
        links: { beta: 'beta.capycanvas.art' }
      }
    },
    documentation: {
      title: '文件',
      meta: '{appName}文件：工作區、筆刷、色彩、圖層、濾鏡、選取範圍、照片編輯，以及插畫與照片教學。'
    },
    privacy: { title: '隱私權政策', effectiveDate: '生效日期', meta: '{appName} 如何處理應用程式資料、網站託管、診斷資訊和支援請求。' },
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
      title: '다운로드', intro: "{appName}는 모든 플랫폼에서 무료입니다. 제대로 작동하지 않거나 개선할 점이 있으면 {feedback}.", feedback: "GitHub에서 알려 주세요",
      platforms: ["iPhone 및 iPad", 'Android', 'Linux', 'Windows', 'macOS'], otherPlatforms: '다른 플랫폼', downloadFor: '{version} 다운로드 · {platform}', openWebApp: '웹 앱 열기',
      variants: { apk: 'APK', flatpak: 'Flatpak', x64: 'x64', arm64: 'ARM64', appleSilicon: 'Apple 실리콘' },
      copy: '복사', copied: '복사됨',
      pastVersions: '이전 버전', allReleases: 'GitHub 릴리스',
      notesLanguage: '릴리스 노트는 영어로 제공됩니다.',
      meta: "{appName} 다운로드.",
      otherDownloads: "기타 다운로드"
    },
    versions: {
      title: '이전 버전', intro: '업데이트 후 문제가 생기면 이전 버전으로 되돌릴 수 있습니다.',
      empty: '아직 출시된 버전이 없습니다.',
      version: '버전 {version}', released: '{date} 출시', latest: '최신', upcoming: '출시 예정', files: '파일', github: 'GitHub의 추가 다운로드',
      meta: '지금까지 출시된 {appName}의 모든 버전과 릴리스 노트, 다운로드 링크.'
    },
    beta: {
      title: "베타 프로그램",
      intro: "{appName}의 다음 버전을 출시 전에 만나 보세요.",
      feedback: "문제점과 아이디어를 {github} 알려 주시고 {appName}의 개선에 도움을 주세요.",
      github: "GitHub에서",
      meta: "iPhone, iPad 및 Android에 {appName} 베타 버전을 설치하는 방법.",
      ipad: {
        steps: ['App Store에서 Apple의 TestFlight 앱을 설치합니다.', "iPhone 또는 iPad에서 {invitation}를 엽니다.", '초대를 수락하고 {appName}를 설치합니다.'],
        links: { invitation: '{appName} 베타 초대 링크' }
      },
      android: {
        note: '휴대폰이나 태블릿에서 사용하는 Google 계정으로 로그인하세요.',
        steps: ['{test}를 열고 테스트에 참여합니다.', 'Google Play에서 {appName}를 설치합니다.'],
        links: { test: 'Google Play 베타 페이지' }
      },
      web: {
        title: '웹',
        note: '웹 베타는 빈 상태로 시작합니다. 웹 앱의 그림과 설정은 베타에 나타나지 않습니다.',
        steps: ['컴퓨터나 태블릿에서 {beta}에 접속합니다.'],
        links: { beta: 'beta.capycanvas.art' }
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
