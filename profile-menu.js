/* =========================================================
   CZ Studio · 账号菜单（Chrome 个人资料菜单风格）
   ---------------------------------------------------------
   - 点击导航栏里的头像 + 昵称（#navAccount）展开账号菜单
   - 复用 script.js 中已有的 Auth 状态（localStorage 里的 cz_auth_token / cz_auth_user）
   - 不新增任何后端接口；所有账号数据来自登录接口 / /test-auth
   - 所有用户数据都用 textContent / img.src 写入，不拼 innerHTML，避免 XSS
   ========================================================= */

(function () {
  "use strict";

  var trigger = document.getElementById("navAccount");
  if (!trigger || typeof Auth === "undefined" || typeof Auth.render !== "function") {
    return;
  }

  var TOKEN_KEY = "cz_auth_token";
  var USER_KEY = "cz_auth_user";

  /* ---------- 图标（内联 SVG，避免额外请求） ---------- */
  var ICON = {
    person:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>',
    chat:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 12.5 3 8.5 8.5 0 0 1 21 11.5z"/><circle cx="8.5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="15.5" cy="12" r="1" fill="currentColor" stroke="none"/></svg>',
    shield:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z"/><path d="M9.5 12l1.8 1.8 3.4-3.6"/></svg>',
    pencil:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l4.2-.9L19.6 7.7a2 2 0 0 0 0-2.8l-.5-.5a2 2 0 0 0-2.8 0L4.9 15.8 4 20z"/><path d="M14.5 6.5l3 3"/></svg>',
    gear:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M21.2 12h-2.4M5.2 12H2.8M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7M18.5 18.5l-1.7-1.7M7.2 7.2L5.5 5.5"/></svg>',
    logout:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="M15 8l4 4-4 4"/><path d="M19 12H9"/></svg>',
    switch:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h13"/><path d="M14 4l3 3-3 3"/><path d="M20 17H7"/><path d="M10 14l-3 3 3 3"/></svg>',
    personAdd:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M19 8v6M16 11h6"/></svg>',
    back:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>'
  };

  function icon(name) {
    return '<span class="account-menu-icon">' + ICON[name] + "</span>";
  }

  /* ---------- 菜单 DOM（静态模板，不含任何用户数据） ---------- */
  var template =
    '<div class="account-menu" id="accountMenu" role="menu" aria-label="账号菜单" aria-hidden="true">' +
      '<div class="account-menu-card">' +
        '<div class="account-menu-scroll">' +

          '<div class="account-menu-view" data-view="main">' +
            '<div class="account-menu-hero">' +
              '<div class="account-menu-avatar" id="accountMenuAvatarBox">' +
                '<img id="accountMenuAvatar" alt="">' +
                '<span class="account-menu-avatar-fallback" id="accountMenuAvatarFallback">C</span>' +
              '</div>' +
              '<div class="account-menu-name-row">' +
                '<span class="account-menu-name" id="accountMenuName">CZer</span>' +
                '<span class="account-menu-role" id="accountMenuRole">CZer</span>' +
              '</div>' +
              '<div class="account-menu-email" id="accountMenuEmail"></div>' +
              '<p class="account-menu-note">已登录 CZ Studio 账号。留言、评论和头像都会带上这个身份。</p>' +
              '<button type="button" class="account-menu-primary" data-action="profile">账号中心</button>' +
            '</div>' +

            '<div class="account-menu-list">' +
              '<button type="button" class="account-menu-item" data-action="profile" role="menuitem">' +
                icon("person") + '<span class="account-menu-label">个人资料</span>' +
              '</button>' +
              '<a class="account-menu-item" href="Sub-side/Zero\'s EDM Website/EDM.html#comments" role="menuitem">' +
                icon("chat") + '<span class="account-menu-label">留言板</span>' +
              '</a>' +
              '<button type="button" class="account-menu-item" data-coming-soon="账号安全" aria-disabled="true" role="menuitem">' +
                icon("shield") + '<span class="account-menu-label">账号安全</span><span class="account-menu-badge">即将上线</span>' +
              '</button>' +
              '<button type="button" class="account-menu-item" data-coming-soon="自定义个人资料" aria-disabled="true" role="menuitem">' +
                icon("pencil") + '<span class="account-menu-label">自定义个人资料</span><span class="account-menu-badge">即将上线</span>' +
              '</button>' +
              '<a class="account-menu-item" id="accountMenuAdminItem" href="Sub-side/ADMIN Webside/ADMIN.html" role="menuitem" hidden>' +
                icon("gear") + '<span class="account-menu-label">管理员后台</span><span class="account-menu-badge account-menu-badge--admin">管理员</span>' +
              '</a>' +
              '<button type="button" class="account-menu-item account-menu-item--danger" data-action="logout" role="menuitem">' +
                icon("logout") + '<span class="account-menu-label">退出登录</span>' +
              '</button>' +
            '</div>' +

            '<div class="account-menu-divider"></div>' +

            '<div class="account-menu-list">' +
              '<button type="button" class="account-menu-item" data-action="switch-account" role="menuitem">' +
                icon("switch") + '<span class="account-menu-label">切换账号</span>' +
              '</button>' +
              '<button type="button" class="account-menu-item" data-action="add-account" role="menuitem">' +
                icon("personAdd") + '<span class="account-menu-label">添加账号</span>' +
              '</button>' +
            '</div>' +
          '</div>' +

          '<div class="account-menu-view" data-view="profile" hidden>' +
            '<div class="account-menu-profile">' +
              '<div class="account-menu-profile-top">' +
                '<button type="button" class="account-menu-back" data-action="back" aria-label="返回账号菜单">' + ICON.back + '</button>' +
                '<span class="account-menu-profile-title">个人资料</span>' +
              '</div>' +
              '<div class="account-menu-profile-card">' +
                '<div class="account-menu-avatar" id="accountMenuProfileAvatarBox">' +
                  '<img id="accountMenuProfileAvatar" alt="">' +
                  '<span class="account-menu-avatar-fallback" id="accountMenuProfileAvatarFallback">C</span>' +
                '</div>' +
                '<div class="account-menu-profile-name" id="accountMenuProfileName">CZer</div>' +
                '<div class="account-menu-email" id="accountMenuProfileEmail"></div>' +
              '</div>' +
              '<div class="account-menu-profile-rows">' +
                '<div class="account-menu-profile-row"><span class="account-menu-profile-key">昵称</span><span class="account-menu-profile-val" id="accountMenuProfileUsername">—</span></div>' +
                '<div class="account-menu-profile-row"><span class="account-menu-profile-key">账号</span><span class="account-menu-profile-val" id="accountMenuProfileAccount">—</span></div>' +
                '<div class="account-menu-profile-row"><span class="account-menu-profile-key">邮箱</span><span class="account-menu-profile-val" id="accountMenuProfileEmailRow">—</span></div>' +
                '<div class="account-menu-profile-row"><span class="account-menu-profile-key">身份</span><span class="account-menu-profile-val" id="accountMenuProfileRole">—</span></div>' +
                '<div class="account-menu-profile-row"><span class="account-menu-profile-key">用户 ID</span><span class="account-menu-profile-val" id="accountMenuProfileId">—</span></div>' +
              '</div>' +
              '<p class="account-menu-profile-note">修改昵称、头像、密码和绑定邮箱等功能正在开发中，敬请期待。</p>' +
              '<div class="account-menu-profile-actions">' +
                '<button type="button" class="account-menu-primary account-menu-primary--block" data-action="back">返回账号菜单</button>' +
              '</div>' +
            '</div>' +
          '</div>' +

        '</div>' +
      '</div>' +
    '</div>';

  var holder = document.createElement("div");
  holder.innerHTML = template;
  var menu = holder.firstElementChild;
  menu.setAttribute("tabindex", "-1");
  document.body.appendChild(menu);

  var toast = document.createElement("div");
  toast.className = "account-toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  document.body.appendChild(toast);

  /* ---------- DOM 引用 ---------- */
  var mainView = menu.querySelector('[data-view="main"]');
  var profileView = menu.querySelector('[data-view="profile"]');
  var scrollEl = menu.querySelector(".account-menu-scroll");
  var adminItem = document.getElementById("accountMenuAdminItem");
  var logoutNav = document.getElementById("logoutNav");

  var heroName = document.getElementById("accountMenuName");
  var heroEmail = document.getElementById("accountMenuEmail");
  var heroRole = document.getElementById("accountMenuRole");
  var heroAvatarBox = document.getElementById("accountMenuAvatarBox");
  var heroAvatarImg = document.getElementById("accountMenuAvatar");
  var heroAvatarFallback = document.getElementById("accountMenuAvatarFallback");

  var profileName = document.getElementById("accountMenuProfileName");
  var profileEmail = document.getElementById("accountMenuProfileEmail");
  var profileAvatarBox = document.getElementById("accountMenuProfileAvatarBox");
  var profileAvatarImg = document.getElementById("accountMenuProfileAvatar");
  var profileAvatarFallback = document.getElementById("accountMenuProfileAvatarFallback");
  var profileUsername = document.getElementById("accountMenuProfileUsername");
  var profileAccount = document.getElementById("accountMenuProfileAccount");
  var profileEmailRow = document.getElementById("accountMenuProfileEmailRow");
  var profileRole = document.getElementById("accountMenuProfileRole");
  var profileId = document.getElementById("accountMenuProfileId");

  var isOpen = false;
  var currentView = "main";
  var toastTimer = null;

  /* ---------- 小工具 ---------- */
  function setText(el, value) {
    if (el) el.textContent = value == null ? "" : String(value);
  }

  function setAvatar(box, img, fallback, user) {
    var displayName = user.username || user.account || "CZer";
    var first = Array.from(displayName)[0] || "C";
    fallback.textContent = first.toUpperCase();
    img.alt = displayName + " 的头像";

    if (user.avatar_url) {
      img.onerror = function () {
        img.onerror = null;
        box.classList.remove("has-image");
        img.removeAttribute("src");
      };
      img.src = user.avatar_url;
      box.classList.add("has-image");
    } else {
      img.onerror = null;
      img.removeAttribute("src");
      box.classList.remove("has-image");
    }
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("show");
      toastTimer = null;
    }, 2400);
  }

  /* ---------- 打开 / 关闭 / 定位 ---------- */
  function positionMenu() {
    if (!isOpen) return;

    var rect = trigger.getBoundingClientRect();
    if (!rect.width || rect.bottom < 0 || rect.top > window.innerHeight) {
      closeMenu(false);
      return;
    }

    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var mw = menu.offsetWidth || 324;
    var mh = menu.offsetHeight || 0;
    var narrow = vw <= 768;
    var left;
    var top;

    if (narrow) {
      left = Math.round((vw - mw) / 2);
      top = 76;
    } else {
      left = Math.round(rect.right - mw);
      left = Math.min(Math.max(12, left), Math.max(12, vw - mw - 12));
      top = Math.round(rect.bottom + 10);
    }

    if (mh && top + mh > vh - 12) {
      top = Math.max(12, vh - mh - 12);
    }

    menu.style.left = left + "px";
    menu.style.top = top + "px";

    if (!narrow) {
      var arrowLeft = rect.left + rect.width / 2 - left - 6;
      arrowLeft = Math.min(Math.max(20, arrowLeft), mw - 32);
      menu.style.setProperty("--am-arrow-left", Math.round(arrowLeft) + "px");
    }
  }

  function getMenuItems() {
    var view = currentView === "profile" ? profileView : mainView;
    var selector = currentView === "profile"
      ? ".account-menu-back, .account-menu-primary"
      : ".account-menu-item";
    return Array.prototype.slice.call(view.querySelectorAll(selector)).filter(function (el) {
      return !el.hidden && !el.closest("[hidden]") && el.getClientRects().length > 0;
    });
  }

  function showView(name, focusTarget) {
    currentView = name;
    mainView.hidden = name !== "main";
    profileView.hidden = name !== "profile";
    if (scrollEl) scrollEl.scrollTop = 0;

    if (focusTarget !== false) {
      focusMenu();
    }
  }

  function focusMenu() {
    if (!isOpen) return;
    menu.focus({ preventScroll: true });
  }

  function openMenu() {
    if (!Auth.token || !Auth.user) return;

    showView("main", false);
    isOpen = true;

    menu.classList.add("open");
    menu.setAttribute("aria-hidden", "false");
    trigger.setAttribute("aria-expanded", "true");
    positionMenu();

    // 聚焦菜单容器（不抢焦点到具体条目，避免鼠标打开时出现蓝色焦点框）；
    // 方向键由 document 上的键盘处理逻辑接管。
    focusMenu();
    window.requestAnimationFrame(focusMenu);
  }

  function closeMenu(restoreFocus) {
    var wasOpen = isOpen;
    isOpen = false;

    menu.classList.remove("open");
    menu.setAttribute("aria-hidden", "true");
    trigger.setAttribute("aria-expanded", "false");

    if (restoreFocus && wasOpen && trigger.style.display !== "none") {
      var triggerRect = trigger.getBoundingClientRect();
      var triggerOnScreen = triggerRect.width > 0 &&
        triggerRect.right > 0 &&
        triggerRect.left < window.innerWidth;
      // 移动端抽屉收起后触发器可能在屏幕外；不要强行把焦点拉回屏幕外
      if (triggerOnScreen) {
        trigger.focus({ preventScroll: true });
      }
    }
  }

  /* ---------- 根据登录态刷新菜单内容 ---------- */
  function syncUI() {
    var user = Auth.user;
    var loggedIn = !!(Auth.token && user);

    if (!loggedIn) {
      trigger.style.display = "none";
      closeMenu(false);
      return;
    }

    trigger.style.display = "inline-flex";
    if (logoutNav) logoutNav.style.display = "none";

    var name = user.username || user.account || "CZer";
    var account = user.account || "";
    var email = user.email || "";
    var roleLabel = user.role === "admin" ? "管理员" : "CZer";
    var secondary = email || (account ? "@" + account : "CZ Studio 账号");

    setText(heroName, name);
    setText(heroEmail, secondary);
    setText(heroRole, roleLabel);
    setText(profileName, name);
    setText(profileEmail, secondary);
    setText(profileUsername, user.username || "未设置");
    setText(profileAccount, account || "未设置");
    setText(profileEmailRow, email || "未绑定");
    setText(profileRole, roleLabel);
    setText(profileId, user.id != null ? user.id : "—");

    setAvatar(heroAvatarBox, heroAvatarImg, heroAvatarFallback, user);
    setAvatar(profileAvatarBox, profileAvatarImg, profileAvatarFallback, user);

    adminItem.hidden = user.role !== "admin";
    trigger.setAttribute("aria-label", "打开账号菜单：" + name);
  }

  /* ---------- 绑定触发器 ---------- */
  trigger.setAttribute("role", "button");
  trigger.setAttribute("tabindex", "0");
  trigger.setAttribute("aria-haspopup", "menu");
  trigger.setAttribute("aria-controls", "accountMenu");
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("title", "账号菜单");

  trigger.addEventListener("click", function (e) {
    e.preventDefault();
    e.stopPropagation();
    if (isOpen) {
      closeMenu(false);
    } else {
      openMenu();
    }
  });

  trigger.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.stopPropagation();
      if (isOpen) closeMenu(true);
      else openMenu();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      e.stopPropagation();
      if (!isOpen) openMenu();
      else {
        var items = getMenuItems();
        if (items.length) items[0].focus({ preventScroll: true });
      }
    } else if (e.key === "Escape" && isOpen) {
      e.preventDefault();
      e.stopPropagation();
      closeMenu(true);
    }
  });

  /* ---------- 菜单内点击 ---------- */
  menu.addEventListener("click", function (e) {
    var el = e.target && e.target.closest
      ? e.target.closest("[data-action], [data-coming-soon], .account-menu-item")
      : null;
    if (!el || !menu.contains(el)) return;

    if (el.getAttribute("aria-disabled") === "true" || el.hasAttribute("data-coming-soon")) {
      e.preventDefault();
      var comingSoonLabel = el.getAttribute("data-coming-soon") || "该功能";
      showToast("「" + comingSoonLabel + "」正在开发中，敬请期待");
      return;
    }

    if (el.tagName === "A") {
      closeMenu(false);
      return;
    }

    var action = el.getAttribute("data-action");
    if (!action) return;
    e.preventDefault();

    if (action === "profile") {
      showView("profile", true);
    } else if (action === "back") {
      showView("main", true);
    } else if (action === "logout") {
      closeMenu(false);
      Auth.clear();
      showToast("已退出登录");
    } else if (action === "switch-account") {
      closeMenu(false);
      if (typeof window.openLoginModal === "function") {
        window.openLoginModal();
      }
    } else if (action === "add-account") {
      closeMenu(false);
      if (typeof window.openRegisterModal === "function") {
        window.openRegisterModal();
      }
    }
  });

  /* ---------- 点击外部 / 键盘 / 焦点离开 / 跨标签页同步 ---------- */
  document.addEventListener("click", function (e) {
    if (!isOpen) return;
    if (menu.contains(e.target) || trigger.contains(e.target)) return;
    closeMenu(false);
  });

  document.addEventListener("keydown", function (e) {
    if (!isOpen || e.target === trigger) return;

    if (e.key === "Escape") {
      e.preventDefault();
      closeMenu(true);
      return;
    }

    if (e.key === "Tab") {
      // 让焦点自然离开菜单；focusin 监听会负责关闭
      return;
    }

    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Home" || e.key === "End") {
      var items = getMenuItems();
      if (!items.length) return;
      var index = items.indexOf(document.activeElement);
      if (e.key === "Home") index = 0;
      else if (e.key === "End") index = items.length - 1;
      else if (e.key === "ArrowDown") index = index < 0 ? 0 : (index + 1) % items.length;
      else index = index <= 0 ? items.length - 1 : index - 1;
      e.preventDefault();
      items[index].focus({ preventScroll: true });
    }
  });

  document.addEventListener("focusin", function (e) {
    if (!isOpen) return;
    if (menu.contains(e.target) || trigger.contains(e.target)) return;
    closeMenu(false);
  });

  window.addEventListener("resize", function () {
    if (isOpen) positionMenu();
  });

  window.addEventListener("storage", function (e) {
    if (e.key !== TOKEN_KEY && e.key !== USER_KEY) return;
    Auth.load();
    Auth.render();
  });

  /* ---------- 接管 Auth.render，让登录/登出/资料更新时菜单同步 ---------- */
  var originalRender = Auth.render.bind(Auth);
  Auth.render = function () {
    originalRender();
    syncUI();
  };

  syncUI();
})();
