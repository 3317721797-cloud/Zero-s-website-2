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

// ===== 注册悬浮窗口 =====
(function () {
  const modal = document.getElementById("registerModal");
  const closeBtn = document.getElementById("registerClose");
  const form = document.getElementById("registerForm");
  const errorEl = document.getElementById("registerError");
  const submitBtn = document.getElementById("registerSubmit");

  // 新增：头像相关
  const avatarInput = document.getElementById("regAvatar");
  const avatarPreview = document.getElementById("avatarPreview");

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
      if (!file.type.startsWith("image/")) {
        errorEl.textContent = "请选择图片文件作为头像";
        avatarInput.value = "";
        return;
      }

      const reader = new FileReader();
      reader.onload = function (e) {
        avatarPreview.innerHTML =
          '<img src="' + e.target.result + '" alt="头像预览">';
      };
      reader.readAsDataURL(file);
    });
  }

  // 重置头像预览
  function resetAvatar() {
    if (!avatarPreview) return;
    avatarPreview.innerHTML = '<span class="avatar-placeholder">＋</span>';
    if (avatarInput) avatarInput.value = "";
  }

  // 头像模块初始化
  initAvatar();

  function openModal(e) {
    if (e) e.preventDefault();
    modal.classList.add("active");
    document.body.style.overflow = "hidden";
    // 重置表单和错误
    form.reset();
    errorEl.textContent = "";
    submitBtn.disabled = false;
    submitBtn.textContent = "注册，成为 CZer";
    resetAvatar();
  }

  function closeModal() {
    modal.classList.remove("active");
    document.body.style.overflow = "";
  }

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
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal.classList.contains("active")) closeModal();
  });

  // 表单校验 + 提交
  
  // API 地址
  const API_BASE = "https://api.czstudio.top:41490/api";

  // 表单校验 + 真实注册请求
  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    errorEl.textContent = "";

    const username = document.getElementById("regUsername").value.trim();
    const account = document.getElementById("regAccount").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const password = document.getElementById("regPassword").value;

    if (username.length < 2) {
      errorEl.textContent = "用户名至少 2 个字符";
      return;
    }

    if (account.length < 3) {
      errorEl.textContent = "账号至少 3 个字符";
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

    submitBtn.disabled = true;
    submitBtn.textContent = "注册中...";

    try {
      const response = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username,
          account,
          email: email || null,
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "注册失败");
      }

      form.innerHTML = `
        <div class="register-success">
          <div class="check">✓</div>
          <p>注册成功，欢迎成为 CZer！</p>
          <p>你的账号：${data.user.account}</p>
        </div>
      `;

      setTimeout(closeModal, 2000);

    } catch (error) {
      errorEl.textContent = error.message || "网络连接失败，请稍后重试";
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "注册，成为 CZer";
    }
  });

})();