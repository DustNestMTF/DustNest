// ui.js - 核心页面渲染
(function (window) {
    "use strict";

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = text;
        return node;
    }

    function renderHeader(data) {
        var header = el("header", "header");
        var avatarWrap = el("div", "avatar");
        if (data.avatar) {
            var img = document.createElement("img");
            img.src = data.avatar;
            img.alt = data.name;
            avatarWrap.appendChild(img);
        }
        header.appendChild(avatarWrap);

        var textWrap = el("div", "header-text");
        textWrap.appendChild(el("h1", "", data.name));
        textWrap.appendChild(el("div", "tagline", data.tagline));
        textWrap.appendChild(el("p", "bio", data.bio));
        header.appendChild(textWrap);
        return header;
    }

    function renderSocial(data) {
        var nav = el("nav", "social");
        data.social.forEach(function (item) {
            var a = el("a", "", item.label);
            a.href = item.href;
            a.target = "_blank";
            a.rel = "noopener";
            nav.appendChild(a);
        });
        return nav;
    }

    function renderPosts(data) {
        var section = el("section", "section");

        var outerHeader = el("button", "post-category post-category-main");
        outerHeader.type = "button";
        outerHeader.appendChild(el("span", "cat-name", "我的经历及碎碎念"));
        var outerArrow = el("span", "cat-arrow", "▸"); 
        outerHeader.appendChild(outerArrow);

        var list = el("div", "post-list");
        list.style.display = "none";

        data.posts.forEach(function (group) {
            var groupEl = el("div", "post-group");
            var header = el("button", "post-category");
            header.type = "button";
            header.appendChild(el("span", "cat-name", group.category));
            var arrow = el("span", "cat-arrow", group.collapsed === false ? "▾" : "▸");
            header.appendChild(arrow);

            var body = el("div", "post-group-body");
            body.style.display = group.collapsed === false ? "block" : "none";

            var itemBlocks = [];
            group.items.forEach(function (post) {
                var article = el("div", "post-article");
                var titleRow = el("div", "post-article-title");
                titleRow.appendChild(el("span", "title", post.title || "（无标题）"));
                titleRow.appendChild(el("span", "date", post.date || ""));
                article.appendChild(titleRow);

                var content = el("div", "post-content", "加载中…");
                article.appendChild(content);
                body.appendChild(article);
                itemBlocks.push({ el: content, file: post.file, loaded: false });
            });

            header.addEventListener("click", function () {
                var isOpen = body.style.display !== "none";
                body.style.display = isOpen ? "none" : "block";
                arrow.textContent = isOpen ? "▸" : "▾";
                
                if (!isOpen) {
                    itemBlocks.forEach(function (item) {
                        if (item.loaded) return;
                        fetch(item.file)
                            .then(function (res) { return res.text(); })
                            .then(function (text) {
                                item.el.textContent = text;
                                item.loaded = true;
                            })
                            .catch(function () {
                                item.el.textContent = "内容加载失败：" + item.file;
                            });
                    });
                }
            });

            groupEl.appendChild(header);
            groupEl.appendChild(body);
            list.appendChild(groupEl);
        });

        outerHeader.addEventListener("click", function () {
            var isOpen = list.style.display !== "none";
            list.style.display = isOpen ? "none" : "block";
            outerArrow.textContent = isOpen ? "▸" : "▾";
        });

        section.appendChild(outerHeader);
        section.appendChild(list);
        return section;
    }
        // ============================================================
        // 随机语录模块
        // ============================================================
         // 从 JSON 文件读取语录
    function loadQuotes() {
        return fetch("./data/quotes.json", {
            cache: "no-store"
        })
        .then(function (response) {
            if (!response.ok) {
                throw new Error("语录文件读取失败：" + response.status);
            }

            return response.json();
        })
        .then(function (data) {
            if (!data || !Array.isArray(data.quotes)) {
                throw new Error("语录文件格式错误");
            }

            // 过滤空内容
            return data.quotes.filter(function (quote) {
                return typeof quote === "string" && quote.trim().length > 0;
            });
        });
    }

    // 创建随机语录区域
    function renderRandomQuote() {
        var section = el("section", "random-quote");

        // 标题
        section.appendChild(
            el("div", "quote-label", "✦ 星空下的独白")
        );

        // 语录正文
        var quoteText = el("p", "quote-text", "正在寻找一颗星星……");
        section.appendChild(quoteText);

        // 来源
        section.appendChild(
            el("div", "quote-footer", "— 夏末尘息")
        );

        // 异步读取语录，不影响首页其他内容加载
        loadQuotes()
            .then(function (quotes) {
                if (quotes.length === 0) {
                    quoteText.textContent = "暂时还没有收录语录。";
                    return;
                }

                // 随机选择一句
                var randomIndex = Math.floor(Math.random() * quotes.length);
                quoteText.textContent = quotes[randomIndex];
            })
            .catch(function (error) {
                console.error("随机语录加载失败：", error);
                quoteText.textContent = "语录暂时无法加载。";
            });

        return section;
    }

    // ============================================================
    // 正在开发的项目模块 (异步加载 JSON)
    // ============================================================
    function renderProjects() {
        var section = el("section", "projects-module");
        // 默认先隐藏，等数据加载成功后再显示
        section.style.display = "none";
        
        // 模块标题
        section.appendChild(el("div", "quote-label", "✦ Building in Progress"));
        
        var list = el("div", "project-list");
        section.appendChild(list);
        
        // 异步请求 JSON 数据
        fetch("./data/projects.json", { cache: "no-store" })
            .then(function (response) {
                if (!response.ok) throw new Error("网络错误");
                return response.json();
            })
            .then(function (data) {
                if (!data || !data.projects || data.projects.length === 0) return;
                
                // 遍历生成 DOM
                data.projects.forEach(function (proj) {
                    var item = el("div", "project-item");
                    
                    var header = el("div", "project-header");
                    var titleLink = el("a", "project-name", proj.name);
                    titleLink.href = proj.link || "#";
                    if (proj.link && proj.link !== "#") titleLink.target = "_blank";
                    
                    header.appendChild(titleLink);
                    
                    if (proj.status) {
                        var statusTag = el("span", "project-status status-" + proj.status.toLowerCase(), proj.status);
                        header.appendChild(statusTag);
                    }
                    
                    item.appendChild(header);
                    
                    if (proj.desc) {
                        item.appendChild(el("div", "project-desc", proj.desc));
                    }
                    
                    list.appendChild(item);
                });
                
                // 数据填充完毕，显示模块
                section.style.display = "block";
            })
            .catch(function (error) {
                console.error("项目数据加载失败：", error);
                // 如果加载失败，就彻底移除这个模块
                section.remove();
            });
            
        return section;
    }

        function renderFooter(data) {
        var footer = el("footer", "footer");
        
        // 左侧：版权信息
        var leftWrap = el("div", "footer-left");
        leftWrap.appendChild(el("span", "", data.footer.copyright));
        
        // 右侧：开发者 + GitHub 链接
        var links = el("div", "footer-links");
        
        // 1. 渲染原有的“开发者”链接（从 data.footer.links 数组中读取）
        data.footer.links.forEach(function (item) {
            var a = el("a", "", item.label);
            a.href = item.href;
            links.appendChild(a);
        });

        // 2. 新增：GitHub 开源仓库链接
        var githubLink = el("a", "footer-github-link");
        // 把下面的地址换成你真实的 GitHub 仓库地址
        githubLink.href = "https://github.com/DustNestMTF/DustNest"; 
        githubLink.target = "_blank";
        githubLink.rel = "noopener";
        githubLink.innerHTML = '<i class="fab fa-github"></i> 项目地址';
        links.appendChild(githubLink);

        footer.appendChild(leftWrap);
        footer.appendChild(links);

        return footer;
    }

    // 导出渲染入口
    window.BlogUI = {
        renderAll: function (data) {
            var root = document.getElementById("root");
            if (!root) return;

            root.className = "root";
            root.appendChild(renderHeader(data));
            root.appendChild(renderSocial(data));
            root.appendChild(el("hr", "divider"));
            root.appendChild(renderPosts(data));
            // 随机一言
            var randomQuote = renderRandomQuote(data);

            if (randomQuote) {
                root.appendChild(randomQuote);
            }
            // 正在开发的项目模块
             var projectsSection = renderProjects();
            if (projectsSection) {
                root.appendChild(projectsSection);
            }
            
            // 解耦核心：如果留言板模块存在，就挂载它，不存在就忽略
            if (window.CommentsModule && typeof window.CommentsModule.render === "function") {
                root.appendChild(window.CommentsModule.render());
            }
            root.appendChild(renderFooter(data));
        }
    };
})(window);