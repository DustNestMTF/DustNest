// ui.js - 核心页面渲染
(function (window) {
    "use strict";

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = text;
        return node;
    }

        // 全局顶部提示条（Toast）
    function showToast(message, type) {
        var oldToast = document.querySelector(".toast-message");
        if (oldToast) oldToast.remove();

        var toast = el("div", "toast-message", message);
        
        // 根据类型设置颜色
        if (type === "success") {
            toast.style.backgroundColor = "#22c55e"; // 绿色
        } else if (type === "error") {
            toast.style.backgroundColor = "#ef4444"; // 红色
        } else {
            toast.style.backgroundColor = "#333";    // 默认深灰
        }
        
        document.body.appendChild(toast);

        // 延迟一下触发 CSS 动画
        setTimeout(function () { toast.classList.add("show"); }, 10);
        
        // 3秒后消失
        setTimeout(function () {
            toast.classList.remove("show");
            setTimeout(function () { toast.remove(); }, 300);
        }, 3000);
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

            function renderRandomQuote() {
        var section = el("section", "random-quote");

        // 顶部标题栏
        var labelWrap = el("div", "quote-header-wrap");
        
        var labelLeft = el("div", "quote-label");
        labelLeft.appendChild(el("span", "", "✦ 星空下的独白"));
        var countSpan = el("span", "quote-count", "");
        countSpan.style.display = "none"; 
        labelLeft.appendChild(countSpan);
        
        labelWrap.appendChild(labelLeft);
        
        var submitBtn = el("span", "quote-submit-btn", "投稿");
        labelWrap.appendChild(submitBtn);
        
        section.appendChild(labelWrap);

        // 语录正文
        var quoteText = el("p", "quote-text", "正在寻找一颗星星……");
        section.appendChild(quoteText);

        // 底部署名
        var footerWrap = el("div", "quote-footer");
        footerWrap.appendChild(el("span", "", "— 夏末尘息"));
        section.appendChild(footerWrap);

        // 异步读取现有语录
        loadQuotes().then(function (quotes) {
            if (quotes.length === 0) {
                quoteText.textContent = "暂时还没有收录语录。";
                return;
            }
            countSpan.textContent = " · 已收录 " + quotes.length + " 条语录";
            countSpan.style.display = "inline";
            var randomIndex = Math.floor(Math.random() * quotes.length);
            quoteText.textContent = quotes[randomIndex];
        }).catch(function (error) {
            console.error("随机语录加载失败：", error);
            quoteText.textContent = "语录暂时无法加载。";
        });

        // ============================================================
        // 投稿弹窗逻辑
        // ============================================================
        submitBtn.addEventListener("click", function () {
            if (document.querySelector(".quote-modal-overlay")) return;

            var overlay = el("div", "quote-modal-overlay");
            var modal = el("div", "quote-modal");
            
            // 弹窗头部
            var header = el("div", "quote-modal-header");
            header.appendChild(el("span", "", "投稿语录"));
            var closeBtn = el("button", "quote-modal-close", "×");
            header.appendChild(closeBtn);
            modal.appendChild(header);

            // 弹窗表单内容
            var body = el("div", "quote-modal-body");
            var textarea = document.createElement("textarea");
            textarea.className = "comment-textarea"; 
            textarea.placeholder = "写下你想分享的句子……";
            textarea.style.minHeight = "100px";
            textarea.maxLength = 200;
            body.appendChild(textarea);

            // 底部区域：包含左侧提示和右侧按钮
            var btnWrap = el("div", "quote-submit-wrap");
            
            // 1. 把提示文字放进 btnWrap（在按钮前面）
            var jsonTip = el("div", "json-tip");
            jsonTip.innerHTML = '已收录：<code>data/quotes.json</code><br>待审核：<code>data/pending_quotes.json</code>';
            btnWrap.appendChild(jsonTip);

            // 2. 把按钮放进 btnWrap
            var sendBtn = el("button", "comment-submit", "提交审核");
            btnWrap.appendChild(sendBtn);

            body.appendChild(btnWrap);

            modal.appendChild(body);
            overlay.appendChild(modal);
            document.body.appendChild(overlay);
            document.body.style.overflow = "hidden"; // 锁定背景滚动

            setTimeout(function () { overlay.classList.add("show"); }, 10);

            function closeModal() {
                overlay.classList.remove("show");
                document.body.style.overflow = "";
                setTimeout(function () { overlay.remove(); }, 300);
            }

            closeBtn.addEventListener("click", closeModal);
            overlay.addEventListener("click", function (e) {
                if (e.target === overlay) closeModal();
            });

            // 点击发送按钮
            sendBtn.addEventListener("click", function () {
                var content = textarea.value.trim();
                if (!content) {
                    showToast("内容不能为空哦", "error");
                    return;
                }

                sendBtn.disabled = true;
                sendBtn.textContent = "提交中…";

                fetch("api/submit_quote.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ content: content })
                })
                .then(function (res) {
                    if (!res.ok) throw new Error("提交失败");
                    return res.json();
                })
                .then(function () {
                    closeModal();
                    showToast("投稿成功！等待夏末的审核~", "success");
                })
                .catch(function () {
                    showToast("提交失败，请稍后再试", "error");
                    sendBtn.disabled = false;
                    sendBtn.textContent = "提交审核";
                });
            });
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