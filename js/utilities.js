(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const store = {
    get(key, fallback) { try { const v=localStorage.getItem('blasidons_terminal_'+key); return v===null?fallback:JSON.parse(v); } catch { return fallback; } },
    set(key, value) { try { localStorage.setItem('blasidons_terminal_'+key, JSON.stringify(value)); return true; } catch { return false; } }
  };
  const toast = message => { const el=$('#toast'); if(!el)return; el.textContent=message; el.classList.add('show'); clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.classList.remove('show'),2300); };
  const formatDate = d => d.toLocaleDateString(undefined,{weekday:'short',year:'numeric',month:'short',day:'2-digit'});
  const formatTime = d => d.toLocaleTimeString(undefined,{hour12:false});
  window.Bladison = { $, $$, escapeHTML, store, toast, formatDate, formatTime, startedAt:Date.now() };
})();