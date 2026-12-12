/* Aplikasi: mulai setelah semua modul termuat */
(function () {
  function go() { try { EG.init(); } catch (e) { console.error(e); document.documentElement.classList.add('rv-all'); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
