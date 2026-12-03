// ===== 汉堡菜单开关 =====
function toggleMenu() {
  const nav = document.getElementById('navMenu');
  nav.classList.toggle('active');
}

// 点击空白处关闭菜单（移动端）
document.addEventListener('click', function (e) {
  const nav = document.getElementById('navMenu');
  const toggleBtn = document.querySelector('.menu-toggle');
  if (nav && toggleBtn && !nav.contains(e.target) && !toggleBtn.contains(e.target)) {
    nav.classList.remove('active');
  }
});

// ===== 轮播 + 返回顶部 + 平滑滚动，全部等 DOM 就绪后再执行 =====
document.addEventListener('DOMContentLoaded', function () {

  // ---------- 轮播 ----------
  const slides = document.querySelectorAll('.carousel-slide');
  const dots = document.querySelectorAll('.dot');
  let slideIndex = 0;
  let autoSlideInterval = null;

  function showSlide(index) {
    if (slides.length === 0) return;
    if (index >= slides.length) slideIndex = 0;
    else if (index < 0) slideIndex = slides.length - 1;
    else slideIndex = index;

    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === slideIndex);
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === slideIndex);
    });
  }

  // 暴露给 HTML 的 onclick 使用
  window.currentSlide = function (index) {
    showSlide(index);
    resetAutoSlide();
  };

  function startAutoSlide() {
    clearInterval(autoSlideInterval);
    if (slides.length <= 1) return; // 只有一张图就不自动轮播
    autoSlideInterval = setInterval(() => {
      showSlide(slideIndex + 1);
    }, 5000);
  }

  function resetAutoSlide() {
    clearInterval(autoSlideInterval);
    startAutoSlide();
  }

  if (slides.length > 0) {
    showSlide(0);
    startAutoSlide();

    const carouselContainer = document.querySelector('.carousel-container');
    if (carouselContainer) {
      carouselContainer.addEventListener('mouseenter', () => clearInterval(autoSlideInterval));
      carouselContainer.addEventListener('mouseleave', startAutoSlide);
    }
  } else {
    console.warn('轮播：没有找到 .carousel-slide 元素，请检查 HTML。');
  }

  // ---------- 返回顶部 ----------
  const backBtn = document.getElementById('backToTop');
  if (backBtn) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 400) backBtn.classList.add('show');
      else backBtn.classList.remove('show');
    });
  }

  window.scrollToTop = function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ---------- 平滑滚动锚点 ----------
  document.querySelectorAll('nav a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const nav = document.getElementById('navMenu');
        if (nav) nav.classList.remove('active');
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

});