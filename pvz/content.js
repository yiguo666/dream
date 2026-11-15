/* =====================================================================
   PVZ 系列 · 内容真身
   ---------------------------------------------------------------------
   ★ 以后补内容只改这一份，不要再去改 *.html。
     · 加一条功能      → 往对应页 sections 里 type:'features' 的 items 加一项
     · 加一个新板块    → 往 sections 数组插一项（顺序就是页面上下顺序）
     · 改标题 / 文案   → 改这里的字符串
     · 加常见问题      → 插 { type:'faq', id:'faq', title:'常见问题', items:[{q,a}] }
     · 加一段提示      → 插 { type:'notice', id:'...', html:'...' }
     items 为空的板块会自动不渲染，所以可以先把位置占好，内容回头再填。

   ★ 这里只放「CMS 里没有的内容」。版本、体积、下载地址、详情图集、更新说明
     仍然是 ../softwares.js 与 ../update/*.json 的唯一真身，不在本文件抄一份。
     官方群号、赞助名单仍然只读 data/*.json，也不在这里抄。

   ★ 用 const 全局变量而不是 JSON + fetch：跟主站 softwares.js 一个口径，
     双击 file:// 打开也读得到（fetch 本地 json 会被 CORS 拦）。
   ===================================================================== */

const PVZ_SITE = {

  /* ---------- 全站共用 ---------- */
  common: {
    copyRight: '© 2026 All Projects Made by Dream　|　全部功能独立原创自研',
    footLinks: [
      { label: '免责声明', action: 'disclaimer' },
      { label: '反馈联系', href: 'mailto:1771232219@qq.com' }
    ],
    friendLabel: '友情链接',
    toTop: '回到顶部',
    viewer: {
      tip: '🔍 点击图片看大图',
      empty: '还没有配置详情图集',
      broken: '图片加载失败',
      zoomIn: '＋', zoomOut: '－', reset: '还原', close: '✕',
      prev: '‹', next: '›',
      hint: '点击图片 ⇄ 原尺寸 · 滚轮缩放 · 拖拽移动 · ← → 翻页 · Esc 关闭',
      altSuffix: '界面展示'
    },
    download: {
      one: '⬇ 下载最新版',
      multi: ['⬇ 推荐通道', '📥 通道二', '📥 通道三', '📥 通道四', '📥 通道五'],
      empty: '暂无下载链接',
      sizeNote: '安装包大小：'
    },
    /* 免责声明两套口径：免费个人版（Player / 启动器）与赞助工具（编辑器） */
    legal: {
      free: {
        intro: '使用本软件即表示您已阅读、理解并同意以下条款',
        clauses: [
          '1. 本软件为 <b>免费个人版</b>，仅供学习、研究及私人娱乐使用。禁止用于任何商业目的或非法盈利活动。',
          '2. 本软件按“<b>现状</b>”提供，不附带任何明示或默示的担保。用户应自行承担使用本软件的全部风险，因使用本软件产生的任何直接或间接损失，作者概不负责。',
          '3. 用户须遵守所在国家/地区的法律法规，不得利用本软件从事任何违法或侵犯他人权益的行为。',
          '4. 本软件的著作权、商标权及其他知识产权归作者所有。未经授权，不得对软件进行修改、反编译、分发或转售。',
          '5. 如您认为本软件或其展示内容侵犯了您的合法权益，请通过下方联系方式提供详细说明，我们将在核实后依法处理。',
          '6. 作者保留随时修订本免责声明的权利，修订内容将在本页面公布，恕不单独通知。',
          '7. 本免责声明的 <b>最终解释权</b> 归作者所有。'
        ],
        contact: '📧 电子邮箱：<a href="mailto:1771232219@qq.com">1771232219@qq.com</a>　|　如有异议，欢迎联系。'
      },
      sponsor: {
        intro: '使用 PvZ 关卡编辑器即表示您已阅读、理解并同意以下条款',
        clauses: [
          '1. 本软件为 <b>一次买断工具</b>（¥30）；官方群会随机赠送<b>限时体验卡密</b>，仅供短期体验。激活码仅限本人使用，请勿转售或共享。',
          '2. 本软件按“<b>现状</b>”提供，不附带任何明示或默示的担保。用户应自行承担使用本软件的全部风险，因使用本软件产生的任何直接或间接损失，作者概不负责。',
          '3. 用户须遵守所在国家/地区的法律法规，不得利用本软件从事任何违法或侵犯他人权益的行为。<b>您使用本软件制作的关卡内容由您本人负责</b>，与作者无关。',
          '4. 本软件的著作权、商标权及其他知识产权归作者所有。未经许可，不得对软件进行修改、反编译、分发或转售；不得绕过或破坏其凭证校验机制。',
          '5. 如您认为本软件或其展示内容侵犯了您的合法权益，请通过下方联系方式提供详细说明，我们将在核实后依法处理。',
          '6. 作者保留随时修订本免责声明的权利，修订内容将在本页面公布，恕不单独通知。',
          '7. 本免责声明的 <b>最终解释权</b> 归作者所有。'
        ],
        contact: '💬 QQ：<button type="button" class="mail-copy">点击复制</button>　|　如有异议，欢迎联系。'
      }
    }
  },

  /* ---------- 站点首页 ---------- */
  home: {
    brand: { icon: '../logo/logo_20260629192807188.png', name: 'PVZ 系列', small: '植物大战僵尸 · 原创工具', href: 'index.html' },
    nav: [
      { label: 'PVZ Player', href: 'player.html' },
      { label: '关卡编辑器', href: 'editor.html' },
      { label: '兼容启动器', href: 'launcher.html' },
      { label: '主站 ↗', href: '../index.html', away: true }
    ],
    hero: {
      badge: '🌟 全 Windows 兼容 · 独立原创自研',
      title: '神奇的道具，把<span class="hl">植物大战僵尸</span><br>玩成你自己的样子',
      desc: '这里是 Dream 站长做的 PVZ Player 系列工具，还有一片由支持者组成的花田。'
    },
    /* 三条产品行：版本 / 体积 / 平台由 softwares.js 按 pid 现填，这里不写死 */
    products: [
      {
        pid: 'P733', href: 'player.html', theme: 'green',
        icon: '../logo/logo_20260629192807188.png', alt: 'PVZ Player',
        name: 'PVZ Player', cat: '体验增强 · 含畅玩机',
        desc: '1.0.0.1051 官方版与 1.2.0.1073 年度版（加强）现在都支持。游戏存档管理、百变衣柜、自制关卡畅玩机、充能花田，加上阵营工坊、特殊关卡传送带、禅境花园管家、戴夫商店——都在一个窗口里。',
        tag: '最新', live: '持续更新 · 支持 Win 7 – 11'
      },
      {
        pid: '650379', href: 'editor.html', theme: 'amber',
        icon: '../logo/logo_20261007132938331.png', alt: 'PvZ 关卡编辑器',
        name: 'PvZ 关卡编辑器', cat: '关卡设计 · 无限创意',
        desc: '拉波次、选地形、配出怪、改规则，设计完直接写进游戏。¥30 一次买断、架构公开透明，长期维护更新；加群还会随机送限时体验卡密。',
        tag: '最新', live: '持续更新 · 支持 Win 7 – 11'
      },
      {
        pid: '982702', href: 'launcher.html', theme: 'sky',
        icon: '../logo/logo_20261031143510848.png', alt: 'PvZ · 兼容启动器',
        name: 'PvZ · 兼容启动器', cat: '启动器 · 免安装',
        desc: '窗口卡在角落、全屏发糊？它一键接手：原版窗口居中，或交给 dgVoodoo 2 铺满屏幕。Alt+M 缩下去，Ctrl+Alt+Q 随时退出，不改 exe、不碰存档。',
        tag: '配套', live: '免安装 · 自动识别游戏目录'
      }
    ],
    railLabels: { version: '版本', size: '体积', env: '平台', defaultEnv: 'Win 7 – 11', btn: '查看详情 →' },
    games: {
      title: '原版游戏资源', sub: 'Dream专享纯净版', icon: 'game-icon.png',
      desc: 'PVZ Player 与关卡编辑器都跑在游戏本体上。1.0.0.1051 官方版完整支持，1.2.0.1073 年度版（加强）现在也已兼容。下面两个原版分享盘，挑一个下载即可（分享盘资源，仅供个人单机体验）。',
      btn: '夸克下载 →',
      rows: [
        { name: '植物大战僵尸 · 原版', ver: '1.0.0.1051', url: 'https://pan.quark.cn/s/24b63c0868af' },
        { name: '植物大战僵尸 · 年度版（加强）', ver: '1.2.0.1073', url: 'https://pan.quark.cn/s/54d90928a7fc' }
      ]
    },
    charge: {
      href: 'charge.html', icon: '🌱',
      title: '项目充能 · <span class="hl">一片花田</span>',
      desc: '每一次充能，都是给这片花田添一株。随机看到其中一部分，搜索能找到你自己的那一株。来看看这片花田吧。',
      btn: '进入花田 →'
    },
    footGroup: '仅供单机娱乐 · 全部功能独立原创自研',
    copyright: '© 2026 Designed by <strong>Dream</strong>. All Rights Reserved.'
  },

  /* ---------- 三个产品详情页 ----------
     sections 数组 = 页面从上到下的顺序。每项的 id 就是导航锚点，别随便改（导航按它跳）。 */
  products: {

    player: {
      pid: 'P733', theme: 'green', legal: 'free',
      brand: { icon: '../logo/logo_20260629192807188.png', name: 'PvZ Player 官方主页', href: 'index.html' },
      nav: [
        { label: '日志', href: '#release' }, { label: '功能', href: '#features' },
        { label: '预览', href: '#preview' }, { label: '下载', href: '#download' }
      ],
      hero: {
        badge: '全 Windows 系统兼容', dot: true,
        title: '让经典<span class="hl-sun">植物大战僵尸</span><br>焕发<span class="hl-main">全新生命力</span>',
        desc: '完全免费 · 长期更新 · 原版与年度版均已兼容',
        buttons: [
          { label: '⬇ 立即下载', href: '#download', primary: true },
          { label: '✨ 了解功能', href: '#features' }
        ]
      },
      stats: [
        { value: '全 Windows', label: '系统兼容' },
        { value: 'v1.6.7', label: '当前版本', from: 'version', prefix: '' },
        { value: '50+', label: '支持关卡' },
        { value: '0 广告', label: '纯净体验' }
      ],
      sections: [
        { type: 'release', id: 'release', title: '更新日志', sub: '最近一次更新的内容' },
        {
          type: 'features', id: 'features', title: '核心功能',
          sub: '每一项都为了让你的 PvZ 体验更顺畅',
          items: [
            { icon: '🎮', title: '年度版兼容', desc: '除了 1.0.0.1051 官方版，1.2.0.1073 年度版（加强）现在也已支持。两个版本都能用，切换不用改设置。' },
            { icon: '💾', title: '游戏存档管理', desc: '一键备份、恢复与迁移存档，多套进度随心切换，再也不怕丢档。' },
            { icon: '👗', title: '百变衣柜', desc: '皮肤与资源替换，给植物和场景换上新装。自由搭配造型，打造独一无二的花园。' },
            { icon: '🕹️', title: '自制关卡畅玩机', desc: '拿到分享码粘进去就能开打，别人做好的关卡直接玩，不用自己导入文件。' },
            { icon: '🌻', title: '充能花田', desc: '支持者的名字会进花田，也会出现在客户端榜单里，随时搜得到自己那一株。' },
            { icon: '☀️', title: '阵营工坊', desc: '随机生成或自定义编辑植物阵容，打造专属开局配置，想用哪套由你说了算。' },
            { icon: '🚚', title: '特殊关卡传送带', desc: '特殊关卡定制专属控制台，编排传送带上的植物卡片，把难关变成你的主场。' },
            { icon: '🌱', title: '禅境花园管家', desc: '一键打理后花园的植物、锁定稀有品种，禅意满满的一天。' },
            { icon: '🛒', title: '戴夫商店', desc: '稀有道具、限定卡牌与专属增益应有尽有，逛一逛给草坪添点新花样。' }
          ]
        },
        { type: 'gallery', id: 'preview', title: '界面展示', sub: '1.6.7 最新版 · 各功能实机界面', caption: 'PvZ Player - 阵营工坊' },
        {
          type: 'download', id: 'download', title: '🚀 立即开始',
          desc: '下载 PvZ Player，重新体验经典塔防的乐趣',
          note: '支持全部 Windows 系统 · 需要已安装植物大战僵尸原版 · 完全免费',
          sizeNoteTail: '原版 / 年度版均已兼容 · 完全免费', descFromDescription: true
        }
      ]
    },

    editor: {
      pid: '650379', theme: 'amber', legal: 'sponsor',
      brand: { icon: '../logo/logo_20261007132938331.png', name: 'PvZ 关卡编辑器 官方主页', href: 'index.html' },
      nav: [
        { label: '预览', href: '#preview' }, { label: '功能', href: '#features' },
        { label: '授权', href: '#license' }, { label: '日志', href: '#release' },
        { label: '下载', href: '#download' }
      ],
      hero: {
        badge: '一次买断 · 架构公开透明 · 长期维护更新', dot: true,
        title: '把关卡设计<span class="hl-main">握在自己手里</span><br>从草坪到出怪<span class="hl-sun">全部自定义</span>',
        desc: 'PvZ 关卡编辑器是植物大战僵尸的关卡制作工具。出怪编排、草坪地形、选卡与阳光——设计完导出成一张图片，发给朋友双击就能玩。一次买断，架构公开透明。',
        buttons: [{ label: '⬇ 立即下载', href: '#download', primary: true }]
      },
      stats: [
        { value: '全 Windows', label: '系统兼容' },
        { value: 'v2.0.0', label: '当前版本', from: 'version', prefix: '' },
        { value: '1 张图', label: '就是完整关卡' },
        { value: '持续更新', label: '功能一直在加' }
      ],
      sections: [
        { type: 'gallery', id: 'preview', title: '界面预览', sub: '左侧编排，右侧预览，所见即所得', caption: 'PvZ 关卡编辑器' },
        {
          type: 'features', id: 'features', title: '核心功能',
          sub: '从出怪到地形，一关的每一处都由你决定',
          items: [
            { icon: '🧟', title: '出怪编排', desc: '逐波设定僵尸种类、数量与出场时机，旗帜波、无尽模式、后期强度曲线都能单独调。' },
            { icon: '🌱', title: '草坪与地形', desc: '白天黑夜、前院泳池、屋顶、浓雾——地图类型与障碍自由搭配，还能加墓碑和矿车。' },
            { icon: '🃏', title: '选卡与阳光', desc: '指定开局卡槽、初始阳光，想锁哪张卡就锁哪张。难度是自己写出来的。' },
            { icon: '🎰', title: '特殊关卡', desc: '传送带、宝石迷阵、罐子、老虎机……小游戏规则一样能编，还能改推车与卡槽。' },
            { icon: '🔍', title: '设计体检', desc: '动手前先逐项检查：出怪强度是否失控、卡槽能不能打出、有没有配错的地图组合。' },
            { icon: '🖼️', title: '一张图就是关卡', desc: '导出成一张能正常显示的图片，里面藏着完整关卡数据。发给朋友，双击即玩。' }
          ]
        },
        {
          type: 'license', id: 'license', title: '授权说明',
          sub: '一次买断，架构公开透明，长期维护更新；加入官方群还会随机送出限时体验卡密，可以先试再决定。',
          introCards: [
            { icon: '🎫', title: '怎么获取', html: '编辑器为<b>一次买断</b>工具，架构公开透明、长期维护更新。获取方式：<button type="button" class="mail-copy">点击复制 QQ</button> 联系作者。' },
            { icon: '🔑', title: '下载后激活', html: '解压后双击 <b>PvZLevelEditor.exe</b>，按窗口提示填入激活码即可。激活后状态栏会显示<b>长期有效</b>。' },
            { icon: '🌱', title: '先试再决定', html: '加入官方群会<b>随机送出限时体验卡密</b>，可以先试再决定。体验卡仅供短期体验。' }
          ],
          plansTitle: '🎫 授权档位',
          plans: [
            { name: '完整版', was: '', now: '¥30', days: '一次买断 · 长期维护更新' }
          ],
          planNote: '软件架构与关卡数据的组织方式<b>公开透明</b>，不搞黑箱；版本<b>长期维护更新</b>。限时体验卡密只是先试后买的通道。',
          perksTitle: '关于授权',
          perks: [
            '<b>架构公开透明 · 长期维护</b>　关卡怎么编、数据怎么组织、各模块负责什么，都会讲明白；版本长期维护更新。',
            '<b>加群交流</b>　想法、问题、反馈都可以在官方群交流，群内还会随机送限时体验卡密。官方群：<b class="grp-num" id="grpNum">……</b> <button type="button" class="group-copy" id="grpCopy" hidden>点击复制群号</button>'
          ]
        },
        { type: 'release', id: 'release', title: '更新日志', sub: '编辑器一直在更新迭代，新功能与问题修复都会同步到这里' },
        {
          type: 'download', id: 'download', title: '🚀 立即开始',
          desc: '下载 PvZ 关卡编辑器，开始设计你自己的关卡',
          note: '支持全部 Windows 系统 · 需要已安装植物大战僵尸原版 · 需 .NET 8 桌面运行时',
          /* 编辑器是赞助工具，尾句跟另外两页不同；也不拿 description 末行覆盖这句手写说明 */
          sizeNoteTail: '需 .NET 8 桌面运行时', descFromDescription: false
        }
      ]
    },

    launcher: {
      pid: '982702', theme: 'sky', legal: 'free',
      brand: { icon: '../logo/logo_20261031143510848.png', name: 'PvZ 兼容启动器', href: 'index.html' },
      nav: [
        { label: '功能', href: '#features' }, { label: '预览', href: '#preview' },
        { label: '下载', href: '#download' }
      ],
      hero: {
        badge: '需要植物大战僵尸 1.0.0.1051', dot: true,
        title: '双击就进游戏<br><span class="hl-main">窗口、分辨率都摆好</span>',
        desc: '不改 exe，不碰存档，关掉就恢复原样',
        buttons: [{ label: '⬇ 立即下载', href: '#download', primary: true }]
      },
      stats: [
        { value: '—', label: '当前版本', from: 'version', prefix: 'v' },
        { value: '—', label: '安装包大小', from: 'size' },
        { value: 'Win 7 – 11', label: '系统' },
        { value: '免安装', label: '单文件' }
      ],
      sections: [
        { type: 'release', id: 'release', title: '更新日志', sub: '最近一次更新的内容' },
        {
          type: 'features', id: 'features', title: '它做三件事',
          sub: '都在启动这一步，进了游戏就不插手',
          items: [
            { icon: '🖱️', title: '双击就启动', desc: '自动找到游戏目录，不用每次翻文件夹。找不到可以手动指一次，下次记住。' },
            { icon: '🖥️', title: '窗口摆正', desc: '默认按原版的 800×600 去掉标题栏、居中显示。想铺满屏就交给 dgVoodoo 2 拉伸，显示器分辨率不用改。' },
            { icon: '⚡', title: '两个快捷键', desc: 'Alt+M 把游戏缩到任务栏，Ctrl+Alt+Q 直接关掉。卡住的时候不用去任务管理器找进程。' }
          ]
        },
        { type: 'gallery', id: 'preview', title: '界面', sub: '两个窗口：启动用主界面，调兼容模式用另一个', caption: 'PvZ · 兼容启动器 - 界面展示' },
        {
          type: 'download', id: 'download', title: '🚀 立即开始',
          desc: '解压就能用，不需要安装',
          note: '支持全部 Windows 系统 · 需要已安装植物大战僵尸 1.0.0.1051 · 完全免费',
          sizeNoteTail: '完全免费', descFromDescription: true
        }
      ]
    }
  },

  /* ---------- 花田页 ----------
     数据只从 data/patrons.json 与 data/groups.json 来，这里只放界面文案。 */
  charge: {
    noData: '花田数据没加载到，稍后刷新看看。',
    noGroup: '官方群号还没同步，稍后刷新看看。',
    groupLabel: '官方群：',
    groupCopied: '已复制',
    groupFallback: '群号：',
    groupTip: '（点一下复制群号）',
    groupTip2: '（回游戏/群里粘贴就好）',
    found: '名单里找到了 ',
    foundUnit: ' 位',
    notFound: '花田里暂时没见着这个名字',
    shortList: '只列真正进了花田的人',
    newSprout: '新芽：第一次上墙 30 天内',
    periodPrefix: '第 ', periodSuffix: ' 期',
    timesPrefix: '共 ', timesSuffix: ' 次',
    giftPrefix: '赠予 · ',
    metaPrefix: '当前第 ', metaMid: ' 期 · ', metaUpdated: '更新于 ', metaTail: ' · 名单只增不减',
    kickerPrefix: '全部记录 · 更新于 ',
    tiers: [
      { key: 'year', name: '年卡', price: '¥88', color: '#F5C66B' },
      { key: 'season', name: '季卡', price: '¥25', color: '#8FD8CE' },
      { key: 'month', name: '月卡', price: '¥10', color: '#A8D96A' }
    ]
  }
};
