/* Light or dark. Runs before the first screen is drawn, so a dark app never flashes white. */
(function () {
  'use strict';
  let dark = false;
  try { dark = localStorage.getItem('dilo.theme') === '"dark"'; } catch (e) { /* storage blocked */ }
  function apply() {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name=theme-color]').content = dark ? '#0b0f1a' : '#123a8c';
  }
  apply();
  window.Theme = {
    isDark: () => dark,
    toggle() { dark = !dark; apply(); try { localStorage.setItem('dilo.theme', dark ? '"dark"' : '"light"'); } catch (e) { /* storage blocked */ } }
  };
})();
