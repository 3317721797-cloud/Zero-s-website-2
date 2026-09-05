// ========== Supabase 留言功能 ==========

console.log('✅ LIUYAN.js 已加载');

// ===== 1. 初始化 Supabase =====
const supabaseUrl = 'https://bakpegdispyjtcyialab.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJha3BlZ2Rpc3B5anRjeWlhbGFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY2OTY3NzQsImV4cCI6MjEwMjI3Mjc3NH0.BeA5UAYOsPVsStM6-PdQKdWTzVO6tCo_CVOlCZvO1IE';
const supabaseClient = window.supabase.createClient(supabaseUrl, supabaseAnonKey);

console.log('✅ Supabase 初始化完成');

// ===== 2. DOM 元素 =====
const form = document.getElementById('messageForm');
const usernameInput = document.getElementById('username');
const contentInput = document.getElementById('content');
const successMsg = document.getElementById('msgSuccess');
const errorMsg = document.getElementById('msgError');

console.log('✅ 表单元素:', form);

if (!form) {
  console.error('❌ 找不到 id="messageForm" 的元素！');
}

// ===== 3. 提交留言 =====
form.addEventListener('submit', async (e) => {
  console.log('🚀 提交事件触发了！');
  
  e.preventDefault();
  
  console.log('✅ 已阻止页面刷新');
  
  successMsg.style.display = 'none';
  errorMsg.style.display = 'none';
  
  const username = usernameInput.value.trim() || '匿名';
  const content = contentInput.value.trim();
  
  console.log('📝 用户名:', username);
  console.log('📝 内容:', content);
  
  if (!content) {
    alert('请填写留言内容');
    return;
  }
  
  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = '提交中...';
  
  try {
    console.log('📤 正在提交到 Supabase...');
    
    // 注意：这里用 supabaseClient，不是 supabase
    const { data, error } = await supabaseClient
      .from('messages')
      .insert([{ 
        username: username,
        content: content,
        is_private: true
      }]);
    
    if (error) {
      console.error('❌ Supabase 返回错误:', error);
      throw error;
    }
    
    console.log('✅ 提交成功！', data);
    
    successMsg.style.display = 'block';
    form.reset();
    
  } catch (error) {
    console.error('❌ 提交失败:', error);
    errorMsg.style.display = 'block';
    errorMsg.textContent = '提交失败：' + (error.message || '请重试');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = '提交留言';
  }
});

console.log('✅ 留言功能已就绪');