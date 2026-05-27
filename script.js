document.addEventListener('DOMContentLoaded', () => {
    // ==========================================================================
    // 1. Mobile Navigation Menu Toggle
    // ==========================================================================
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            mobileToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
            
            // Toggle hamburger animation state
            const bars = mobileToggle.querySelectorAll('.bar');
            if (mobileToggle.classList.contains('active')) {
                bars[0].style.transform = 'rotate(-45deg) translate(-5px, 6px)';
                bars[1].style.opacity = '0';
                bars[2].style.transform = 'rotate(45deg) translate(-5px, -6px)';
            } else {
                bars[0].style.transform = 'none';
                bars[1].style.opacity = '1';
                bars[2].style.transform = 'none';
            }
        });

        // Close menu on link click
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileToggle.classList.remove('active');
                navMenu.classList.remove('active');
                
                const bars = mobileToggle.querySelectorAll('.bar');
                bars[0].style.transform = 'none';
                bars[1].style.opacity = '1';
                bars[2].style.transform = 'none';
            });
        });
    }

    // ==========================================================================
    // 2. Active Navigation Link on Scroll (Intersection Observer)
    // ==========================================================================
    const sections = document.querySelectorAll('section');
    const observerOptions = {
        root: null,
        rootMargin: '-20% 0px -60% 0px', // Trigger when section occupies the middle of the viewport
        threshold: 0
    };

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const activeId = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${activeId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, observerOptions);

    sections.forEach(section => sectionObserver.observe(section));

    // ==========================================================================
    // 3. Interactive Neural Network Background (Canvas Particle System)
    // ==========================================================================
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouse = { x: null, y: null, radius: 150 };

    // Resize canvas
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Track mouse
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    // Particle class
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = (Math.random() - 0.5) * 0.4;
            this.radius = Math.random() * 2 + 1;
            this.color = 'rgba(6, 182, 212, 0.4)'; // Cyber teal
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }

        update() {
            // Screen boundaries wrap
            if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
            if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;

            // Gravitate slightly to mouse if close
            if (mouse.x !== null && mouse.y !== null) {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let dist = Math.hypot(dx, dy);
                if (dist < mouse.radius) {
                    // Soft pull force
                    let force = (mouse.radius - dist) / mouse.radius * 0.05;
                    this.vx += (dx / dist) * force;
                    this.vy += (dy / dist) * force;
                    
                    // Cap velocity
                    const maxV = 1.0;
                    if (Math.abs(this.vx) > maxV) this.vx = Math.sign(this.vx) * maxV;
                    if (Math.abs(this.vy) > maxV) this.vy = Math.sign(this.vy) * maxV;
                }
            }

            // Normal movement friction
            this.vx *= 0.99;
            this.vy *= 0.99;

            this.x += this.vx;
            this.y += this.vy;
            this.draw();
        }
    }

    // Initialize particle pool
    function initParticles() {
        particles = [];
        const quantity = Math.floor((canvas.width * canvas.height) / 13000); // Responsive count
        for (let i = 0; i < Math.min(quantity, 120); i++) {
            particles.push(new Particle());
        }
    }
    initParticles();
    window.addEventListener('resize', initParticles);

    // Draw lines between particles
    function connectParticles() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                let dx = particles[i].x - particles[j].x;
                let dy = particles[i].y - particles[j].y;
                let dist = Math.hypot(dx, dy);
                const maxConnectDist = 120;

                if (dist < maxConnectDist) {
                    let opacity = (maxConnectDist - dist) / maxConnectDist * 0.15;
                    ctx.strokeStyle = `rgba(139, 92, 246, ${opacity})`; // Soft Purple lines
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }

            // Connect to mouse
            if (mouse.x !== null && mouse.y !== null) {
                let dx = particles[i].x - mouse.x;
                let dy = particles[i].y - mouse.y;
                let dist = Math.hypot(dx, dy);
                if (dist < mouse.radius) {
                    let opacity = (mouse.radius - dist) / mouse.radius * 0.25;
                    ctx.strokeStyle = `rgba(6, 182, 212, ${opacity})`; // Cyber Teal lines to cursor
                    ctx.lineWidth = 1.2;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();
                }
            }
        }
    }

    // Animation Loop
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => p.update());
        connectParticles();
        requestAnimationFrame(animate);
    }
    animate();

    // ==========================================================================
    // 4. Scrolling Dashboard Stats Counter Animation (Intersection Observer)
    // ==========================================================================
    const statNumbers = document.querySelectorAll('.stat-number');
    let countersAnimated = false;

    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !countersAnimated) {
                animateCounters();
                countersAnimated = true;
            }
        });
    }, { threshold: 0.3 });

    const statsGrid = document.querySelector('.dashboard-stats-grid');
    if (statsGrid) statsObserver.observe(statsGrid);

    function animateCounters() {
        statNumbers.forEach(counter => {
            const target = parseFloat(counter.getAttribute('data-target'));
            const decimals = parseInt(counter.getAttribute('data-decimals') || '0');
            const duration = 1800; // ms
            const frameRate = 1000 / 60; // 60 FPS
            const totalFrames = Math.round(duration / frameRate);
            let frame = 0;

            const updateCount = () => {
                frame++;
                const progress = frame / totalFrames;
                // Ease out quad
                const easeVal = progress * (2 - progress);
                const currentVal = target * easeVal;
                
                counter.innerText = currentVal.toFixed(decimals);

                if (frame < totalFrames) {
                    requestAnimationFrame(updateCount);
                } else {
                    counter.innerText = target.toFixed(decimals);
                }
            };

            updateCount();
        });
    }

    // ==========================================================================
    // 5. 3D Card Hover Tilt Effect (Linear/Stripe inspired)
    // ==========================================================================
    const tiltCards = [
        document.getElementById('photo-frame'),
        document.getElementById('project-amms'),
        document.getElementById('project-heart')
    ].filter(el => el !== null);

    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left; // Mouse x relative to card
            const y = e.clientY - rect.top;  // Mouse y relative to card
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            // Calculate tilt angle (max 10 degrees)
            const rotateX = ((centerY - y) / centerY) * 7;
            const rotateY = ((x - centerX) / centerX) * 7;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
            
            // Move hover reflection gradient dynamically
            const glow = card.querySelector('.project-glow, .glow-ring');
            if (glow) {
                glow.style.transform = `translate(${x - rect.width}px, ${y - rect.height}px)`;
            }
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
            const glow = card.querySelector('.project-glow, .glow-ring');
            if (glow) {
                glow.style.transform = 'none';
            }
        });
    });

    // ==========================================================================
    // 6. Skills Category Filtering
    // ==========================================================================
    const tabBtns = document.querySelectorAll('.tab-btn');
    const skillCards = document.querySelectorAll('.skill-card');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from other buttons
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const tabCategory = btn.getAttribute('data-tab');

            skillCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');
                
                // Reset card animation
                card.style.opacity = '0';
                card.style.transform = 'scale(0.95)';

                setTimeout(() => {
                    if (tabCategory === 'all' || tabCategory === cardCategory) {
                        card.style.display = 'flex';
                        // Trigger fade in layout refresh
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'scale(1)';
                        }, 50);
                    } else {
                        card.style.display = 'none';
                    }
                }, 150);
            });
        });
    });

    // ==========================================================================
    // 7. Interactive Project Simulations Animations
    // ==========================================================================
    // Project 1 (AMMS) screen toggling simulation
    const ammsScreenStatus = document.querySelector('#project-amms .screen-status');
    const ammsScreenItems = document.querySelectorAll('#project-amms .screen-item');
    const ammsSensorNodes = document.querySelectorAll('#project-amms .sensor-node');
    let ammsStep = 0;

    function simulateAMMS() {
        setInterval(() => {
            ammsStep = (ammsStep + 1) % 4;

            if (ammsStep === 0) {
                ammsScreenStatus.innerText = "SYSTEM READY";
                ammsScreenStatus.style.color = "#06B6D4";
                ammsScreenItems[0].classList.add('selected');
                ammsScreenItems[1].classList.remove('selected');
                ammsSensorNodes[0].querySelector('.sensor-light').style.backgroundColor = '#10B981';
                ammsSensorNodes[0].querySelector('.sensor-light').style.boxShadow = '0 0 6px #10B981';
                ammsSensorNodes[1].querySelector('.sensor-light').style.backgroundColor = '#64748B';
                ammsSensorNodes[1].querySelector('.sensor-light').style.boxShadow = 'none';
                ammsSensorNodes[1].querySelector('.sensor-text').innerText = 'Solenoid: OFF';
            } else if (ammsStep === 1) {
                ammsScreenStatus.innerText = "DISPENSING...";
                ammsScreenStatus.style.color = "#F59E0B";
                ammsSensorNodes[1].querySelector('.sensor-light').style.backgroundColor = '#F59E0B';
                ammsSensorNodes[1].querySelector('.sensor-light').style.boxShadow = '0 0 6px #F59E0B';
                ammsSensorNodes[1].querySelector('.sensor-text').innerText = 'Solenoid: ON';
            } else if (ammsStep === 2) {
                ammsScreenStatus.innerText = "PILL DETECTED";
                ammsScreenStatus.style.color = "#10B981";
                ammsSensorNodes[0].querySelector('.sensor-light').style.backgroundColor = '#3B82F6';
                ammsSensorNodes[0].querySelector('.sensor-light').style.boxShadow = '0 0 6px #3B82F6';
                ammsSensorNodes[0].querySelector('.sensor-text').innerText = 'IR Sensor: TRIGGER';
            } else {
                ammsScreenStatus.innerText = "COMPLETED";
                ammsScreenStatus.style.color = "#10B981";
                ammsScreenItems[0].classList.remove('selected');
                ammsScreenItems[1].classList.add('selected');
                ammsSensorNodes[0].querySelector('.sensor-light').style.backgroundColor = '#10B981';
                ammsSensorNodes[0].querySelector('.sensor-light').style.boxShadow = '0 0 6px #10B981';
                ammsSensorNodes[0].querySelector('.sensor-text').innerText = 'IR Sensor: OK';
                ammsSensorNodes[1].querySelector('.sensor-light').style.backgroundColor = '#64748B';
                ammsSensorNodes[1].querySelector('.sensor-light').style.boxShadow = 'none';
                ammsSensorNodes[1].querySelector('.sensor-text').innerText = 'Solenoid: OFF';
            }
        }, 2200);
    }
    if (ammsScreenStatus) simulateAMMS();

    // Project 2 (Heart disease chart trigger)
    const heartProject = document.getElementById('project-heart');
    const chartBars = document.querySelectorAll('#project-heart .bar-inner');
    
    if (heartProject) {
        const heartObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Set widths to trigger animation
                    chartBars.forEach(bar => {
                        const styleWidth = bar.getAttribute('style').split('width:')[1].trim();
                        bar.style.width = '0%';
                        setTimeout(() => {
                            bar.style.width = styleWidth;
                        }, 100);
                    });
                    heartObserver.unobserve(heartProject);
                }
            });
        }, { threshold: 0.4 });
        heartObserver.observe(heartProject);
    }

    // ==========================================================================
    // 8. Contact Form Submission Handling & Feedback Mock
    // ==========================================================================
    const contactForm = document.getElementById('contact-form');
    const submitBtn = document.getElementById('form-submit-btn');
    const formFeedback = document.getElementById('form-feedback');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Set loading state
            submitBtn.disabled = true;
            const originalBtnHtml = submitBtn.innerHTML;
            submitBtn.innerHTML = `<span>Sending...</span> <div class="spinner"></div>`;
            
            // Create spinner style if not present
            if (!document.getElementById('spinner-style')) {
                const style = document.createElement('style');
                style.id = 'spinner-style';
                style.innerHTML = `
                    .spinner {
                        width: 16px;
                        height: 16px;
                        border: 2px solid rgba(255,255,255,0.3);
                        border-radius: 50%;
                        border-top-color: #fff;
                        animation: spin 0.8s linear infinite;
                    }
                    @keyframes spin {
                        to { transform: rotate(360deg); }
                    }
                `;
                document.head.appendChild(style);
            }

            formFeedback.className = 'form-feedback';
            formFeedback.innerText = '';

            // Simulate API request (1.5 seconds)
            setTimeout(() => {
                // Success message
                formFeedback.innerText = "Message sent successfully! Karthik will get back to you shortly.";
                formFeedback.classList.add('success');
                
                // Clear form
                contactForm.reset();
                
                // Restore button
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
                
                // Clear message after 5 seconds
                setTimeout(() => {
                    formFeedback.classList.remove('success');
                    formFeedback.innerText = '';
                }, 5000);
                
            }, 1600);
        });
    }
});
