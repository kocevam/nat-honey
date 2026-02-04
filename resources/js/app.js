/** Function to calculate new target offset for smooth scrolling with lazyloaded images */
function smoothScrollTo(scrollToBtn, duration) {
    const href = scrollToBtn.getAttribute('href');
    const target = document.querySelector(href);
    const startTime = performance.now();

    function step() {
        const currentTime = performance.now();
        const elapsedTime = currentTime - startTime;
        const progress = Math.min(elapsedTime / duration, 1);
        const targetOffset = target.getBoundingClientRect().top + window.scrollY;

        const newPosition = (targetOffset - window.scrollY) * progress + window.scrollY;

        window.scrollTo(0, newPosition);

        if (progress < 1) {
            requestAnimationFrame(step);
        }
    }

    requestAnimationFrame(step);
}

/** Smooth scrolling to target section */
document.querySelectorAll('.js-scroll-btn').forEach( scrollToBtn => {
    scrollToBtn.addEventListener('click', e => {
        e.preventDefault();
        smoothScrollTo(scrollToBtn, 1000);
    })
})

/** References script **/
let refWrapper = document.querySelector('.js-references');
let refItems = document.querySelectorAll('.js-ref');

refItems.forEach(function (item, index, array) {
    let refItem = document.createElement('li')
    refItem.innerHTML = item.getAttribute('data-url');
    refWrapper.appendChild(refItem);
    item.innerText = ++index;
});