/* MORNING STAR — one-time move of saved data to the new storage names (ms_*), so nothing the reader has done is lost.
   Runs first on every page. The old entry is removed only after the new one is confirmed written. */
(function () {
  try {
    ['guest', 'lang', 'dash_theme', 'dash_v1', 'dw1', 'joy_inv', 'stm1', 'mt1'].forEach(function (k) {
      var from = 'ohh_' + k, to = 'ms_' + k, v = localStorage.getItem(from);
      if (v === null) return;
      if (localStorage.getItem(to) === null) localStorage.setItem(to, v);
      if (localStorage.getItem(to) === v) localStorage.removeItem(from);
    });
  } catch (e) { /* private mode */ }
})();
