(function(){var el=document.getElementById('ymaSplash'),done=false;window.ymaSplashDone=function(){if(done)return;done=true;el.classList.add('ys-out');setTimeout(function(){el.remove()},700)};setTimeout(window.ymaSplashDone,15000)})();
(function(){var s=document.createElement('script');s.src='/ymatime-tile.js';document.head.appendChild(s)})();
