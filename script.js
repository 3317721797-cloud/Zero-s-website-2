// ！！！汉堡菜单开关JS！！！

function toggleMenu() {
  const nav = document.getElementById("navMenu");
  nav.classList.toggle("active");
}

// 点击空白关闭菜单
document.addEventListener("click", function(e) {
  const nav = document.getElementById("navMenu");
  const toggleBtn = document.querySelector(".menu-toggle");

  // 如果点击的不是菜单，也不是按钮
  if (!nav.contains(e.target) && !toggleBtn.contains(e.target)) {
    nav.classList.remove("active");
  }
});

// 接口地址
const API_BASE = "https://api.czstudio.top:41490/api";
const TOKEN_KEY = "cz_auth_token";
const USER_KEY = "cz_auth_user";

async function apiRequest(path, options = {}) {
  const headers = Object.assign(
    options.body ? { "Content-Type": "application/json" } : {},
    options.headers || {}
  );

  let response;
  try {
    response = await fetch(API_BASE + path, Object.assign({}, options, { headers }));
  } catch (err) {
    throw new Error("网络连接失败，请稍后重试");
  }

  let data = null;
  try {
    data = await response.json();
  } catch (err) {
  }

  if (!response.ok) {
    const error = new Error((data && data.message) || "请求失败，请稍后重试");
    error.status = response.status;
    throw error;
  }

  return data;
}

function openModalEl(id) {
  ["loginModal", "registerModal"].forEach(function (modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove("active");
  });

  const target = document.getElementById(id);
  if (target) {
    target.classList.add("active");
    document.body.style.overflow = "hidden";
  }
}

function closeModalEl(id) {
  const target = document.getElementById(id);
  if (target) target.classList.remove("active");
  document.body.style.overflow = "";
}

function resetPasswordToggles(modal) {
  if (!modal) return;
  modal.querySelectorAll(".password-toggle").forEach(function (btn) {
    const input = document.getElementById(btn.getAttribute("data-target"));
    if (input) input.type = "password";
    btn.classList.remove("is-visible");
    btn.setAttribute("aria-label", "显示密码");
  });
}

document.addEventListener("click", function (e) {
  const btn = e.target && e.target.closest
    ? e.target.closest(".password-toggle")
    : null;
  if (!btn) return;

  const input = document.getElementById(btn.getAttribute("data-target"));
  if (!input) return;

  const show = input.type === "password";
  input.type = show ? "text" : "password";
  btn.classList.toggle("is-visible", show);
  btn.setAttribute("aria-label", show ? "隐藏密码" : "显示密码");
});

// 登录状态
const Auth = {
  token: null,
  user: null,

  load: function () {
    try {
      this.token = localStorage.getItem(TOKEN_KEY);
      this.user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
    } catch (err) {
      this.token = null;
      this.user = null;
    }
  },

  set: function (token, user) {
    this.token = token;
    this.user = user;

    try {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch (err) {
    }

    this.render();
  },

  clear: function () {
    this.token = null;
    this.user = null;

    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch (err) {
    }

    this.render();
  },

  render: function () {
    const loggedIn = !!(this.token && this.user);

    const loginNav = document.getElementById("openLoginNav");
    const registerNav = document.getElementById("openRegisterNav");
    const accountEl = document.getElementById("navAccount");
    const avatarEl = document.getElementById("navAvatar");
    const userBadge = document.getElementById("navUser");
    const logoutNav = document.getElementById("logoutNav");

    if (loginNav) loginNav.style.display = loggedIn ? "none" : "";
    if (registerNav) registerNav.style.display = loggedIn ? "none" : "";

    if (accountEl) accountEl.style.display = loggedIn ? "inline" : "none";

    if (avatarEl) {
      if (loggedIn && this.user.avatar_url) {
        avatarEl.src = this.user.avatar_url;
        avatarEl.style.display = "inline-block";
      } else {
        avatarEl.removeAttribute("src");
        avatarEl.style.display = "none";
      }
    }

    if (userBadge) {
      userBadge.style.display = loggedIn ? "inline" : "none";
      if (loggedIn) {
        userBadge.textContent = this.user.username || this.user.account;
      }
    }

    if (logoutNav) logoutNav.style.display = loggedIn ? "inline" : "none";
  }
};

Auth.load();
Auth.render();

async function validateSession() {
  if (!Auth.token) return;

  try {
    const data = await apiRequest("/test-auth", {
      headers: { Authorization: "Bearer " + Auth.token }
    });

    if (data && data.user) {
      Auth.user = Object.assign({}, Auth.user, data.user);
      try {
        localStorage.setItem(USER_KEY, JSON.stringify(Auth.user));
      } catch (err) {
      }
      Auth.render();
    }
  } catch (err) {
    if (err.status === 401 || err.status === 403) {
      Auth.clear();
    }
  }
}

validateSession();

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    closeModalEl("loginModal");
    closeModalEl("registerModal");
  }
});

