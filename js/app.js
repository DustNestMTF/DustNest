// app.js
(function () {
    "use strict";

    // ============================================================
    // 1. 数据配置层
    // ============================================================
    var data = {
        name: "夏末尘息",
        tagline: "个人业余开发者",
        avatar: "img/DustNest.png",
        bio: "一个仍在寻找自我、渴望理解与陪伴的灵魂\n夏末之时 尘落即息",
        social: [
            { label: "GitHub", href: "https://github.com/DustNestMTF" },
            { label: "X", href: "https://x.com/Dust_Nest" },
            { label: "Telegram", href: "https://t.me/Dust_nest_MTF" },
            { label: "Telegram频道", href: "https://t.me/Dust_Nest_space" },
            { label: "QQ", href: "https://qm.qq.com/q/p6xpNlhHuE" },
            { label: "匿名信箱", href: "https://ngl.link/dust_nest" }
        ],
        posts: [
            {
                category: "自我介绍",
                collapsed: true,
                items: 
                [{
                    title: "我的一些信息",
                    date: "2026.12.4",
                    file: "posts/intro.md"
                }]
            },
            { category: "关于我", 
                collapsed: true, 
                items: 
                [{ 
                    title: "夏末尘息 一名年轻的跨性别女性（MTF）", 
                    date: "2026.6.18", 
                    file: "posts/about.md" 
                }] 
            },
            { category: "成长经历", 
                collapsed: true, 
                items: 
                [{ 
                    title: "成长的历史", 
                    date: "2015~2022", 
                    file: "posts/growth.md" 
                }] 
            },
            { category: "自我探索", 
                collapsed: true, 
                items: 
                [{ 
                    title: "性别认同", 
                    date: "2013~至今", 
                    file: "posts/gender.md" 
                }] 
            },
            { category: "情绪世界", 
                collapsed: true, 
                items: 
                [{ 
                    title: "性格与情绪", 
                    date: "2012~至今", 
                    file: "posts/emotion.md" 
                }] 
            },
            { category: "亲密关系", 
                collapsed: true, 
                items: 
                [{ 
                    title: "亲密关系的矛盾心理", 
                    date: "2021~至今", 
                    file: "posts/relationship.md" 
                }] },
            { category: "离别与哀伤", 
                collapsed: true, 
                items: 
                [{ 
                    title: "经历的离别", 
                    date: "2022~2024.9.6", 
                    file: "posts/loss.md" 
                }] 
            },
            { category: "兴趣与归属", 
                collapsed: true, 
                items: 
                [{ 
                    title: "接触的圈子", 
                    date: "2021.10~至今", 
                    file: "posts/hobby.md" 
                }] 
            },
            { category: "孤独与安全感", 
                collapsed: true, 
                items: 
                [{ 
                    title: "孤独", 
                    date: "2024~至今", 
                    file: "posts/loneliness.md" 
                }] 
            },
            { category: "理想与乌托邦", 
                collapsed: true, 
                items: 
                [{ 
                    title: "想要的世界", 
                    date: "2026", 
                    file: "posts/utopia.md" 
                }] 
            },
            { category: "未来", 
                collapsed: true, 
                items: 
                [{ 
                    title: "未来吗？", 
                    date: "2026~未来", 
                    file: "posts/future.md" 
                }] 
            },
            { category: "Ai给予的评价", 
                collapsed: true, 
                items: 
                [{ 
                    title: "来自OpenAI的评价", 
                    date: "2026", 
                    file: "posts/letter.md" 
                }] 
            },
            { category: "夏末想说的话", 
                collapsed: true, 
                items: 
                [{ 
                    title: "留言", 
                    date: "2026~至今", 
                    file: "posts/dustsay.md" 
                }] 
            }
        ],
        footer: {
            copyright: "© 2026-2027 夏末尘息",
            links: [{ label: "开发者", href: "#" }]
        }
    };

    // ============================================================
    // 2. 启动入口
    // ============================================================
    function init() {
        // 调用 ui.js 中的渲染函数，并把数据传过去
        if (window.BlogUI && window.BlogUI.renderAll) {
            window.BlogUI.renderAll(data);
        } else {
            console.error("未找到 UI 渲染模块，请检查 ui.js 是否加载。");
        }
    }

    // DOM 加载完成后启动
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();