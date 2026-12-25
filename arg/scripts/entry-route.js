(function () {
  'use strict';
  if (window.W13Moved) return;
  const query = new URLSearchParams(window.location.search);
  if (query.get('story') === '1' || window.location.pathname.includes('/preview/')) return;
  window.location.replace(new URL('arg/index.html', window.location.href).href);
})();
