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