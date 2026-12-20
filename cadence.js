// Cadence picker on parts/p05.html: show the stack for the chosen rhythm.
// Without JS every stack stays visible, one after another.
(function () {
  function init() {
    var pick = document.getElementById('cad-pick');
    if (!pick) return;
    var panels = document.querySelectorAll('.cad[data-cad]');
    function show() {
      var on = pick.querySelector('input:checked');
      panels.forEach(function (p) { p.hidden = !on || p.dataset.cad !== on.value; });
    }
    pick.addEventListener('change', show);
    show();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
