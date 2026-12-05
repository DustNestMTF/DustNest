// comments.js - 完全独立的留言板模块
(function (window) {
    "use strict";

    // 内部私有工具，外部完全不需要关心
    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = text;
        return node;
    }

    // 内部私有的 API 层
    var CommentAPI = {
        fetch: function () {
            return fetch("api/comments.php").then(function (res) {
                if (!res.ok) throw new Error("加载失败");
                return res.json();
            });
        },
        post: function (formData) {
            return fetch("api/comments.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            }).then(function (res) {
                if (!res.ok) throw new Error("提交失败");
                return res.json();
            });
        }
    };

    // 模块内部的状态和逻辑
    function CommentsModule() {
        var section, listContainer, countSpan;
        var nameInput, emailInput, siteInput, textInput, submitBtn;

        // 内部渲染单条留言
        function renderList(comments) {
            var list = el("div", "comment-list");
            if (!comments.length) {
                list.innerHTML = '<p class="comment-empty">还没有留言。</p>';
                return list;
            }
            comments.forEach(function (c) {
                var item = el("div", "comment-item");
                var meta = el("div", "comment-meta");
                
                meta.appendChild(el("span", "comment-author", c.name));
                var dateStr = c.created_at ? c.created_at.replace(/-/g, "/") : "";
                meta.appendChild(el("span", "comment-date", dateStr));
                
                item.appendChild(meta);
                item.appendChild(el("p", "comment-body", c.content));
                list.appendChild(item);
            });
            return list;
        }

        // 内部更新视图
        function updateView(comments, silent) {
            var currentCount = listContainer.querySelectorAll(".comment-item").length;
            if (silent && comments.length === currentCount && comments.length > 0) return;
            countSpan.textContent = " · " + comments.length;
            listContainer.innerHTML = "";
            listContainer.appendChild(renderList(comments));
        }

        // 内部加载数据
        function load(silent) {
            CommentAPI.fetch()
                .then(function (comments) {
                    updateView(comments, silent);
                })
                .catch(function () {
                    if (!silent) listContainer.innerHTML = '<p class="comment-empty">留言加载失败。</p>';
                });
        }

        // 对外暴露的初始化方法
        this.render = function () {
            section = el("section", "comments");
            
            var header = el("div", "comments-header");
            var title = el("h2", "comments-title", "留言");
            countSpan = el("span", "comments-count", " · 0");
            title.appendChild(countSpan);
            header.appendChild(title);
            section.appendChild(header);

            var form = el("form", "comment-form");
            var inputRow = el("div", "comment-input-row");

            nameInput = document.createElement("input");
            nameInput.type = "text"; nameInput.className = "comment-input"; nameInput.placeholder = "昵称"; nameInput.maxLength = 20;

            emailInput = document.createElement("input");
            emailInput.type = "email"; emailInput.className = "comment-input"; emailInput.placeholder = "邮箱，不公开"; emailInput.maxLength = 50;

            siteInput = document.createElement("input");
            siteInput.type = "url"; siteInput.className = "comment-input"; siteInput.placeholder = "网址，可选"; siteInput.maxLength = 100;

            inputRow.appendChild(nameInput);
            inputRow.appendChild(emailInput);
            inputRow.appendChild(siteInput);

            textInput = document.createElement("textarea");
            textInput.className = "comment-textarea"; textInput.placeholder = "写一句。"; textInput.required = true;

            submitBtn = el("button", "comment-submit", "发送");
            submitBtn.type = "submit";

            form.appendChild(inputRow);
            form.appendChild(textInput);
            form.appendChild(submitBtn);

            listContainer = el("div", "comment-list-container");
            listContainer.innerHTML = '<p class="comment-empty">加载中…</p>';
            
            section.appendChild(form);
            section.appendChild(listContainer);

            // 绑定提交事件
            form.addEventListener("submit", function (e) {
                e.preventDefault();
                var content = textInput.value.trim();
                if (!content) return;

                submitBtn.disabled = true;
                submitBtn.textContent = "发送中…";

                CommentAPI.post({
                    name: nameInput.value.trim(),
                    email: emailInput.value.trim(),
                    website: siteInput.value.trim(),
                    content: content
                }).then(function () {
                    textInput.value = "";
                    load();
                }).catch(function () {
                    // 自己弹出错误提示，不求人
                    alert("留言提交失败，请稍后重试"); 
                    // 如果你想要之前的顶部 Toast，可以在这里手写或自己调用
                }).finally(function () {
                    submitBtn.disabled = false;
                    submitBtn.textContent = "发送";
                });
            });

            // 初始加载
            load();

            // 定时器
            setInterval(function () {
                if (document.activeElement === nameInput || document.activeElement === textInput) return;
                load(true);
            }, 300000);

            return section;
        };
    }

    // 挂载到全局
    window.CommentsModule = new CommentsModule();

})(window);