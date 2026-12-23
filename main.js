// ---------------------------------------------------------------
// Contact form: submits to Web3Forms (https://web3forms.com), which
// relays the submission straight to hello@ismail.pk by email — no
// backend of our own needed. Includes a honeypot field: a hidden
// input real visitors never see or fill in; if it comes back filled,
// the submission is a bot and we drop it quietly instead of sending.
// ---------------------------------------------------------------
var WEB3FORMS_ACCESS_KEY = '4d4141a3-6948-478f-8532-130649db927f';

document.addEventListener('DOMContentLoaded', function () {
  var form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', submitForm);
  } else {
    console.warn('Contact form not found on page.');
  }
});

function submitForm(e){
  e.preventDefault();

  var form = document.getElementById('contactForm');
  var successEl = document.querySelector('.contact .alert-success');
  var errorEl = document.querySelector('.contact .alert-error');
  var submitBtn = form.querySelector('button[type="submit"]');

  // Honeypot check: a real visitor never sees or fills this field.
  // A filled value means an automated bot — pretend to succeed and stop.
  if (getInputVal('hp_check_9f2')) {
    showAlert(successEl);
    form.reset();
    return;
  }

  hideAlert(successEl);
  hideAlert(errorEl);
  if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending…'; }

  var payload = {
    access_key: WEB3FORMS_ACCESS_KEY,
    subject: 'New message from ismail.pk contact form',
    from_name: getInputVal('name') || 'ismail.pk website',
    name: getInputVal('name'),
    company: getInputVal('company'),
    email: getInputVal('email'),
    phone: getInputVal('phone'),
    message: getInputVal('message')
  };

  fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(payload)
  })
    .then(function (res) { return res.json().then(function (data) { return { ok: res.ok, data: data }; }); })
    .then(function (result) {
      if (result.ok && result.data && result.data.success) {
        showAlert(successEl);
        form.reset();
      } else {
        console.warn('Web3Forms submission failed:', result.data);
        showAlert(errorEl);
      }
    })
    .catch(function (err) {
      console.warn('Contact form network error:', err);
      showAlert(errorEl);
    })
    .finally(function () {
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Submit'; }
    });
}

function showAlert(el){
  if (!el) return;
  el.style.display = 'block';
  setTimeout(function () { hideAlert(el); }, 6000);
}

function hideAlert(el){
  if (!el) return;
  el.style.display = 'none';
}

// Function to get form values safely
function getInputVal(id){
  var el = document.getElementById(id);
  return el ? el.value : '';
}

// Simple horizontal slider controls for portfolio
document.addEventListener('DOMContentLoaded', function () {
  var next = document.querySelector('.portfolio-next');
  var prev = document.querySelector('.portfolio-prev');
  var slider = document.querySelector('.portfolio-slider');
  if (!slider) return;

  var scrollAmount = Math.round(slider.clientWidth * 0.8);

  function goNext() {
    slider.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  }
  function goPrev() {
    slider.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
  }

  if (next) next.addEventListener('click', goNext);
  if (prev) prev.addEventListener('click', goPrev);

  // Recompute on resize for responsiveness
  window.addEventListener('resize', function () {
    scrollAmount = Math.round(slider.clientWidth * 0.8);
  });
});

// ---------------------------------------------------------------
// Warm, understated motion: scroll reveals + a gentle stat count-up.
// Respects prefers-reduced-motion — everything just appears instantly.
// ---------------------------------------------------------------
document.addEventListener('DOMContentLoaded', function () {
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var revealEls = document.querySelectorAll('.reveal, .reveal-stagger');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  } else {
    var io = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el) { io.observe(el); });
  }

  // Gentle count-up for the stat numbers in the About section
  var statEls = document.querySelectorAll('.stats-row .stat-item strong, .hero-stats .hero-stat strong, .quick-stats .stat strong');
  if (reduceMotion || !('IntersectionObserver' in window)) return;

  function animateCount(el) {
    var raw = el.textContent.trim();
    var match = raw.match(/^([\d.]+)(.*)$/);
    if (!match) return; // nothing numeric to animate (e.g. "100%")
    var target = parseFloat(match[1]);
    var suffix = match[2] || '';
    var isDecimal = match[1].indexOf('.') !== -1;
    var duration = 1100;
    var start = null;

    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = target * eased;
      el.textContent = (isDecimal ? value.toFixed(1) : Math.round(value)) + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = raw; // land exactly on the original text
      }
    }
    requestAnimationFrame(step);
  }

  var statIo = new IntersectionObserver(function (entries, observer) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  statEls.forEach(function (el) { statIo.observe(el); });
});
