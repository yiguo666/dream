/* =====================================================================
   Dream 产品门户 · 内容真身
   ---------------------------------------------------------------------
   ★ 页面文案只改这一份，不改 HTML 门牌。
   ★ 版本 / 体积 / 平台 / 下载地址 / 更新说明 → softwares.js 唯一真身
   ★ 套餐价格 / 权益 / 下单按钮 → promo.json 唯一真身
   ★ 文案口径：只讲产品能力、规格参数与使用结果，不写创作过程与作者叙事。
   ===================================================================== */

const PORTAL_SITE = {

  common: {
    copyRight: '© 2026 Dream 的空间　|　工具、产品与增值服务',
    friendLabel: '友情链接',
    toTop: '回到顶部',
    footLinks: [
      { label: '反馈联系', href: 'mailto:1771232219@qq.com' }
    ],
    download: {
      one: '⬇ 下载最新版',
      multi: ['⬇ 推荐通道', '📥 通道二', '📥 通道三'],
      empty: '暂无下载链接',
      sizeNote: '安装包大小：'
    },
    legal: {
      free: {
        intro: '使用本软件即表示您已阅读、理解并同意以下条款',
        clauses: [
          '1. 本软件为 <b>免费个人版</b>，仅供学习、研究及私人娱乐使用，禁止用于商业目的或非法盈利活动。',
          '2. 本软件按“<b>现状</b>”提供，不附带任何明示或默示的担保。用户应自行承担使用本软件的全部风险。',
          '3. 用户须遵守所在国家/地区的法律法规，不得利用本软件从事违法或侵犯他人权益的行为。',
          '4. 本软件的著作权、商标权及其他知识产权归权利方所有。未经授权，不得修改、反编译、分发或转售。',
          '5. 如您认为本软件或其展示内容侵犯了您的合法权益，请通过下方联系方式提供详细说明，我们将核实后依法处理。',
          '6. 权利方保留随时修订本免责声明的权利，修订内容将在本页面公布，恕不单独通知。',
          '7. 本免责声明的 <b>最终解释权</b> 归运营方所有。'
        ],
        contact: '📧 电子邮箱：<a href="mailto:1771232219@qq.com">1771232219@qq.com</a>　|　如有异议，欢迎联系。'
      },
      paid: {
        intro: '购买增值服务即表示您已阅读、理解并同意以下条款',
        clauses: [
          '1. 本网站提供的增值服务为<b>虚拟商品</b>，一经开通原则上不支持退款，请下单前确认权益内容。',
          '2. 套餐为<b>账号/存档增值</b>，不涉及游戏本体的所有权转移；请遵守游戏官方的用户协议。',
          '3. 套餐 <b>24 小时自助下单</b>；买两个及以上可联系群主走礼包价，优惠更多。',
          '4. 卡密、账号等信息仅限本人使用，请勿转售、共享或用于任何违法用途。',
          '5. 用户须遵守所在国家/地区的法律法规，因使用本服务产生的任何直接或间接损失，运营方概不负责。',
          '6. 运营方保留随时修订本免责声明的权利，修订内容将在本页面公布。',
          '7. 本免责声明的 <b>最终解释权</b> 归运营方所有。'
        ],
        contact: '📧 电子邮箱：<a href="mailto:1771232219@qq.com">1771232219@qq.com</a>　|　下单问题请先联系群主。'
      }
    }
  },

  /* ---------------- 首页（产品门户） ---------------- */
  home: {
    brand: { icon: 'logo/dream-mark-original.png', name: 'ream', small: '主页世界', word: true, href: 'index.html' },
    crumb: [ { label: '首页', href: 'index.html' }, { label: '我的空间' } ],
    hero: {
      badge: '实用工具 · 免费下载',
      title: '<span class="hl">下载即开、功能到位。</span>',
      desc: '游戏与常用工具都在这里，持续更新、自助下单。'
    },
    products: [
      {
        pid: 'P900', href: 'gamebox.html', theme: 'sky',
        icon: 'logo/logo_20261126214629000.png', alt: '畅玩游戏盒',
        name: '畅玩游戏盒', cat: '网页游戏平台 · 免费',
        desc: '4399 页游与经典单机都在里面，可多开、窗口自适应。',
        tag: '主力产品', live: '超多网页小游戏'
      },
      {
        pid: '180003', href: 'dreamhelper.html', theme: 'purple',
        icon: 'logo/logo_20261130152922737.png', alt: '梦想助手',
        name: '梦想助手', cat: '造梦辅助工具 · 免费',
        desc: '造梦 1 到 4 都能用，存档、装备、刷图一个软件全搞定，日常功能不要钱。',
        tag: '主力产品', live: '全系列覆盖'
      },
      {
        pid: 'P733', href: 'pvz/player.html', theme: 'green',
        icon: 'logo/logo_20260629192807188.png', alt: 'PVZ Player',
        name: 'PVZ Player', cat: '游戏增强工具 · 免费',
        desc: '原版和年度版都能玩，还能自己配阵容、玩自制关卡，50 多关随你挑。',
        tag: '主力产品', live: '50+ 支持关卡 · 持续更新'
      }
    ],
    railLabels: { version: '版本', size: '体积', env: '平台', defaultEnv: 'Win 7 – 11', btn: '查看能力 →' },
    promoBanner: {
      href: 'promo.html',
      title: '增值服务 · <span class="hl">24 小时自助下单</span>',
      desc: '至尊黑金卡、造梦3微端黑卡、功能编辑器、号源管家、造梦4刷图月卡 —— 5 档权益公开透明，24 小时自助下单，多买可找群主拿礼包优惠。',
      btn: '查看全部套餐 →'
    },
    offers: {
      title: '增值服务',
      btn: '查看全部套餐 →'
    },
    others: {
      title: '实用工具',
      href: '#others',
      btn: ''
    },
    footGroup: '产品支持 / 授权说明 / 意见反馈',
    copyright: '© 2026 Dream 的空间. All Rights Reserved.'
  },

  /* ---------------- 产品详情页 ---------------- */
  products: {

    gamebox: {
      pid: 'P900', theme: 'sky', legal: 'free',
      brand: { icon: 'logo/logo_20261126214629000.png', name: '畅玩游戏盒', href: 'index.html' },
      crumb: [ { label: '首页', href: 'index.html' }, { label: '畅玩游戏盒' } ],
      hero: {
        badge: '免费下载 · 双击就玩', dot: true,
        title: '超多小游戏，<br><span class="hl-main">一个窗口全装下</span>',
        desc: '双击就能玩 · 同款能多开 · Win 7 到 Win 11 都能用',
        buttons: [
          { label: '⬇ 立即下载', href: '#download', primary: true },
          { label: '✨ 了解功能', href: '#features' }
        ]
      },
      stats: [
        { value: '超多', label: '网页小游戏' },
        { value: 'v1.0', label: '当前版本', from: 'version', prefix: '' },
        { value: '多窗口', label: '同款同开' },
        { value: '0 广告', label: '纯净体验' }
      ],
      sections: [
        {
          type: 'features', id: 'features', title: '核心能力',
          items: [
            { icon: '🎮', title: '超多网页小游戏', desc: '双击就玩，不用到处找网址。' },
            { icon: '📚', title: '经典单机', desc: '好玩的老游戏会一直往里加。' },
            { icon: '🪟', title: '同一个游戏开好几个', desc: '各玩各的，进度互不干扰。' },
            { icon: '📐', title: '画面自动适应窗口', desc: '怎么拉窗口都完整，不会缺一块。' },
            { icon: '🎫', title: '卡密买了就能用', desc: '24 小时都能自己下单，照着提示操作就行。' },
            { icon: '🖥️', title: '老电脑也能用', desc: 'Win 7、8、10、11 装上就能跑，不用另外装环境。' }
          ]
        },
        {
          type: 'showcase', id: 'gallery', title: '界面实拍',
          lead: {
            img: 'shots/gamebox/02-play.jpg',
            tag: '游戏内运行',
            title: '点开就在盒子里跑，不用跳浏览器',
            desc: '造梦西游这类网页游戏直接内嵌运行，顶部标签页随时切换；右下角可以刷新、甩到浏览器打开，缩放默认跟随窗口自动调整（120%），画面不糊不变形。',
            alt: '畅玩游戏盒 · 造梦西游1 在客户端内运行'
          },
          items: [
            {
              img: 'shots/gamebox/03-hall.jpg', tag: '本地单机',
              title: '网页游戏和本地单机，在同一个大厅里切换',
              desc: '切到本地游戏库就是经典单机：海盗军团抢宝藏、僵尸危机、混乱大枪战都在里面。把游戏包拖进「导入游戏包」就能加进自己的收藏，卡片右键即可管理。',
              alt: '畅玩游戏盒 · 游戏大厅本地游戏库'
            }
          ]
        },
        /* 本地游戏库板块暂行下架（2026-12-02 少主定）。
           要恢复就把下面这段加回 sections 里，位置在 specs 之前；
           数据本身还在 softwares.js，动这里不影响它。
        {
          type: 'library', id: 'games', title: '本地游戏库',
          lead: '装好盒子再下游戏包，拖进去就能开；一款一个包，想玩哪个下哪个。',
          limit: 8
        },
        */
        {
          /* 与梦想助手同序：能力 → 实拍 → 规格 → 套餐 → 更新 → 下载 */
          type: 'specs', id: 'specs', title: '规格参数',
          rows: [
            { label: '当前版本', field: 'version', prefix: 'v' },
            { label: '安装包体积', field: 'size' },
            { label: '运行环境', field: 'environment' },
            { label: '里面有什么', value: '4399 网页游戏 + 经典单机' },
            { label: '多开', value: '同一个游戏能开多个窗口，进度各算各的' },
            { label: '可选增值', value: '微端黑卡、至尊黑金卡' }
          ]
        },
        { type: 'promo', id: 'offer', title: '增值套餐 · 至尊黑金卡 / 微端黑卡', filter: ['heijinka', 'vip5'], limit: 2, variant: 'pair' },
        { type: 'release', id: 'release', title: '更新日志' },
        {
          type: 'download', id: 'download', title: '🚀 立即开始',
          desc: '下载畅玩游戏盒，畅玩超多页游和单机游戏',
          note: '支持全部 Windows 系统 · 完全免费 · 黑金卡按需选购',
          sizeNoteTail: '完全免费'
        }
      ]
    },

    dreamhelper: {
      pid: '180003', theme: 'purple', legal: 'free',
      brand: { icon: 'logo/logo_20261130152922737.png', name: '梦想助手', href: 'index.html' },
      crumb: [ { label: '首页', href: 'index.html' }, { label: '梦想助手' } ],
      hero: {
        badge: '造梦 1 到 4 · 日常免费', dot: true,
        title: '造梦 1 到 4 都能用，<br><span class="hl-main">重复的事一键搞定</span>',
        desc: '存档、装备、刷图一个软件管完 · 日常功能不收费',
        buttons: [
          { label: '⬇ 立即下载', href: '#download', primary: true },
          { label: '✨ 了解功能', href: '#features' }
        ]
      },
      stats: [
        { value: '1 / 2 / 3 / 4', label: '造梦系列' },
        { value: 'v2.6', label: '当前版本', from: 'version', prefix: '' },
        { value: '6 大板块', label: '10 个子页' },
        { value: '日常免费', label: '打开即用' }
      ],
      sections: [
        {
          type: 'features', id: 'features', title: '核心能力',
          items: [
            { icon: '🎯', title: '1 到 4 全都能用', desc: '一个软件管完四代。' },
            { icon: '💾', title: '存档编辑', desc: '属性、装备、道具、法宝全能改。' },
            { icon: '☁️', title: '存档不怕丢', desc: '自动备份，换电脑也能接着玩。' },
            { icon: '⚡', title: '造梦4 自动刷图', desc: '选好关卡交给它，你只管收东西。' },
            { icon: '🆓', title: '日常功能免费', desc: '打开即用，不收费、不强制登录。' },
            { icon: '🎫', title: '想要更多功能？', desc: '黑卡、编辑器这些随时能自己下单，用不用随你。' }
          ]
        },
        {
          type: 'showcase', id: 'gallery', title: '界面实拍',
          /* 实拍只留三张：一张游戏内总览 + 编辑 / 挂机各一张。
             装备、时装、存档的文字说明已在「核心能力」里，不再重复堆图。 */
          lead: {
            img: 'shots/dreamhelper/07-panel.jpg',
            tag: '游戏内直连',
            title: '功能面板直接叠在游戏画面上',
            desc: '点选即生效，不用切窗口。',
            alt: '梦想助手 · 造梦西游3 游戏内功能面板'
          },
          items: [
            {
              img: 'shots/dreamhelper/01-editor.jpg', tag: '功能编辑器',
              title: '角色、装备、背包一屏改',
              desc: '等级、点券、装备、道具与宠物集中在一屏。',
              alt: '梦想助手 · 功能编辑器角色状态与属性面板'
            },
            {
              img: 'shots/dreamhelper/05-farm-idle.jpg', tag: '一键挂机',
              title: '造梦西游4 选关刷图',
              desc: '选关、自动进图、拾取与掉落记录。',
              alt: '梦想助手 · 造梦西游4 一键挂机界面'
            }
          ]
        },
        {
          type: 'specs', id: 'specs', title: '规格参数',
          rows: [
            { label: '当前版本', field: 'version', prefix: 'v' },
            { label: '安装包体积', field: 'size' },
            { label: '运行环境', field: 'environment' },
            { label: '覆盖版本', value: '造梦西游 1 / 2 / 3 / 4' },
            { label: '功能有多少', value: '6 大块、10 个页面' },
            { label: '收费吗', value: '日常功能免费，增值功能自愿买' }
          ]
        },
        { type: 'promo', id: 'offer', title: '增值服务', filter: ['vip5', 'editor', 'keeper', 'zm4auto'], limit: 4 },
        { type: 'release', id: 'release', title: '更新日志' },
        {
          type: 'download', id: 'download', title: '🚀 立即开始',
          desc: '下载梦想助手，造梦 1 / 2 / 3 / 4 一起搞定',
          note: '支持全部 Windows 系统 · 日常功能完全免费 · 增值服务自愿',
          sizeNoteTail: '日常功能完全免费'
        }
      ]
    }
  },

  /* ---------------- 超值专区页 ---------------- */
  promo: {
    brand: { icon: 'logo/dream-mark-original.png', name: 'ream', small: '主页世界', word: true, href: 'index.html' },
    crumb: [ { label: '首页', href: 'index.html' }, { label: '超值专区' } ],
    hero: {
      badge: '5 档可选 · 24 小时自助下单 · 多买更划算', dot: true,
      title: '想要的功能，<span class="hl-main">价格透明公道实惠</span><br>随时自己下单，<span class="hl-sun">多买更划算</span>',
      desc: '黑金卡、微端黑卡、编辑器、号源管家、刷图月卡，想要哪个自己选。24 小时都能下单，买两个及以上建议联系群主拿礼包优惠。',
      buttons: [
        { label: '📦 查看全部套餐', href: '#packages', primary: true },
        { label: '↩ 返回首页', href: 'index.html' }
      ]
    },
    stats: [
      { value: '5 档', label: '可选套餐' },
      { value: '24h', label: '随时下单' },
      { value: '3 步', label: '怎么买' },
      { value: '¥5 起', label: '最低价格' }
    ],
    sections: [
      { type: 'promo', id: 'packages', title: '全部套餐', limit: 0 },
      { type: 'notice', id: 'howto', title: '下单说明', html: '<b>1. 选套餐自助下单</b>　24 小时随时下单，点卡片按钮进入下单页。<br><b>2. 买两个及以上更划算</b>　建议联系群主走礼包价，优惠更多（群主 QQ 1771232219）。<br><b>3. 按提示进游戏</b>　下单后按页面说明完成配置，直接使用。' }
    ],
    copyright: '© 2026 Dream 的空间. All Rights Reserved.'
  }
};
