const modal = document.getElementById('modal');
const openBtn = document.getElementById('openModal');
const closeBtn = modal.querySelector('.modal__close');

const background = [
    document.querySelector('header'),
    document.querySelector('.card__grid')
];

let lastFocused = null;

function openModal() {
    lastFocused = document.activeElement;

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    background.forEach(el => { el.inert = true; });

    closeBtn.focus();
}

function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');

    background.forEach(el => { el.inert = false; });

    if (lastFocused) lastFocused.focus();
}

openBtn.addEventListener('click', openModal);
modal.querySelectorAll('[data-close]').forEach(el => {
    el.addEventListener('click', closeModal);
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
});

document.querySelectorAll('.card__image img').forEach((img) => {
    const card = img.closest('.card');
    card.classList.add('is-loading');
    card.setAttribute('aria-busy', 'true');

    const done = () => {
        card.classList.remove('is-loading');
        card.classList.add('is-loaded');
        card.setAttribute('aria-busy', 'false');
    };

    const fail = () => {
        card.classList.remove('is-loading');
        card.classList.add('is-error');
        card.setAttribute('aria-busy', 'false');
    };

    const settle = () => {
        if (img.decode) {
            img.decode().then(done).catch(done);
        } else {
            done();
        }
    };

    if (img.complete && img.naturalWidth > 0) {
        settle();
    } else {
        img.addEventListener('load', settle, { once: true });
        img.addEventListener('error', fail, { once: true });
    }
});