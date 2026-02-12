/**
 * Inkitium - Core Javascript
 * Modular structure for better maintainability and performance
 */

document.addEventListener('DOMContentLoaded', () => {
    new App();
});

class App {
    constructor() {
        this.initMobileMenu();
        this.initNavbarScroll();
        this.initSmoothScroll();
        this.initScrollAnimations();
        this.initGalleryFilters();
        this.initFormValidation();
        this.initMagneticButtons();
        this.initParallax();
        this.initFAQAccordion();
    }

    initMobileMenu() {
        const menuToggle = document.getElementById('mobile-menu');
        const navLinks = document.querySelector('.nav-links');
        const links = document.querySelectorAll('.nav-links li');

        if (!menuToggle) return;

        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            menuToggle.classList.toggle('active');

            // Toggle body scroll
            document.body.style.overflow =
                navLinks.classList.contains('active') ? 'hidden' : 'auto';
        });

        links.forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                menuToggle.classList.remove('active');
                document.body.style.overflow = 'auto';
            });
        });
    }

    initNavbarScroll() {
        const navbar = document.querySelector('.navbar');
        if (!navbar) return;

        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    initParallax() {
        const heroes = document.querySelectorAll('.hero, .course-hero');
        if (!heroes.length) return;

        window.addEventListener('scroll', () => {
            const scrolled = window.scrollY;

            heroes.forEach(hero => {
                const limit = hero.offsetHeight;
                if (scrolled <= limit) {
                    const content = hero.querySelector('.hero-content, .course-container');
                    if (content) {
                        content.style.transform = `translateY(${scrolled * 0.4}px)`;
                        content.style.opacity = 1 - (scrolled / limit) * 1.5;
                    }
                }
            });
        });
    }

    initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                const targetId = this.getAttribute('href');
                if (targetId === '#') return;

                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    e.preventDefault();
                    // Offset for fixed navbar
                    const headerOffset = 80;
                    const elementPosition = targetElement.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                    window.scrollTo({
                        top: offsetPosition,
                        behavior: "smooth"
                    });
                }
            });
        });
    }

    initScrollAnimations() {
        const observerOptions = {
            threshold: 0.15,
            rootMargin: "0px 0px -50px 0px"
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    // Stop observing once visible if loop isn't needed
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        // Animate sections
        document.querySelectorAll('.section-padding').forEach(section => {
            section.classList.add('fade-up-init');
            observer.observe(section);
        });

        // Staggered gallery items
        const galleryItems = document.querySelectorAll('.gallery-item');
        galleryItems.forEach((item, index) => {
            item.style.transitionDelay = `${index * 100}ms`;
            item.classList.add('fade-up-init');
            observer.observe(item);
        });
    }

    initGalleryFilters() {
        const buttons = document.querySelectorAll('.filter-btn');
        const items = document.querySelectorAll('.gallery-item');

        if (!buttons.length) return;

        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                // Active state
                buttons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const filter = btn.getAttribute('data-filter');

                items.forEach(item => {
                    const category = item.getAttribute('data-category');

                    // Reset animation for re-trigger
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.95)';

                    setTimeout(() => {
                        if (filter === 'all' || category === filter) {
                            item.style.display = 'block';
                            // Trigger reflow
                            void item.offsetWidth;
                            item.style.opacity = '1';
                            item.style.transform = 'scale(1)';
                        } else {
                            item.style.display = 'none';
                        }
                    }, 300);
                });
            });
        });
    }

    initMagneticButtons() {
        // Optional: Advanced movement effect for buttons
        // Keeping it simple for now to avoid performance hit, 
        // can add later if requested.
    }

    initFormValidation() {
        const contactForm = document.querySelector('.contact-form');
        if (!contactForm) return;

        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault(); // Prevenir envío tradicional

            // Get fields
            const nameInput = document.getElementById('name');
            const emailInput = document.getElementById('email');
            const phoneInput = document.getElementById('tel');
            const submitBtn = contactForm.querySelector('button[type="submit"]');

            let isValid = true;

            // Validate Name
            if (nameInput.value.trim() === '') {
                this.showError(nameInput, "Ingresa tu nombre");
                isValid = false;
            } else {
                this.clearError(nameInput);
            }

            // Validate Email
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(emailInput.value.trim())) {
                this.showError(emailInput, "Email inválido");
                isValid = false;
            } else {
                this.clearError(emailInput);
            }

            // Validate Phone
            const phonePattern = /^[0-9\s\-\+]{9,15}$/;
            if (!phonePattern.test(phoneInput.value.trim())) {
                this.showError(phoneInput, "Teléfono inválido (mínimo 9 dígitos)");
                isValid = false;
            } else {
                this.clearError(phoneInput);
            }

            if (!isValid) return;

            // Show loading state
            const originalText = submitBtn.textContent;
            submitBtn.textContent = "Enviando...";
            submitBtn.disabled = true;

            try {
                const formData = new FormData(contactForm);

                const response = await fetch(contactForm.action, {
                    method: 'POST',
                    body: formData,
                    headers: {
                        'Accept': 'application/json'
                    }
                });

                if (response.ok) {
                    // Success - show message
                    this.showSuccessMessage();
                    contactForm.reset();
                    this.clearError(nameInput);
                    this.clearError(emailInput);
                    this.clearError(phoneInput);
                } else {
                    // If we get 403 or other error, try traditional submit
                    contactForm.submit();
                }
            } catch (error) {
                // If AJAX fails, fallback to traditional submit
                console.log('AJAX failed, using traditional submit');
                contactForm.submit();
            } finally {
                // Reset button
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }

    showSuccessMessage() {
        // Remove any existing message
        const existingMsg = document.querySelector('.form-message');
        if (existingMsg) existingMsg.remove();

        const message = document.createElement('div');
        message.className = 'form-message success';
        message.innerHTML = `
            <i class="fa-solid fa-circle-check"></i>
            <span>¡Correo enviado correctamente!</span>
        `;

        const form = document.querySelector('.contact-form');
        form.insertBefore(message, form.firstChild);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            message.style.opacity = '0';
            setTimeout(() => message.remove(), 300);
        }, 5000);
    }

    showError(input, message) {
        const errorSpan = document.getElementById(`${input.id}-error`);
        if (errorSpan) {
            errorSpan.textContent = message;
        }
        input.style.borderColor = "#ff4d4d";
        input.classList.add('shake');
        setTimeout(() => input.classList.remove('shake'), 500);
    }

    clearError(input) {
        const errorSpan = document.getElementById(`${input.id}-error`);
        if (errorSpan) {
            errorSpan.textContent = "";
        }
        input.style.borderColor = "#333";
    }

    initFAQAccordion() {
        const faqQuestions = document.querySelectorAll('.faq-question');

        faqQuestions.forEach(question => {
            question.addEventListener('click', () => {
                const faqItem = question.parentElement;

                // Optional: Close other open items
                // document.querySelectorAll('.faq-item').forEach(item => {
                //     if (item !== faqItem) item.classList.remove('active');
                // });

                faqItem.classList.toggle('active');
            });
        });
    }
}
