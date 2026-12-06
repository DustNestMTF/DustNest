// ui.js - 核心页面渲染
(function (window) {
    "use strict";

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = text;
        return node;
    }

    // ============================================================
    // 全局顶部提示条（Toast）
    // ============================================================
    function showToast(message, type) {
        var oldToast = document.querySelector(".toast-message");
        if (oldToast) oldToast.remove();

        var toast = el("div", "toast-message", message);
        if (type === "success")      toast.style.backgroundColor = "#22c55e";
        else if (type === "error")   toast.style.backgroundColor = "#ef4444";
        else                         toast.style.backgroundColor = "#333";

        document.body.appendChild(toast);

        setTimeout(function () { toast.classList.add("show"); }, 10);
        setTimeout(function () {
            toast.classList.remove("show");
            setTimeout(function () { toast.remove(); }, 300);
        }, 3000);
    }

    // ============================================================
    // 头部 / 社交 / 文章列表
    // ============================================================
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
    // 随机语录
    // ============================================================
    function loadQuotes() {
        return fetch("./data/quotes.json", { cache: "no-store" })
            .then(function (response) {
                if (!response.ok) throw new Error("语录文件读取失败：" + response.status);
                return response.json();
            })
            .then(function (data) {
                if (!data || !Array.isArray(data.quotes)) throw new Error("语录文件格式错误");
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
        
        // 核心：让标题可以点击
        labelLeft.style.cursor = "pointer";
        labelLeft.title = "点击换一条";
        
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

        // 缓存已收录的语录数组
        var allQuotes = [];

        // 提取：随机展示一条语录的方法
        function displayRandomQuote() {
            if (allQuotes.length === 0) return;
            
            quoteText.style.transition = "opacity 0.4s ease, transform 0.4s ease";

            // 核心修复：判断当前文字是不是已经是“正在寻找”
            var isAlreadySearching = quoteText.textContent === "正在寻找一颗星星……";

            if (isAlreadySearching) {
                // 如果刚打开网页，已经是“寻找”，直接让它淡入并往下走
                quoteText.style.opacity = "1";
                quoteText.style.transform = "translateY(0)";
                // 短暂停留后直接跳到切换新句子
                setTimeout(changeToNewQuote, 200);
            } else {
                // 如果是点击刷新，先让旧文字淡出
                quoteText.style.opacity = "0";
                quoteText.style.transform = "translateY(5px)";
                
                setTimeout(function () {
                    // 变成“正在寻找”并淡入
                    quoteText.textContent = "正在寻找一颗星星……";
                    quoteText.style.transform = "translateY(-5px)"; 
                    void quoteText.offsetWidth;
                    quoteText.style.opacity = "1";
                    quoteText.style.transform = "translateY(0)";
                    
                    // 停留后准备切换
                    setTimeout(changeToNewQuote, 400);
                }, 350);
            }

            // 提取：抽取新句子并展示的核心逻辑
            function changeToNewQuote() {
                quoteText.style.opacity = "0";
                quoteText.style.transform = "translateY(5px)";

                setTimeout(function () {
                    var randomIndex = Math.floor(Math.random() * allQuotes.length);
                    var newQuote = allQuotes[randomIndex];
                    if (quoteText.textContent === newQuote && allQuotes.length > 1) {
                        randomIndex = (randomIndex + 1) % allQuotes.length;
                        newQuote = allQuotes[randomIndex];
                    }

                    quoteText.textContent = newQuote;
                    quoteText.style.transform = "translateY(-5px)";
                    void quoteText.offsetWidth;
                    quoteText.style.opacity = "1";
                    quoteText.style.transform = "translateY(0)";
                }, 350);
            }
        }

        // 异步读取现有语录
        loadQuotes().then(function (quotes) {
            if (quotes.length === 0) {
                quoteText.textContent = "暂时还没有收录语录。";
                return;
            }
            
            allQuotes = quotes;
            countSpan.textContent = " · 已收录 " + quotes.length + " 条语录";
            countSpan.style.display = "inline";
            
            // 初始随机展示一条
            displayRandomQuote();

            // 如果只有一条，就不给点击提示了
            if (quotes.length === 1) {
                labelLeft.style.cursor = "default";
                labelLeft.title = "";
            }
        }).catch(function (error) {
            console.error("随机语录加载失败：", error);
            quoteText.textContent = "语录暂时无法加载。";
        });

        // 绑定标题点击事件，触发刷新
        labelLeft.addEventListener("click", function () {
            if (allQuotes.length > 1) {
                displayRandomQuote(); // 不传参数，默认走完整的刷新动画
            }
        });

        // 投稿弹窗
        submitBtn.addEventListener("click", function () {
            if (document.querySelector(".quote-modal-overlay")) return;

            var overlay = el("div", "quote-modal-overlay");
            var modal = el("div", "quote-modal");

            var header = el("div", "quote-modal-header");
            header.appendChild(el("span", "", "投稿语录"));
            var closeBtn = el("button", "quote-modal-close", "×");
            header.appendChild(closeBtn);
            modal.appendChild(header);

            var body = el("div", "quote-modal-body");

            var textareaWrap = el("div", "textarea-wrapper");
            var textarea = document.createElement("textarea");
            textarea.className = "comment-textarea";
            textarea.placeholder = "写下你想分享的句子……\n仅限短语录哦~";
            textarea.style.minHeight = "100px";
            textareaWrap.appendChild(textarea);

            var wordCountTip = el("div", "word-count-tip", "0 / 40");
            textareaWrap.appendChild(wordCountTip);
            body.appendChild(textareaWrap);

            textarea.addEventListener("input", function () {
                var len = textarea.value.length;
                wordCountTip.textContent = len + " / 40";
                wordCountTip.style.color = len > 40 ? "#ef4444" : "var(--text-muted)";
            });

            var btnWrap = el("div", "quote-submit-wrap");
            var jsonTip = el("div", "json-tip");
            // 直接跳转到 dashboard.html，并带上参数区分初始标签
            jsonTip.innerHTML = '<a href="dashboard.html?tab=quotes">已收录</a> | <a href="dashboard.html?tab=pending">待审核</a>';
            btnWrap.appendChild(jsonTip);

            var sendBtn = el("button", "comment-submit", "提交审核");
            btnWrap.appendChild(sendBtn);

            body.appendChild(btnWrap);
            modal.appendChild(body);
            overlay.appendChild(modal);
            document.body.appendChild(overlay);
            document.body.style.overflow = "hidden";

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

            sendBtn.addEventListener("click", function () {
                var content = textarea.value.trim();
                if (!content) {
                    showToast("内容不能为空哦", "error");
                    return;
                }
                if (content.length > 40) {
                    showToast("投稿内容不能超过 40 个字", "error");
                    return;
                }

                sendBtn.disabled = true;
                sendBtn.textContent = "提交中…";

                fetch("api/submit_quote.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ content: content })
                })
                .then(function (res) { return res.text(); })
                .then(function (text) {
                    try {
                        var data = JSON.parse(text);
                        if (data.error) throw new Error(data.error);
                        return data;
                    } catch (e) {
                        throw new Error(e.message === "Unexpected token" ? "服务器异常" : e.message);
                    }
                })
                .then(function () {
                    closeModal();
                    showToast("投稿成功！等待夏末的审核~", "success");
                })
                .catch(function (err) {
                    showToast(err.message, "error");
                    sendBtn.disabled = false;
                    sendBtn.textContent = "提交审核";
                });
            });
        });

        return section;
    }

    // ============================================================
    // 正在开发的项目
    // ============================================================
    function renderProjects() {
        var section = el("section", "projects-module");
        section.style.display = "none";

        section.appendChild(el("div", "quote-label", "✦ Building in Progress"));

        var list = el("div", "project-list");
        section.appendChild(list);

        // 把状态转成安全的 CSS 类名（小写、空格/下划线转连字符）
        function statusClass(status) {
            return String(status).trim().toLowerCase().replace(/[\s_]+/g, "-");
        }

        fetch("./data/projects.json", { cache: "no-store" })
            .then(function (response) {
                if (!response.ok) throw new Error("网络错误");
                return response.json();
            })
            .then(function (data) {
                if (!data || !data.projects || data.projects.length === 0) return;

                data.projects.forEach(function (proj) {
                    var item = el("div", "project-item");

                    var header = el("div", "project-header");
                    var titleLink = el("a", "project-name", proj.name);
                    titleLink.href = proj.link || "#";
                    if (proj.link && proj.link !== "#") titleLink.target = "_blank";
                    header.appendChild(titleLink);

                    if (proj.status) {
                        var cls = "project-status status-" + statusClass(proj.status);
                        header.appendChild(el("span", cls, proj.status));
                    }

                    item.appendChild(header);
                    if (proj.desc) item.appendChild(el("div", "project-desc", proj.desc));
                    list.appendChild(item);
                });

                section.style.display = "block";
            })
            .catch(function (error) {
                console.error("项目数据加载失败：", error);
                section.remove();
            });

        return section;
    }

    // ============================================================
    // 页脚
    // ============================================================
    function renderFooter(data) {
        var footer = el("footer", "footer");

        var leftWrap = el("div", "footer-left");
        leftWrap.appendChild(el("span", "", data.footer.copyright));

        var links = el("div", "footer-links");

        data.footer.links.forEach(function (item) {
            var a = el("a", "", item.label);
            a.href = item.href;
            links.appendChild(a);
        });

        var githubLink = el("a", "footer-github-link");
        githubLink.href = "https://github.com/DustNestMTF/DustNest";
        githubLink.target = "_blank";
        githubLink.rel = "noopener";
        githubLink.innerHTML = '<i class="fab fa-github"></i> 项目地址';
        links.appendChild(githubLink);

        footer.appendChild(leftWrap);
        footer.appendChild(links);
        return footer;
    }

    // ============================================================
    // 导出
    // ============================================================
    window.BlogUI = {
        showToast: showToast,  // 新增导出，供 comments.js 复用
        renderAll: function (data) {
            var root = document.getElementById("root");
            if (!root) return;

            root.className = "root";
            root.appendChild(renderHeader(data));
            root.appendChild(renderSocial(data));
            root.appendChild(el("hr", "divider"));
            root.appendChild(renderPosts(data));

            root.appendChild(renderRandomQuote());

            var projectsSection = renderProjects();
            if (projectsSection) root.appendChild(projectsSection);

            if (window.CommentsModule && typeof window.CommentsModule.render === "function") {
                root.appendChild(window.CommentsModule.render());
            }

            root.appendChild(renderFooter(data));
        }
    };
})(window);