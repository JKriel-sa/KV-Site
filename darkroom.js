/* The light switch on /photography/. The page is lit red until it is pressed;
   the lit photograph of the room is only fetched the first time. */
(function () {
  'use strict';
  var button = document.getElementById('lights');
  var lit = document.querySelector('.dr-room__bg--lit');
  if (!button || !lit) return;

  var on = false;
  button.hidden = false;
  button.addEventListener('click', function () {
    on = !on;
    button.textContent = on ? 'Back to the safelight' : 'Turn on the lights';
    function apply() { document.body.classList.toggle('lights', on); }
    if (on && lit.hidden) {
      lit.onload = lit.onerror = apply;
      lit.hidden = false;
      lit.src = lit.dataset.src;
    } else {
      apply();
    }
  });
})();
