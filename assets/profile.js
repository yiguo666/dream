


const DREAM_PROFILE = {

    

    name: "Dream",
    

    alias: "主页世界",
    

    tagline: "这是我的第四维度",

    

    avatar: "logo/dlam.webp",
    avatarAlt: "Dream",

    

    

    avatars: [
        { src: "logo/dlam.webp", title: "元气满满" }
    ],

    

    skillsCloud: [
        { text: "C# / .NET",   weight: 5, size: 1.45, offset: 0 },
        { text: "内存逆向",     weight: 4, size: 1.28, offset: 2 },
        { text: "WPF",         weight: 4, size: 1.24, offset: -2 },
        { text: "静态反汇编",   weight: 3, size: 1.10, offset: 1 },
        { text: "桌面工具",     weight: 3, size: 1.06, offset: -1 },
        { text: "独立开发",     weight: 3, size: 1.02, offset: 2 },
        { text: "前端",        weight: 2, size: 0.94, offset: -2 },
        { text: "游戏模组",     weight: 2, size: 0.92, offset: 1 }
    ],

    

    skills: [
        { group: "开发",  items: ["C# / .NET", "WPF", "前端"] },
        { group: "逆向",  items: ["内存逆向", "静态反汇编"] },
        { group: "兴趣",  items: ["游戏模组", "桌面工具", "独立开发"] }
    ],

    

    socialFallback: [
        { platform: "bilibili", name: "B站",  icon: "📺", url: "https://space.bilibili.com/2027317299", action: "link" },
        { platform: "email",    name: "邮箱", icon: "✉️", url: "1771232219@qq.com", action: "copy" },
        { platform: "qq",       name: "QQ",   icon: "🐧", url: "1771232219",        action: "copy" }
    ],

    

    homeSections: {
        worksWall:  true,   

        resourceArea: true, 

        milestones: true    

    }
};
