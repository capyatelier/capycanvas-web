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
      variants: { apk: 'APK', flatpak: 'Flatpak', x64: 'x64', arm64: 'ARM64', x64Zip: 'x64 ZIP', arm64Zip: 'ARM64 ZIP', appleSilicon: 'Apple silicon' },
      installer: '{architecture} installer', dmg: 'DMG', installers: { x64: 'x64 installer', arm64: 'ARM64 installer' },
      otherArm: 'On a PC with a Snapdragon or other ARM processor, download the {installer} or {zip} instead.',
      otherIntel: 'On a PC with an Intel or AMD processor, download the {installer} or {zip} instead.',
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
      title: 'Beta releases',
      heading: 'Try the beta',
      meta: 'Try the {appName} beta on the web, Android, iPhone, iPad, Mac, Windows, or Linux.',
      intro: 'Betas can break, so {backup} first. {report}.',
      report: 'Report problems on GitHub',
      backup: 'back up your drawings',
      openWeb: 'Open the web beta',
      joinPlay: 'Join the beta on Google Play',
      joinTestFlight: 'Join the beta in TestFlight',
      getFlatpak: 'Download the beta Flatpak',
      getWindows: 'Download the beta for Windows {architecture}',
      getMac: 'Download the beta for Mac',
      notes: {
        android: 'After you join, install or update {appName} in Google Play. The beta replaces the regular app.',
        ipad: 'The beta replaces the regular app.',
        mac: '',
        linux: '',
        windows: 'For PCs with Intel or AMD processors.',
        windowsArm: 'For PCs with Snapdragon or other ARM processors.',
        other: ''
      },
      howToJoin: 'How to join',
      moreDetails: 'More details',
      drawings: 'Where are my drawings?',
      back: 'Back'
    },
    betaSteps: {
      saveCopy: 'File > Save a Copy…',
      mainMenu: 'Main Menu',
      webApp: 'web app',
      backupLink: 'Back up your drawings.',
      backup: {
        title: 'Before you start',
        steps: [
          'Open each drawing you want to keep and choose {saveCopy} to save it as a file. In Sketch, **File** is in the {mainMenu}, or in the menu bar on a Mac.',
          'Save the copies outside {appName}, for example in iCloud Drive or your Downloads folder.'
        ]
      },
      web: {
        drawings: 'The web beta has its own gallery, separate from the {webApp}.'
      },
      android: {
        steps: [
          '{join} with the account you use in the Play Store.',
          'Open {listing} and select **Update** or **Install**.'
        ],
        replaces: 'The beta replaces the regular app.',
        join: 'Join the beta on Google Play',
        listing: '{appName} in Google Play',
        apk: "Download the .apk file from the APK page and open it. If Android asks, let your browser install apps. The APK doesn't update itself.",
        apkPage: 'APK page',
        obtainium: 'To get updates, {add}, or add this address in Obtainium:',
        add: 'add {appName} to Obtainium',
        back: "**To leave the beta,** open {appName} in Google Play and select **Leave** under **You're a beta tester**. Keep the app installed until Google Play offers a newer regular version."
      },
      apple: {
        steps: [
          "Install {testFlight} if you don't have it, then open the {invitation} on the device you'll use.",
          'Select **Accept**, then **Install**.'
        ],
        invitation: 'TestFlight invitation',
        back: '**To leave the beta,** {backup}, then select **Stop Testing** on {appName} in TestFlight and install {appName} from the {appStore}.'
      },
      linux: {
        install: 'Open the {flatpak} in your software center, or install it from the terminal:',
        flatpak: 'beta Flatpak',
        back: 'To make the app menu open the regular version again:',
        remove: 'To remove the beta:'
      },
      windows: {
        update: 'To update the beta, download and run the installer again.',
        remove: 'To remove the beta, uninstall it in **Settings > Apps**.'
      },
      mac: {
        install: 'Open the downloaded file and drag the app to **Applications**.',
        update: 'To update the beta, download it again and drag it to **Applications** to replace the old one.',
        remove: 'To remove the beta, drag it from **Applications** to the **Trash**.'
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
      variants: { apk: 'APK', flatpak: 'Flatpak', x64: 'x64', arm64: 'ARM64', x64Zip: 'x64 ZIP', arm64Zip: 'ARM64 ZIP', appleSilicon: 'Appleシリコン' },
      installer: '{architecture} 版インストーラー', dmg: 'DMG', installers: { x64: 'x64 版インストーラー', arm64: 'ARM64 版インストーラー' },
      otherArm: 'Snapdragon などの ARM プロセッサを搭載した PC では、代わりに{installer}または{zip}をダウンロードします。',
      otherIntel: 'Intel または AMD のプロセッサを搭載した PC では、代わりに{installer}または{zip}をダウンロードします。',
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
      title: 'ベータ版リリース',
      heading: 'ベータ版を試す',
      meta: 'ウェブ、Android、iPhone、iPad、Mac、Windows、Linux で{appName}のベータ版を試せます。',
      intro: 'ベータ版は不具合が起きることがあるため、先に{backup}。{report}。',
      report: 'GitHub で問題を報告してください',
      backup: '絵をバックアップしてください',
      openWeb: 'ウェブのベータ版を開く',
      joinPlay: 'Google Play でベータ版に参加',
      joinTestFlight: 'TestFlight でベータ版に参加',
      getFlatpak: 'ベータ版の Flatpak をダウンロード',
      getWindows: 'Windows {architecture} 用ベータ版をダウンロード',
      getMac: 'Mac 用ベータ版をダウンロード',
      notes: {
        android: '参加したら、Google Play で{appName}をインストールまたはアップデートします。ベータ版は正式版と置き換わります。',
        ipad: 'ベータ版は正式版と置き換わります。',
        mac: '',
        linux: '',
        windows: 'Intel または AMD のプロセッサを搭載した PC 用です。',
        windowsArm: 'Snapdragon などの ARM プロセッサを搭載した PC 用です。',
        other: ''
      },
      howToJoin: '参加方法',
      moreDetails: '詳細',
      drawings: '今までの絵はどこ？',
      back: '戻る'
    },
    betaSteps: {
      saveCopy: 'ファイル > コピーを保存…',
      mainMenu: 'メインメニュー',
      webApp: 'ウェブアプリ',
      backupLink: '絵をバックアップします。',
      backup: {
        title: '始める前に',
        steps: [
          '残しておきたい絵をそれぞれ開き、{saveCopy}を選んでファイルとして保存します。「スケッチ」では、**ファイル**は{mainMenu}の中、Mac ではメニューバーにあります。',
          'コピーは{appName}の外、たとえば iCloud Drive やダウンロードフォルダに保存します。'
        ]
      },
      web: {
        drawings: 'ウェブのベータ版には、{webApp}とは別の専用ギャラリーがあります。'
      },
      android: {
        steps: [
          'Play ストアで使っているアカウントで、{join}します。',
          '{listing}を開き、**更新**または**インストール**を選択します。'
        ],
        replaces: 'ベータ版は正式版と置き換わります。',
        join: 'Google Play でベータ版に参加',
        listing: 'Google Play の{appName}',
        apk: 'APK のページから .apk ファイルをダウンロードして開きます。Android に確認されたら、ブラウザにアプリのインストールを許可します。APK は自動ではアップデートされません。',
        apkPage: 'APK のページ',
        obtainium: 'アップデートを受け取るには、{add}するか、このアドレスを Obtainium に追加します。',
        add: '{appName}を Obtainium に追加',
        back: '**ベータ版をやめるには、** Google Play の{appName}のページで、ベータテストから退出します。Google Play でより新しい正式版が配信されるまで、アプリはインストールしたままにしてください。'
      },
      apple: {
        steps: [
          'TestFlight がない場合は{testFlight}をインストールしてから、使うデバイスで{invitation}を開きます。',
          '招待を受け入れて、ベータ版をインストールします。'
        ],
        invitation: 'TestFlight の招待',
        back: '**ベータ版をやめるには、**{backup}。そのあと TestFlight で{appName}のテストを中止し、{appStore} から{appName}をインストールします。'
      },
      linux: {
        install: '{flatpak}をソフトウェアセンターで開くか、ターミナルからインストールします。',
        flatpak: 'ベータ版の Flatpak',
        back: 'アプリメニューから再び正式版が開くようにするには、次のコマンドを実行します。',
        remove: 'ベータ版を削除するには、次のコマンドを実行します。'
      },
      windows: {
        update: 'ベータ版をアップデートするには、インストーラーをもう一度ダウンロードして実行します。',
        remove: 'ベータ版を削除するには、**設定 > アプリ** でアンインストールします。'
      },
      mac: {
        install: 'ダウンロードしたファイルを開き、アプリを **アプリケーション** にドラッグします。',
        update: 'ベータ版をアップデートするには、もう一度ダウンロードして **アプリケーション** にドラッグし、古いものと置き換えます。',
        remove: 'ベータ版を削除するには、**アプリケーション** から **ゴミ箱** にドラッグします。'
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
      variants: { apk: 'APK', flatpak: 'Flatpak', x64: 'x64', arm64: 'ARM64', x64Zip: 'x64 ZIP', arm64Zip: 'ARM64 ZIP', appleSilicon: 'Apple 芯片' },
      installer: '{architecture} 安装程序', dmg: 'DMG', installers: { x64: 'x64 安装程序', arm64: 'ARM64 安装程序' },
      otherArm: '如果电脑搭载 Snapdragon 等 ARM 处理器，请改为下载{installer}或{zip}。',
      otherIntel: '如果电脑搭载 Intel 或 AMD 处理器，请改为下载{installer}或{zip}。',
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
      title: '测试版本',
      heading: '试用测试版',
      meta: '在网页、Android、iPhone、iPad、Mac、Windows 或 Linux 上试用{appName}测试版。',
      intro: '测试版可能会出问题，所以请先{backup}。{report}。',
      report: '请在 GitHub 上报告问题',
      backup: '备份你的作品',
      openWeb: '打开网页测试版',
      joinPlay: '在 Google Play 上加入测试版',
      joinTestFlight: '在 TestFlight 中加入测试版',
      getFlatpak: '下载测试版 Flatpak',
      getWindows: '下载 Windows {architecture} 测试版',
      getMac: '下载 Mac 测试版',
      notes: {
        android: '加入后，在 Google Play 中安装或更新{appName}。测试版会取代正式版。',
        ipad: '测试版会取代正式版。',
        mac: '',
        linux: '',
        windows: '适用于搭载 Intel 或 AMD 处理器的电脑。',
        windowsArm: '适用于搭载 Snapdragon 等 ARM 处理器的电脑。',
        other: ''
      },
      howToJoin: '如何加入',
      moreDetails: '更多详情',
      drawings: '我的作品在哪里？',
      back: '返回'
    },
    betaSteps: {
      saveCopy: '文件 > 另存副本…',
      mainMenu: '主菜单',
      webApp: '网页应用',
      backupLink: '备份你的作品。',
      backup: {
        title: '开始之前',
        steps: [
          '打开每幅想保留的作品，选择{saveCopy}，把它保存为文件。在“素描”中，**文件**位于{mainMenu}中；在 Mac 上则位于菜单栏中。',
          '把副本保存到{appName}之外，例如 iCloud 云盘或“下载”文件夹。'
        ]
      },
      web: {
        drawings: '网页测试版有自己的图库，与{webApp}的图库分开。'
      },
      android: {
        steps: [
          '使用你在 Play 商店中使用的帐号{join}。',
          '打开{listing}，选择**更新**或**安装**。'
        ],
        replaces: '测试版会取代正式版。',
        join: '在 Google Play 上加入测试版',
        listing: 'Google Play 中的{appName}',
        apk: '从 APK 页面下载 .apk 文件并打开。如果 Android 询问，请允许浏览器安装应用。APK 不会自动更新。',
        apkPage: 'APK 页面',
        obtainium: '要获取更新，请{add}，或在 Obtainium 中添加这个网址：',
        add: '将{appName}添加到 Obtainium',
        back: '**要退出测试版，**请在 Google Play 的{appName}页面上退出测试。在 Google Play 推出更新的正式版之前，请保留应用。'
      },
      apple: {
        steps: [
          '如果没有{testFlight}，请先安装，然后在要使用的设备上打开{invitation}。',
          '接受邀请，然后安装测试版。'
        ],
        invitation: 'TestFlight 邀请',
        back: '**要退出测试版，**请先{backup}，然后在 TestFlight 中停止测试{appName}，再从 {appStore} 安装{appName}。'
      },
      linux: {
        install: '在软件中心打开{flatpak}，或从终端安装：',
        flatpak: '测试版 Flatpak',
        back: '要让应用菜单重新打开正式版：',
        remove: '要移除测试版：'
      },
      windows: {
        update: '要更新测试版，请重新下载并运行安装程序。',
        remove: '要移除测试版，请在**设置 > 应用**中卸载。'
      },
      mac: {
        install: '打开下载的文件，然后将应用拖到**应用程序**。',
        update: '要更新测试版，请重新下载，然后拖到**应用程序**以替换旧版本。',
        remove: '要移除测试版，请将它从**应用程序**拖到**废纸篓**。'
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
      variants: { apk: 'APK', flatpak: 'Flatpak', x64: 'x64', arm64: 'ARM64', x64Zip: 'x64 ZIP', arm64Zip: 'ARM64 ZIP', appleSilicon: 'Apple 晶片' },
      installer: '{architecture} 安裝程式', dmg: 'DMG', installers: { x64: 'x64 安裝程式', arm64: 'ARM64 安裝程式' },
      otherArm: '如果電腦搭載 Snapdragon 等 ARM 處理器，請改為下載{installer}或{zip}。',
      otherIntel: '如果電腦搭載 Intel 或 AMD 處理器，請改為下載{installer}或{zip}。',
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
      title: '測試版本',
      heading: '試用測試版',
      meta: '在網頁、Android、iPhone、iPad、Mac、Windows 或 Linux 上試用{appName}測試版。',
      intro: '測試版可能會出問題，所以請先{backup}。{report}。',
      report: '請在 GitHub 上回報問題',
      backup: '備份你的作品',
      openWeb: '開啟網頁測試版',
      joinPlay: '在 Google Play 加入測試版',
      joinTestFlight: '在 TestFlight 加入測試版',
      getFlatpak: '下載測試版 Flatpak',
      getWindows: '下載 Windows {architecture} 測試版',
      getMac: '下載 Mac 測試版',
      notes: {
        android: '加入後，在 Google Play 安裝或更新{appName}。測試版會取代正式版。',
        ipad: '測試版會取代正式版。',
        mac: '',
        linux: '',
        windows: '適用於搭載 Intel 或 AMD 處理器的電腦。',
        windowsArm: '適用於搭載 Snapdragon 等 ARM 處理器的電腦。',
        other: ''
      },
      howToJoin: '如何加入',
      moreDetails: '更多詳情',
      drawings: '我的作品在哪裡？',
      back: '返回'
    },
    betaSteps: {
      saveCopy: '檔案 > 另存複本…',
      mainMenu: '主選單',
      webApp: '網頁應用程式',
      backupLink: '備份你的作品。',
      backup: {
        title: '開始之前',
        steps: [
          '開啟每幅想保留的作品，選擇{saveCopy}，把它儲存為檔案。在「素描」中，**檔案**位於{mainMenu}內；在 Mac 上則位於選單列中。',
          '把複本儲存到{appName}以外的地方，例如 iCloud 雲碟或「下載項目」檔案夾。'
        ]
      },
      web: {
        drawings: '網頁測試版有自己的圖庫，與{webApp}的圖庫分開。'
      },
      android: {
        steps: [
          '使用你在 Play 商店使用的帳號{join}。',
          '開啟{listing}，選取**更新**或**安裝**。'
        ],
        replaces: '測試版會取代正式版。',
        join: '在 Google Play 加入測試版',
        listing: 'Google Play 上的{appName}',
        apk: '從 APK 頁面下載 .apk 檔案並開啟。如果 Android 詢問，請允許瀏覽器安裝應用程式。APK 不會自動更新。',
        apkPage: 'APK 頁面',
        obtainium: '若要取得更新，請{add}，或在 Obtainium 中新增這個網址：',
        add: '將{appName}新增到 Obtainium',
        back: '**若要退出測試版，**請在 Google Play 的{appName}頁面上退出測試。在 Google Play 推出更新的正式版之前，請保留應用程式。'
      },
      apple: {
        steps: [
          '如果沒有{testFlight}，請先安裝，再於要使用的裝置上開啟{invitation}。',
          '接受邀請，然後安裝測試版。'
        ],
        invitation: 'TestFlight 邀請',
        back: '**若要退出測試版，**請先{backup}，然後在 TestFlight 中停止測試{appName}，再從 {appStore} 安裝{appName}。'
      },
      linux: {
        install: '在軟體中心開啟{flatpak}，或從終端機安裝：',
        flatpak: '測試版 Flatpak',
        back: '若要讓應用程式選單再次開啟正式版：',
        remove: '若要移除測試版：'
      },
      windows: {
        update: '若要更新測試版，請重新下載並執行安裝程式。',
        remove: '若要移除測試版，請在**設定 > 應用程式**中解除安裝。'
      },
      mac: {
        install: '打開下載的檔案，然後將 App 拖到**應用程式**。',
        update: '若要更新測試版，請重新下載，然後拖到**應用程式**以取代舊版本。',
        remove: '若要移除測試版，請將它從**應用程式**拖到**垃圾桶**。'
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
      variants: { apk: 'APK', flatpak: 'Flatpak', x64: 'x64', arm64: 'ARM64', x64Zip: 'x64 ZIP', arm64Zip: 'ARM64 ZIP', appleSilicon: 'Apple 실리콘' },
      installer: '{architecture} 설치 프로그램', dmg: 'DMG', installers: { x64: 'x64 설치 프로그램', arm64: 'ARM64 설치 프로그램' },
      otherArm: 'Snapdragon 같은 ARM 프로세서를 쓰는 PC라면 대신 {installer}이나 {zip}을 내려받으세요.',
      otherIntel: 'Intel 또는 AMD 프로세서를 쓰는 PC라면 대신 {installer}이나 {zip}을 내려받으세요.',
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
      title: '베타 버전',
      heading: '베타 사용해 보기',
      meta: '웹, Android, iPhone, iPad, Mac, Windows, Linux에서 {appName} 베타를 사용해 보세요.',
      intro: '베타는 불안정할 수 있으니 먼저 {backup}. {report}.',
      report: 'GitHub에 문제를 알려 주세요',
      backup: '그림을 백업하세요',
      openWeb: '웹 베타 열기',
      joinPlay: 'Google Play에서 베타 참여하기',
      joinTestFlight: 'TestFlight에서 베타 참여하기',
      getFlatpak: '베타 Flatpak 다운로드',
      getWindows: 'Windows {architecture}용 베타 다운로드',
      getMac: 'Mac용 베타 다운로드',
      notes: {
        android: '참여한 다음 Google Play에서 {appName}를 설치하거나 업데이트하세요. 베타가 정식 버전을 대신합니다.',
        ipad: '베타가 정식 버전을 대신합니다.',
        mac: '',
        linux: '',
        windows: 'Intel 또는 AMD 프로세서를 쓰는 PC용입니다.',
        windowsArm: 'Snapdragon 같은 ARM 프로세서를 쓰는 PC용입니다.',
        other: ''
      },
      howToJoin: '참여 방법',
      moreDetails: '자세히 보기',
      drawings: '그림은 어디에 있나요?',
      back: '뒤로'
    },
    betaSteps: {
      saveCopy: '파일 > 사본 저장…',
      mainMenu: '주 메뉴',
      webApp: '웹 앱',
      backupLink: '그림을 백업하세요.',
      backup: {
        title: '시작하기 전에',
        steps: [
          '보관할 그림을 하나씩 열고 {saveCopy} 메뉴를 선택해 파일로 저장하세요. 스케치 작업 영역에서는 **파일**이 {mainMenu}에 있고, Mac에서는 메뉴 막대에 있습니다.',
          '사본은 {appName} 밖에 저장하세요. 예를 들면 iCloud Drive나 다운로드 폴더에 저장할 수 있습니다.'
        ]
      },
      web: {
        drawings: '웹 베타에는 {webApp}과 별도의 갤러리가 있습니다.'
      },
      android: {
        steps: [
          'Play 스토어에서 쓰는 계정으로 {join}하세요.',
          '{listing}를 열고 **업데이트** 또는 **설치**를 선택하세요.'
        ],
        replaces: '베타가 정식 버전을 대신합니다.',
        join: 'Google Play에서 베타에 참여',
        listing: 'Google Play의 {appName}',
        apk: 'APK 페이지에서 .apk 파일을 내려받아 여세요. Android에서 묻는다면 브라우저가 앱을 설치하도록 허용하세요. APK는 자동으로 업데이트되지 않습니다.',
        apkPage: 'APK 페이지',
        obtainium: '업데이트를 받으려면 {add}하거나, Obtainium에 이 주소를 추가하세요.',
        add: 'Obtainium에 {appName} 추가',
        back: '**베타를 그만두려면** Google Play의 {appName} 페이지에서 베타 테스트를 그만두세요. Google Play에 더 새로운 정식 버전이 나올 때까지 앱을 설치된 상태로 두세요.'
      },
      apple: {
        steps: [
          '{testFlight}가 없으면 설치한 다음, 사용할 기기에서 {invitation}를 여세요.',
          '초대를 수락한 다음 베타를 설치하세요.'
        ],
        invitation: 'TestFlight 초대',
        back: '**베타를 그만두려면** {backup}. 그런 다음 TestFlight에서 {appName} 테스트를 중단하고 {appStore}에서 {appName}를 설치하세요.'
      },
      linux: {
        install: '소프트웨어 센터에서 {flatpak}을 열거나, 터미널에서 설치하세요.',
        flatpak: '베타 Flatpak',
        back: '앱 메뉴에서 다시 정식 버전이 열리게 하려면 다음 명령을 실행하세요.',
        remove: '베타를 제거하려면 다음 명령을 실행하세요.'
      },
      windows: {
        update: '베타를 업데이트하려면 설치 프로그램을 다시 내려받아 실행하세요.',
        remove: '베타를 제거하려면 **설정 > 앱**에서 제거하세요.'
      },
      mac: {
        install: '내려받은 파일을 열고 앱을 **응용 프로그램**으로 드래그하세요.',
        update: '베타를 업데이트하려면 다시 내려받아 **응용 프로그램**으로 드래그해 이전 버전을 바꾸세요.',
        remove: '베타를 제거하려면 **응용 프로그램**에서 **휴지통**으로 드래그하세요.'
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
