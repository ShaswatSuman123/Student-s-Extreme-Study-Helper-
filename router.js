// Select all navigation links and screens
const navLinks = document.querySelectorAll('.nav-link');
const screens = document.querySelectorAll('.screen');

// Add click event listener to each navigation link
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        
        const targetId = link.getAttribute('data-target');
        
        // Hide all screens
        screens.forEach(screen => screen.classList.remove('active'));

        // Show target screen
        const target = document.getElementById(targetId);
        if (target) target.classList.add('active');
        
        // Update nav active state
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        // Scroll reset (prevents Notes bleed)
        window.scrollTo(0, 0);

        // Page-specific hooks
        if (targetId === 'review') {
            updateReview();
        }

        if (targetId === 'calendar') {
            requestAnimationFrame(() => {
                buildCalendar();
            });
        }
    });
});
