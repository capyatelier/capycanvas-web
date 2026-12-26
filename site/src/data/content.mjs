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
      heading: 'Try new features first',
      meta: 'Try the {appName} beta on the web, Android, iPhone, iPad, Mac, or Linux.',
      intro: 'Betas can break, so {backup} first. If something goes wrong, {feedback}.',
      backup: 'back up your drawings',
      openWeb: 'Open the web beta',
      joinPlay: 'Join the beta on Google Play',
      joinTestFlight: 'Join the beta in TestFlight',
      getFlatpak: 'Download the beta Flatpak',
      notes: {
        android: 'After you join, update {appName} in Google Play. The beta replaces the regular app.',
        ipad: "Uses Apple's TestFlight app. The beta replaces the App Store version.",
        mac: 'For Macs with Apple silicon. The beta replaces the App Store version.',
        linux: 'Installs next to the regular version and uses the same drawings.',
        windows: "There's no Windows beta yet. The web beta has its own gallery.",
        other: 'The web beta has its own gallery, separate from the web app.'
      },
      regular: 'Regular version'
    },
    betaHelp: {
      title: 'Beta help',
      meta: 'How to install the {appName} beta and go back to the regular version.',
      saveCopy: 'File > Save a Copy…',
      openFile: 'File > Open…',
      mainMenu: 'Main Menu',
      webApp: 'web app',
      backupLink: 'Back up your drawings.',
      backup: {
        title: 'Before you start',
        text: "Betas get new features first and are updated often, so expect bugs. On Android, iPhone, iPad and Mac the beta replaces the regular app. On Linux it shares the regular version's drawings. Drawings that use a new feature may only open as a preview in the regular version.",
        steps: [
          'Open each drawing you want to keep and choose {saveCopy} to save it as a file. In Sketch, **File** is in the {mainMenu}, or in the menu bar on a Mac.',
          'Save the copies outside {appName}, for example in iCloud Drive or your Downloads folder.'
        ]
      },
      web: {
        title: 'Web',
        drawings: '**Where are my drawings?** The web beta has its own gallery. Your drawings are still in the {webApp}. To bring one over, choose {saveCopy} in the web app, then {openFile} in the beta.',
        updates: '**Updates.** The web beta is updated most often, sometimes every day. Reload the page to get the latest version.',
        back: '**Going back.** Open the {webApp}. To keep a drawing you made in the beta, save a copy there and open it in the web app.'
      },
      android: {
        title: 'Android',
        steps: [
          '{join} with the account you use on your phone or tablet.',
          'Open {listing} and tap **Update** or **Install**. Google Play installs new betas from then on.'
        ],
        join: 'Join the test on Google Play',
        listing: '{appName} in Google Play',
        noUpdate: '**No update yet?** Check that you joined with the same account. A new beta can take a few hours to appear while Google reviews it. The APK is often newer.',
        apk: "The APK installs over the Google Play version and keeps your drawings. Download it from the {apkPage}, then open it. If Android asks, allow your browser to install apps. The APK doesn't update itself: download each new one from the same page, or use Obtainium.",
        apkPage: 'APK page',
        obtainium: "{add}. If the link doesn't open, add this address in Obtainium:",
        add: 'Add {appName} to Obtainium',
        back: "**Going back.** On {appName} in Google Play, tap **Leave** under \"You're a beta tester\". Keep the app until Google Play offers the next regular version, then update. Android can't install an older version over the beta. To switch today, back up your drawings, uninstall {appName} and install it again from Google Play. Uninstalling deletes the drawings kept in the app."
      },
      apple: {
        title: 'iPhone, iPad, and Mac',
        steps: [
          "Open the {invitation} on the device you want to use. If you don't have TestFlight, install it from the App Store and open the invitation again.",
          'Tap **Accept**, then **Install**.'
        ],
        invitation: 'TestFlight invitation',
        updates: '**Updates.** TestFlight installs new betas if **Automatic Updates** is on. Each beta stops working after 90 days, so update before then.',
        back: '**Going back.** In TestFlight, open {appName} and tap **Stop Testing**. Then install {appName} from the {appStore}.'
      },
      linux: {
        title: 'Linux',
        install: 'Open the {flatpak} in GNOME Software or KDE Discover, or install it from the terminal:',
        flatpak: 'beta Flatpak',
        shared: 'The beta installs next to the regular version and uses the same drawings. The app menu opens the version you installed last. Your software center updates it.',
        back: '**Going back.** To open the regular version from the app menu again:',
        remove: 'To remove the beta:'
      },
      feedback: {
        title: 'Report a problem',
        text: '{report}. Say which device and version you used, and what you did just before it went wrong.',
        report: 'Report it on GitHub'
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
      heading: '新機能をいち早く試す',
      meta: 'ウェブ、Android、iPhone、iPad、Mac、Linux で{appName}のベータ版を試せます。',
      intro: 'ベータ版は不具合が起きることがあるため、先に{backup}。問題が起きたら、{feedback}。',
      backup: '絵をバックアップしてください',
      openWeb: 'ウェブのベータ版を開く',
      joinPlay: 'Google Play でベータ版に参加',
      joinTestFlight: 'TestFlight でベータ版に参加',
      getFlatpak: 'ベータ版の Flatpak をダウンロード',
      notes: {
        android: '参加したら、Google Play で{appName}をアップデートします。ベータ版は正式版と置き換わります。',
        ipad: 'Apple の TestFlight アプリを使います。ベータ版は App Store 版と置き換わります。',
        mac: 'Appleシリコン搭載の Mac 用です。ベータ版は App Store 版と置き換わります。',
        linux: '正式版と並べてインストールされ、同じ絵を使います。',
        windows: 'Windows 版のベータはまだありません。ウェブのベータ版には専用のギャラリーがあります。',
        other: 'ウェブのベータ版には、ウェブアプリとは別の専用ギャラリーがあります。'
      },
      regular: '正式版'
    },
    betaHelp: {
      title: 'ベータ版のヘルプ',
      meta: '{appName}のベータ版をインストールする方法と、正式版に戻す方法。',
      saveCopy: 'ファイル > コピーを保存…',
      openFile: 'ファイル > 開く…',
      mainMenu: 'メインメニュー',
      webApp: 'ウェブアプリ',
      backupLink: '絵をバックアップします。',
      backup: {
        title: '始める前に',
        text: 'ベータ版には新機能が先に入り、更新も頻繁なため、不具合が起きることがあります。Android、iPhone、iPad、Mac では、ベータ版が正式版と置き換わります。Linux では、正式版と同じ絵を使います。新機能を使った絵は、正式版ではプレビューとしてしか開けないことがあります。',
        steps: [
          '残しておきたい絵をそれぞれ開き、{saveCopy}を選んでファイルとして保存します。「スケッチ」では、**ファイル**は{mainMenu}の中、Mac ではメニューバーにあります。',
          'コピーは{appName}の外、たとえば iCloud Drive やダウンロードフォルダに保存します。'
        ]
      },
      web: {
        title: 'ウェブ',
        drawings: '**今までの絵はどこ？** ウェブのベータ版には専用のギャラリーがあります。これまでの絵は{webApp}に残っています。絵を移すには、ウェブアプリで{saveCopy}を選び、ベータ版で{openFile}を選びます。',
        updates: '**アップデート** ウェブのベータ版はいちばん更新が多く、毎日新しくなることもあります。ページを再読み込みすると最新版になります。',
        back: '**正式版に戻る** {webApp}を開きます。ベータ版で描いた絵を残すには、ベータ版でコピーを保存し、ウェブアプリで開きます。'
      },
      android: {
        title: 'Android',
        steps: [
          'スマートフォンやタブレットで使っているアカウントで、{join}します。',
          '{listing}を開き、**更新**または**インストール**をタップします。以降は Google Play が新しいベータ版をインストールします。'
        ],
        join: 'Google Play のテストに参加',
        listing: 'Google Play の{appName}',
        noUpdate: '**アップデートが来ない？** 同じアカウントで参加したか確認してください。新しいベータ版は、Google の審査中は表示されるまで数時間かかることがあります。APK のほうが新しいこともよくあります。',
        apk: 'APK は Google Play 版の上からインストールでき、絵も残ります。{apkPage}からダウンロードして開きます。Android に確認されたら、ブラウザにアプリのインストールを許可します。APK は自動ではアップデートされません。新しい APK を毎回同じページからダウンロードするか、Obtainium を使います。',
        apkPage: 'APK のページ',
        obtainium: '{add}。リンクが開かないときは、このアドレスを Obtainium に追加します。',
        add: '{appName}を Obtainium に追加',
        back: '**正式版に戻る** Google Play の{appName}のページで、ベータテストから退出します。Google Play で次の正式版が配信されるまでアプリはそのままにしておき、配信されたらアップデートします。Android では、ベータ版の上から古いバージョンをインストールできません。すぐに切り替えたい場合は、絵をバックアップしてから{appName}をアンインストールし、Google Play からインストールし直します。アンインストールすると、アプリ内に保存されている絵は削除されます。'
      },
      apple: {
        title: 'iPhone、iPad、Mac',
        steps: [
          '使いたいデバイスで{invitation}を開きます。TestFlight がない場合は、App Store からインストールしてから、もう一度招待を開きます。',
          '招待を受け入れて、ベータ版をインストールします。'
        ],
        invitation: 'TestFlight の招待',
        updates: '**アップデート** TestFlight で自動アップデートがオンになっていれば、新しいベータ版がインストールされます。各ベータ版は 90 日で使えなくなるので、それまでにアップデートしてください。',
        back: '**正式版に戻る** TestFlight で{appName}を開き、テストを停止します。そのあと、{appStore} から{appName}をインストールします。'
      },
      linux: {
        title: 'Linux',
        install: '{flatpak}を GNOME Software か KDE Discover で開くか、ターミナルからインストールします。',
        flatpak: 'ベータ版の Flatpak',
        shared: 'ベータ版は正式版と並べてインストールされ、同じ絵を使います。アプリメニューからは、最後にインストールしたほうが開きます。アップデートはソフトウェアセンターが行います。',
        back: '**正式版に戻る** アプリメニューから再び正式版を開くには、次のコマンドを実行します。',
        remove: 'ベータ版を削除するには、次のコマンドを実行します。'
      },
      feedback: {
        title: '問題を報告',
        text: '{report}。使ったデバイスとバージョン、問題が起きる直前に何をしたかを書いてください。',
        report: 'GitHub で報告してください'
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
      heading: '抢先试用新功能',
      meta: '在网页、Android、iPhone、iPad、Mac 或 Linux 上试用{appName}测试版。',
      intro: '测试版可能会出问题，所以请先{backup}。如果遇到问题，欢迎{feedback}。',
      backup: '备份你的作品',
      openWeb: '打开网页测试版',
      joinPlay: '在 Google Play 上加入测试版',
      joinTestFlight: '在 TestFlight 中加入测试版',
      getFlatpak: '下载测试版 Flatpak',
      notes: {
        android: '加入后，在 Google Play 中更新{appName}。测试版会取代正式版。',
        ipad: '需要使用 Apple 的 TestFlight 应用。测试版会取代 App Store 版本。',
        mac: '适用于搭载 Apple 芯片的 Mac。测试版会取代 App Store 版本。',
        linux: '与正式版并存安装，使用相同的作品。',
        windows: '目前还没有 Windows 测试版。网页测试版有自己的图库。',
        other: '网页测试版有自己的图库，与网页应用分开。'
      },
      regular: '正式版'
    },
    betaHelp: {
      title: '测试版帮助',
      meta: '如何安装{appName}测试版，以及如何换回正式版。',
      saveCopy: '文件 > 另存副本…',
      openFile: '文件 > 打开…',
      mainMenu: '主菜单',
      webApp: '网页应用',
      backupLink: '备份你的作品。',
      backup: {
        title: '开始之前',
        text: '测试版会先加入新功能，更新也很频繁，难免会有错误。在 Android、iPhone、iPad 和 Mac 上，测试版会取代正式版。在 Linux 上，测试版与正式版共用作品。用了新功能的作品，在正式版中可能只能以预览方式打开。',
        steps: [
          '打开每幅想保留的作品，选择{saveCopy}，把它保存为文件。在“素描”中，**文件**位于{mainMenu}中；在 Mac 上则位于菜单栏中。',
          '把副本保存到{appName}之外，例如 iCloud 云盘或“下载”文件夹。'
        ]
      },
      web: {
        title: '网页',
        drawings: '**我的作品在哪里？** 网页测试版有自己的图库。你的作品仍在{webApp}中。要把作品带过来，请在网页应用中选择{saveCopy}，然后在测试版中选择{openFile}。',
        updates: '**更新** 网页测试版更新最频繁，有时每天都有新版本。刷新页面即可获得最新版本。',
        back: '**换回正式版** 打开{webApp}。要保留在测试版中画的作品，请在测试版中另存副本，再在网页应用中打开它。'
      },
      android: {
        title: 'Android',
        steps: [
          '使用你手机或平板上的帐号{join}。',
          '打开{listing}，点按**更新**或**安装**。此后 Google Play 会为你安装新的测试版。'
        ],
        join: '在 Google Play 上加入测试',
        listing: 'Google Play 中的{appName}',
        noUpdate: '**还没收到更新？** 请确认你用的是同一个帐号。Google 审核新测试版期间，可能要过几个小时才会出现。APK 往往更新一些。',
        apk: 'APK 可以直接覆盖安装 Google Play 版本，作品都会保留。从{apkPage}下载后打开它。如果 Android 询问，请允许浏览器安装应用。APK 不会自动更新：每个新版本都要从同一页面下载，或使用 Obtainium。',
        apkPage: 'APK 页面',
        obtainium: '{add}。如果链接打不开，请在 Obtainium 中添加这个网址：',
        add: '将{appName}添加到 Obtainium',
        back: '**换回正式版** 在 Google Play 的{appName}页面上退出测试。保留应用，等 Google Play 推出下一个正式版时再更新。Android 无法在测试版上安装较旧的版本。如果想立即切换，请先备份作品，卸载{appName}，再从 Google Play 重新安装。卸载会删除保存在应用中的作品。'
      },
      apple: {
        title: 'iPhone、iPad 和 Mac',
        steps: [
          '在要使用的设备上打开{invitation}。如果没有 TestFlight，请先从 App Store 安装，然后再次打开邀请。',
          '接受邀请，然后安装测试版。'
        ],
        invitation: 'TestFlight 邀请',
        updates: '**更新** 如果在 TestFlight 中开启了自动更新，新的测试版会自动安装。每个测试版 90 天后就无法使用，请在此之前更新。',
        back: '**换回正式版** 在 TestFlight 中打开{appName}，停止测试。然后从 {appStore} 安装{appName}。'
      },
      linux: {
        title: 'Linux',
        install: '在 GNOME Software 或 KDE Discover 中打开{flatpak}，或从终端安装：',
        flatpak: '测试版 Flatpak',
        shared: '测试版与正式版并存安装，使用相同的作品。应用菜单会打开你最后安装的版本。软件中心会负责更新。',
        back: '**换回正式版** 要让应用菜单重新打开正式版：',
        remove: '要移除测试版：'
      },
      feedback: {
        title: '报告问题',
        text: '{report}。请说明你用的设备和版本，以及出问题前刚做了什么。',
        report: '在 GitHub 上报告'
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
      heading: '搶先試用新功能',
      meta: '在網頁、Android、iPhone、iPad、Mac 或 Linux 上試用{appName}測試版。',
      intro: '測試版可能會出問題，所以請先{backup}。如果遇到問題，歡迎{feedback}。',
      backup: '備份你的作品',
      openWeb: '開啟網頁測試版',
      joinPlay: '在 Google Play 加入測試版',
      joinTestFlight: '在 TestFlight 加入測試版',
      getFlatpak: '下載測試版 Flatpak',
      notes: {
        android: '加入後，在 Google Play 更新{appName}。測試版會取代正式版。',
        ipad: '需要使用 Apple 的 TestFlight App。測試版會取代 App Store 版本。',
        mac: '適用於搭載 Apple 晶片的 Mac。測試版會取代 App Store 版本。',
        linux: '與正式版並存安裝，使用相同的作品。',
        windows: '目前還沒有 Windows 測試版。網頁測試版有自己的圖庫。',
        other: '網頁測試版有自己的圖庫，與網頁應用程式分開。'
      },
      regular: '正式版'
    },
    betaHelp: {
      title: '測試版說明',
      meta: '如何安裝{appName}測試版，以及如何換回正式版。',
      saveCopy: '檔案 > 另存複本…',
      openFile: '檔案 > 開啟…',
      mainMenu: '主選單',
      webApp: '網頁應用程式',
      backupLink: '備份你的作品。',
      backup: {
        title: '開始之前',
        text: '測試版會先加入新功能，更新也很頻繁，難免會有錯誤。在 Android、iPhone、iPad 和 Mac 上，測試版會取代正式版。在 Linux 上，測試版與正式版共用作品。用了新功能的作品，在正式版中可能只能以預覽方式開啟。',
        steps: [
          '開啟每幅想保留的作品，選擇{saveCopy}，把它儲存為檔案。在「素描」中，**檔案**位於{mainMenu}內；在 Mac 上則位於選單列中。',
          '把複本儲存到{appName}以外的地方，例如 iCloud 雲碟或「下載項目」檔案夾。'
        ]
      },
      web: {
        title: '網頁',
        drawings: '**我的作品在哪裡？** 網頁測試版有自己的圖庫。你的作品仍在{webApp}中。若要把作品帶過來，請在網頁應用程式中選擇{saveCopy}，再到測試版中選擇{openFile}。',
        updates: '**更新** 網頁測試版更新最頻繁，有時每天都有新版本。重新載入頁面即可取得最新版本。',
        back: '**換回正式版** 開啟{webApp}。若要保留在測試版中畫的作品，請在測試版中另存複本，再到網頁應用程式中開啟。'
      },
      android: {
        title: 'Android',
        steps: [
          '使用你手機或平板上的帳號{join}。',
          '開啟{listing}，輕觸**更新**或**安裝**。之後 Google Play 會為你安裝新的測試版。'
        ],
        join: '在 Google Play 加入測試',
        listing: 'Google Play 上的{appName}',
        noUpdate: '**還沒收到更新？** 請確認你用的是同一個帳號。Google 審查新測試版期間，可能要幾個小時才會出現。APK 通常會比較新。',
        apk: 'APK 可以直接覆蓋安裝 Google Play 版本，作品都會保留。從{apkPage}下載後開啟它。如果 Android 詢問，請允許瀏覽器安裝應用程式。APK 不會自動更新：每個新版本都要從同一個頁面下載，或使用 Obtainium。',
        apkPage: 'APK 頁面',
        obtainium: '{add}。如果連結打不開，請在 Obtainium 中新增這個網址：',
        add: '將{appName}新增到 Obtainium',
        back: '**換回正式版** 在 Google Play 的{appName}頁面上退出測試。保留應用程式，等 Google Play 推出下一個正式版時再更新。Android 無法在測試版上安裝較舊的版本。如果想立即切換，請先備份作品，解除安裝{appName}，再從 Google Play 重新安裝。解除安裝會刪除儲存在應用程式中的作品。'
      },
      apple: {
        title: 'iPhone、iPad 和 Mac',
        steps: [
          '在要使用的裝置上開啟{invitation}。如果沒有 TestFlight，請先從 App Store 安裝，再重新開啟邀請。',
          '接受邀請，然後安裝測試版。'
        ],
        invitation: 'TestFlight 邀請',
        updates: '**更新** 如果在 TestFlight 中開啟了自動更新，新的測試版會自動安裝。每個測試版 90 天後就無法使用，請在那之前更新。',
        back: '**換回正式版** 在 TestFlight 中開啟{appName}，停止測試。然後從 {appStore} 安裝{appName}。'
      },
      linux: {
        title: 'Linux',
        install: '在 GNOME Software 或 KDE Discover 中開啟{flatpak}，或從終端機安裝：',
        flatpak: '測試版 Flatpak',
        shared: '測試版與正式版並存安裝，使用相同的作品。應用程式選單會開啟你最後安裝的版本。軟體中心會負責更新。',
        back: '**換回正式版** 若要讓應用程式選單再次開啟正式版：',
        remove: '若要移除測試版：'
      },
      feedback: {
        title: '回報問題',
        text: '{report}。請說明你用的裝置和版本，以及出問題前剛做了什麼。',
        report: '在 GitHub 上回報'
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
      heading: '새 기능을 먼저 써 보세요',
      meta: '웹, Android, iPhone, iPad, Mac, Linux에서 {appName} 베타를 사용해 보세요.',
      intro: '베타는 불안정할 수 있으니 먼저 {backup}. 문제가 생기면 {feedback}.',
      backup: '그림을 백업하세요',
      openWeb: '웹 베타 열기',
      joinPlay: 'Google Play에서 베타 참여하기',
      joinTestFlight: 'TestFlight에서 베타 참여하기',
      getFlatpak: '베타 Flatpak 다운로드',
      notes: {
        android: '참여한 다음 Google Play에서 {appName}를 업데이트하세요. 베타가 정식 버전을 대신합니다.',
        ipad: 'Apple의 TestFlight 앱을 사용합니다. 베타가 App Store 버전을 대신합니다.',
        mac: 'Apple 실리콘 Mac용입니다. 베타가 App Store 버전을 대신합니다.',
        linux: '정식 버전과 나란히 설치되며 같은 그림을 사용합니다.',
        windows: '아직 Windows 베타는 없습니다. 웹 베타에는 별도의 갤러리가 있습니다.',
        other: '웹 베타에는 웹 앱과 분리된 별도의 갤러리가 있습니다.'
      },
      regular: '정식 버전'
    },
    betaHelp: {
      title: '베타 도움말',
      meta: '{appName} 베타를 설치하는 방법과 정식 버전으로 돌아가는 방법.',
      saveCopy: '파일 > 사본 저장…',
      openFile: '파일 > 열기…',
      mainMenu: '주 메뉴',
      webApp: '웹 앱',
      backupLink: '그림을 백업하세요.',
      backup: {
        title: '시작하기 전에',
        text: '베타에는 새 기능이 먼저 들어가고 업데이트도 잦아서 버그가 있을 수 있습니다. Android, iPhone, iPad, Mac에서는 베타가 정식 버전을 대신합니다. Linux에서는 정식 버전과 같은 그림을 함께 씁니다. 새 기능을 사용한 그림은 정식 버전에서 미리 보기로만 열릴 수 있습니다.',
        steps: [
          '보관할 그림을 하나씩 열고 {saveCopy} 메뉴를 선택해 파일로 저장하세요. 스케치 작업 영역에서는 **파일**이 {mainMenu}에 있고, Mac에서는 메뉴 막대에 있습니다.',
          '사본은 {appName} 밖에 저장하세요. 예를 들면 iCloud Drive나 다운로드 폴더에 저장할 수 있습니다.'
        ]
      },
      web: {
        title: '웹',
        drawings: '**그림은 어디에 있나요?** 웹 베타에는 별도의 갤러리가 있습니다. 기존 그림은 그대로 {webApp}에 있습니다. 그림을 가져오려면 웹 앱에서 {saveCopy} 메뉴를 선택한 다음, 베타에서 {openFile} 메뉴를 선택하세요.',
        updates: '**업데이트** 웹 베타는 업데이트가 가장 잦으며, 매일 나올 때도 있습니다. 페이지를 새로 고치면 최신 버전을 받을 수 있습니다.',
        back: '**돌아가기** {webApp}을 여세요. 베타에서 그린 그림을 보관하려면 베타에서 사본을 저장한 다음 웹 앱에서 여세요.'
      },
      android: {
        title: 'Android',
        steps: [
          '휴대전화나 태블릿에서 쓰는 계정으로 {join}하세요.',
          '{listing}를 열고 **업데이트** 또는 **설치**를 탭하세요. 그 뒤로는 Google Play가 새 베타를 설치합니다.'
        ],
        join: 'Google Play 테스트에 참여',
        listing: 'Google Play의 {appName}',
        noUpdate: '**아직 업데이트가 없나요?** 같은 계정으로 참여했는지 확인하세요. Google이 새 베타를 검토하는 동안에는 나타나기까지 몇 시간이 걸릴 수 있습니다. APK가 더 최신일 때가 많습니다.',
        apk: 'APK는 Google Play 버전 위에 설치되며 그림도 그대로 남습니다. {apkPage}에서 내려받은 다음 여세요. Android에서 묻는다면 브라우저가 앱을 설치하도록 허용하세요. APK는 자동으로 업데이트되지 않습니다. 새 버전은 같은 페이지에서 매번 내려받거나 Obtainium을 사용하세요.',
        apkPage: 'APK 페이지',
        obtainium: '{add}. 링크가 열리지 않으면 Obtainium에 이 주소를 추가하세요.',
        add: 'Obtainium에 {appName} 추가',
        back: '**돌아가기** Google Play의 {appName} 페이지에서 베타 테스트를 그만두세요. Google Play에 다음 정식 버전이 나올 때까지 앱을 그대로 두었다가 업데이트하세요. Android에서는 베타 위에 이전 버전을 설치할 수 없습니다. 지금 바로 바꾸려면 그림을 백업한 다음, {appName}를 제거하고 Google Play에서 다시 설치하세요. 제거하면 앱 안에 저장된 그림이 삭제됩니다.'
      },
      apple: {
        title: 'iPhone, iPad 및 Mac',
        steps: [
          '사용할 기기에서 {invitation}를 여세요. TestFlight가 없으면 App Store에서 설치한 다음 초대를 다시 여세요.',
          '초대를 수락한 다음 베타를 설치하세요.'
        ],
        invitation: 'TestFlight 초대',
        updates: '**업데이트** TestFlight에서 자동 업데이트가 켜져 있으면 새 베타가 설치됩니다. 각 베타는 90일이 지나면 작동하지 않으니 그 전에 업데이트하세요.',
        back: '**돌아가기** TestFlight에서 {appName}를 열고 테스트를 중단하세요. 그런 다음 {appStore}에서 {appName}를 설치하세요.'
      },
      linux: {
        title: 'Linux',
        install: 'GNOME Software나 KDE Discover에서 {flatpak}을 열거나, 터미널에서 설치하세요.',
        flatpak: '베타 Flatpak',
        shared: '베타는 정식 버전과 나란히 설치되며 같은 그림을 사용합니다. 앱 메뉴에서는 마지막으로 설치한 버전이 열립니다. 업데이트는 소프트웨어 센터에서 합니다.',
        back: '**돌아가기** 앱 메뉴에서 다시 정식 버전이 열리게 하려면 다음 명령을 실행하세요.',
        remove: '베타를 제거하려면 다음 명령을 실행하세요.'
      },
      feedback: {
        title: '문제 신고',
        text: '{report}. 사용한 기기와 버전, 문제가 생기기 직전에 무엇을 했는지 적어 주세요.',
        report: 'GitHub에서 신고하세요'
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
