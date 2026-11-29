/* ==========================================================
   script.js – interakcje portfolio Olivier Kur

   Spis treści:
   1. Pobranie elementów strony
   2. Menu mobilne
   3. Zmiana wyglądu nagłówka po przewinięciu
   4. Podświetlanie aktywnego linku w menu
   5. Animacje pojawiania się sekcji
   6. Efekt światła na kartach
   7. Przycisk „Wróć na górę”
   8. Powiadomienie (toast) i przykładowe linki
   9. Formularz kontaktowy
   ========================================================== */


/* ---------- 1. Pobranie elementów strony ---------- */
const header = document.getElementById('header');
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const navLinks = document.querySelectorAll('.nav__link');
const sections = document.querySelectorAll('main section[id]');
const backToTop = document.getElementById('backToTop');
const toast = document.getElementById('toast');


/* ---------- 2. Menu mobilne ---------- */

// Otwiera (true) lub zamyka (false) menu na telefonie
function setMenu(open) {
  navMenu.classList.toggle('nav__menu--open', open);
  navToggle.classList.toggle('nav__toggle--open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Zamknij menu' : 'Otwórz menu');
  document.body.classList.toggle('no-scroll', open);
}

// Klik w „hamburgera” – przełącza menu
navToggle.addEventListener('click', () => {
  const isOpen = navMenu.classList.contains('nav__menu--open');
  setMenu(!isOpen);
});

// Klik w dowolny link – zamyka menu
navLinks.forEach((link) => {
  link.addEventListener('click', () => setMenu(false));
});

// Klik poza nagłówkiem lub klawisz Escape – zamyka menu
document.addEventListener('click', (event) => {
  if (!header.contains(event.target)) setMenu(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setMenu(false);
});

// Po powiększeniu okna (np. obrót tabletu) menu wraca do normy
window.addEventListener('resize', () => {
  if (window.innerWidth > 768) setMenu(false);
});


/* ---------- 3. Zmiana wyglądu nagłówka po przewinięciu ---------- */
function handleHeaderScroll() {
  header.classList.toggle('header--scrolled', window.scrollY > 20);
}

window.addEventListener('scroll', handleHeaderScroll, { passive: true });
handleHeaderScroll(); // sprawdzenie od razu po załadowaniu strony


/* ---------- 4. Podświetlanie aktywnego linku w menu ---------- */
// Obserwujemy, która sekcja jest aktualnie na środku ekranu
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  },
  { rootMargin: '-45% 0px -50% 0px' }
);

sections.forEach((section) => sectionObserver.observe(section));


/* ---------- 5. Animacje pojawiania się sekcji ---------- */
// Elementy z klasą .reveal pojawiają się, gdy wjadą na ekran
const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target); // animacja tylko raz
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  // Starsze przeglądarki: pokazujemy wszystko od razu
  revealItems.forEach((item) => item.classList.add('is-visible'));
}


/* ---------- 6. Efekt światła na kartach ---------- */
// Zapisujemy pozycję kursora w zmiennych CSS (--mx, --my),
// a CSS rysuje w tym miejscu delikatną poświatę.
document.querySelectorAll('[data-spotlight]').forEach((card) => {
  card.addEventListener('pointermove', (event) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    card.style.setProperty('--my', `${event.clientY - rect.top}px`);
  });
});


/* ---------- 7. Przycisk „Wróć na górę” ---------- */
backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});


/* ---------- 8. Powiadomienie (toast) i przykładowe linki ---------- */
let toastTimer;

// Pokazuje krótki komunikat na dole ekranu
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('toast--show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('toast--show'), 3500);
}

// Każdy link z href="#" to jeszcze "pusty" link (projekt lub profil).
// Zamiast przewijać stronę na górę, pokazujemy komunikat.
// Gdy w HTML wpiszesz prawdziwy adres, link zacznie działać normalnie.
document.querySelectorAll('a[href="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    showToast(link.dataset.message || 'Ten link pojawi się wkrótce.');
  });
});


/* ---------- 9. Formularz kontaktowy ---------- */
const form = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');
const contactEmail = document.getElementById('contactEmail').textContent.trim();

// Reguły sprawdzania pól: zwracają tekst błędu albo pusty tekst, gdy wszystko OK
const validators = {
  name: (value) => (value.trim().length >= 2 ? '' : 'Podaj swoje imię (min. 2 znaki).'),
  email: (value) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Podaj poprawny adres e-mail.'),
  message: (value) => (value.trim().length >= 10 ? '' : 'Wiadomość powinna mieć min. 10 znaków.')
};

// Sprawdza jedno pole i pokazuje (lub ukrywa) komunikat błędu
function validateField(field) {
  const group = field.closest('.form__group');
  const errorText = validators[field.name](field.value);

  group.classList.toggle('form__group--error', Boolean(errorText));
  group.querySelector('.form__error').textContent = errorText;
  field.setAttribute('aria-invalid', errorText ? 'true' : 'false');

  return !errorText;
}

const formFields = form.querySelectorAll('input, textarea');

formFields.forEach((field) => {
  // Sprawdzamy pole po opuszczeniu go...
  field.addEventListener('blur', () => validateField(field));

  // ...a gdy był błąd – na bieżąco podczas poprawiania
  field.addEventListener('input', () => {
    if (field.closest('.form__group').classList.contains('form__group--error')) {
      validateField(field);
    }
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();

  // Sprawdzamy wszystkie pola naraz
  const results = [...formFields].map((field) => validateField(field));
  const allValid = results.every(Boolean);

  if (!allValid) {
    formStatus.textContent = 'Popraw zaznaczone pola.';
    formStatus.className = 'form__status form__status--error';
    return;
  }

  // Strona nie ma własnego serwera, więc otwieramy program pocztowy
  // z gotową wiadomością. Aby wysyłać wiadomości bezpośrednio ze strony,
  // można podłączyć np. Formspree lub EmailJS.
  const data = new FormData(form);
  const subject = encodeURIComponent(`Wiadomość z portfolio od ${data.get('name')}`);
  const body = encodeURIComponent(`${data.get('message')}\n\nOd: ${data.get('name')} (${data.get('email')})`);

  window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;

  formStatus.textContent = 'Dziękuję! Otwieram Twój program pocztowy – wystarczy kliknąć „Wyślij”.';
  formStatus.className = 'form__status form__status--success';
  form.reset();
});