// ===== 登录弹窗 =====
(function () {
  const modal = document.getElementById("loginModal");
  const form = document.getElementById("loginForm");
  const closeBtn = document.getElementById("loginClose");
  const errorEl = document.getElementById("loginError");
  const submitBtn = document.getElementById("loginSubmit");
  const openNav = document.getElementById("openLoginNav");

  if (!modal || !form) return;

  function openModal(e) {
    if (e) e.preventDefault();
    openModalEl("loginModal");

    form.reset();
    resetPasswordToggles(modal);
    errorEl.textContent = "";
    submitBtn.disabled = false;
    submitBtn.textContent = "登录";

    const accountInput = document.getElementById("loginAccount");
    if (accountInput) {
      setTimeout(function () {
        accountInput.focus();
      }, 100);
    }
  }

  function closeModal() {
    closeModalEl("loginModal");
  }

  window.openLoginModal = openModal;

  if (openNav) openNav.addEventListener("click", openModal);

  if (closeBtn) closeBtn.addEventListener("click", closeModal);

  modal.addEventListener("click", function (e) {
    if (e.target === modal) closeModal();
  });

  const switchToRegister = document.getElementById("switchToRegister");
  if (switchToRegister) {
    switchToRegister.addEventListener("click", function (e) {
      e.preventDefault();
      if (window.openRegisterModal) window.openRegisterModal();
    });
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    errorEl.textContent = "";

    const account = document.getElementById("loginAccount").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    if (!account || !password) {
      errorEl.textContent = "请输入账号和密码";
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "登录中...";

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ account: account, password: password })
      });

      Auth.set(data.token, data.user);
      closeModal();
      form.reset();
    } catch (error) {
      errorEl.textContent = error.message || "登录失败，请稍后重试";
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "登录";
    }
  });

  const logoutNav = document.getElementById("logoutNav");
  if (logoutNav) {
    logoutNav.addEventListener("click", function (e) {
      e.preventDefault();
      Auth.clear();
    });
  }
})();

// ===== 注册悬浮窗口 =====
(function () {
  const modal = document.getElementById("registerModal");
  const closeBtn = document.getElementById("registerClose");
  const form = document.getElementById("registerForm");
  const errorEl = document.getElementById("registerError");
  const submitBtn = document.getElementById("registerSubmit");
  const successEl = document.getElementById("registerSuccess");
  const successText = document.getElementById("registerSuccessText");
  const usernameInput = document.getElementById("regUsername");
  const accountInput = document.getElementById("regAccount");

  // 头像相关
  const avatarInput = document.getElementById("regAvatar");
  const avatarPreview = document.getElementById("avatarPreview");
  const passwordInput = document.getElementById("regPassword");
  const password2Input = document.getElementById("regPassword2");
  const passwordMatch = document.getElementById("passwordMatch");
  let avatarData = null;

  if (!modal || !form) return;

  // ===== 头像上传预览 =====
  function initAvatar() {
    if (!avatarInput || !avatarPreview) return;

    // 点击预览框也触发文件选择
    avatarPreview.addEventListener("click", function () {
      avatarInput.click();
    });

    avatarInput.addEventListener("change", function () {
      const file = avatarInput.files && avatarInput.files[0];
      if (!file) return;

      // 校验图片类型
      if (!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) {
        errorEl.textContent = "头像只支持 png、jpg、webp、gif";
        resetAvatar();
        return;
      }

      if (file.size > 2 * 1024 * 1024) {
        errorEl.textContent = "头像不能超过 2MB";
        resetAvatar();
        return;
      }

      const reader = new FileReader();
      reader.onload = function (evt) {
        const original = evt.target.result;

        if (original.length <= 90000) {
          showAvatar(original);
          return;
        }

        compressAvatar(original)
          .then(function (compressed) {
            if (compressed.length > 90000) {
              errorEl.textContent = "图片处理后仍然太大，请换一张";
              resetAvatar();
              return;
            }
            showAvatar(compressed);
          })
          .catch(function () {
            errorEl.textContent = "图片处理失败，请换一张";
            resetAvatar();
          });
      };
      reader.readAsDataURL(file);
    });
  }

  function showAvatar(dataUrl) {
    avatarData = dataUrl;
    errorEl.textContent = "";
    avatarPreview.innerHTML = '<img src="' + dataUrl + '" alt="头像预览">';
  }

  function compressAvatar(dataUrl) {
    return new Promise(function (resolve, reject) {
      const img = new Image();

      img.onload = function () {
        const maxSize = 256;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          }
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("canvas"));
          return;
        }

        ctx.fillStyle = "#0f1728";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };

      img.onerror = function () {
        reject(new Error("image"));
      };

      img.src = dataUrl;
    });
  }

  // 重置头像预览
  function resetAvatar() {
    avatarData = null;
    if (!avatarPreview) return;
    avatarPreview.innerHTML = '<span class="avatar-placeholder">＋</span>';
    if (avatarInput) avatarInput.value = "";
  }

  // 头像模块初始化
  initAvatar();

  function updatePasswordMatch() {
    if (!passwordInput || !password2Input || !passwordMatch) return;

    const password = passwordInput.value;
    const password2 = password2Input.value;

    if (!password || !password2) {
      passwordMatch.textContent = "";
      passwordMatch.className = "password-match";
      return;
    }

    if (password === password2) {
      passwordMatch.textContent = "✓ 两次密码相同";
      passwordMatch.className = "password-match ok";
    } else {
      passwordMatch.textContent = "✗ 两次密码不一致";
      passwordMatch.className = "password-match bad";
    }
  }

  if (passwordInput) {
    passwordInput.addEventListener("input", updatePasswordMatch);
  }
  if (password2Input) {
    password2Input.addEventListener("input", updatePasswordMatch);
  }

  function enterToNext(input, nextInput) {
    if (!input) return;
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        if (nextInput) nextInput.focus();
      }
    });
  }

  enterToNext(usernameInput, accountInput);
  enterToNext(accountInput, passwordInput);
  enterToNext(passwordInput, password2Input);
  enterToNext(password2Input, null);

  function openModal(e) {
    if (e) e.preventDefault();
    openModalEl("registerModal");

    form.reset();
    resetPasswordToggles(modal);
    updatePasswordMatch();
    form.style.display = "";
    if (successEl) successEl.style.display = "none";
    errorEl.textContent = "";
    submitBtn.disabled = false;
    submitBtn.textContent = "注册，成为 CZer";
    resetAvatar();
  }

  function closeModal() {
    closeModalEl("registerModal");
  }

  window.openRegisterModal = openModal;

  // 触发按钮
  const openNav = document.getElementById("openRegisterNav");
  const openCard = document.getElementById("openRegisterCard");
  if (openNav) openNav.addEventListener("click", openModal);
  if (openCard) openCard.addEventListener("click", openModal);

  // 关闭
  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) {
    if (e.target === modal) closeModal();
  });

  const switchToLogin = document.getElementById("switchToLogin");
  if (switchToLogin) {
    switchToLogin.addEventListener("click", function (e) {
      e.preventDefault();
      if (window.openLoginModal) window.openLoginModal();
    });
  }

  // 表单校验 + 真实注册请求
  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    errorEl.textContent = "";

    const username = usernameInput.value.trim();
    const account = accountInput.value.trim().toLowerCase();
    const email = document.getElementById("regEmail").value.trim();
    const password = passwordInput.value;
    const password2 = password2Input.value;

    if (username.length < 1 || username.length > 30) {
      errorEl.textContent = "用户名长度必须为 1-30 位";
      return;
    }

    if (!/^[a-z0-9_]{3,30}$/.test(account)) {
      errorEl.textContent = "账号必须为 3-30 位小写英文、数字或下划线";
      return;
    }

    if (password.length < 8) {
      errorEl.textContent = "密码至少 8 位";
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      errorEl.textContent = "密码不能超过 72 字节";
      return;
    }

    if (password !== password2) {
      errorEl.textContent = "两次输入的密码不一致";
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "注册中...";

    try {
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          username: username,
          account: account,
          email: email || null,
          password: password,
          avatar: avatarData
        })
      });

      if (successEl && successText) {
        form.style.display = "none";
        successEl.style.display = "block";
        successText.textContent = "注册成功，请登录";
      }
      form.reset();

      setTimeout(function () {
        if (!modal.classList.contains("active")) return;

        if (window.openLoginModal) {
          window.openLoginModal();

          const loginAccount = document.getElementById("loginAccount");
          const loginPassword = document.getElementById("loginPassword");
          if (loginAccount) loginAccount.value = account;
          if (loginPassword) {
            setTimeout(function () {
              loginPassword.focus();
            }, 200);
          }
        } else {
          closeModal();
        }
      }, 1500);
    } catch (error) {
      errorEl.textContent = error.message || "网络连接失败，请稍后重试";
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "注册，成为 CZer";
    }
  });
})();
