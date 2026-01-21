// Initialize Plugins
gsap.registerPlugin(ScrollTrigger, TextPlugin);

// --- 1. Real-Time Rendering (Canvas Particle/Liquid Effect) ---
const canvas = document.getElementById('hero-canvas');
const ctx = canvas.getContext('2d');
let width, height;
let particles = [];

function resize() {
    width = canvas.width = canvas.parentElement.offsetWidth;
    height = canvas.height = canvas.parentElement.offsetHeight;
}
window.addEventListener('resize', resize);
resize();

class Particle {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 1;
        this.vy = (Math.random() - 0.5) * 1;
        this.size = Math.random() * 3 + 1;
        this.color = `rgba(${Math.random() > 0.5 ? '0, 201, 167' : '81, 43, 212'}, ${Math.random() * 0.5})`;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
    }
}

for (let i = 0; i < 60; i++) particles.push(new Particle());

function animateCanvas() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach(p => {
        p.update();
        p.draw();
        // Connect particles near each other
        particles.forEach(p2 => {
            const dx = p.x - p2.x;
            const dy = p.y - p2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 100) {
                ctx.beginPath();
                ctx.strokeStyle = `rgba(255,255,255,${0.1 - dist / 1000})`;
                ctx.lineWidth = 0.5;
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.stroke();
            }
        });
    });
    requestAnimationFrame(animateCanvas);
}
animateCanvas();


// --- 2. Expressive Typography (GSAP Text Reveal) ---
// Clear original text to prepare for animation
const titleElement = document.querySelector('h1');
const originalText = titleElement.innerText;
titleElement.innerText = ''; // Clear for typing effect

gsap.to(titleElement, {
    text: {
        value: originalText,
        delimiter: ""
    },
    duration: 2.5,
    ease: "power2.out",
    delay: 0.5
});

// --- 3. Faux 3D Tilt Effect ---
VanillaTilt.init(document.querySelectorAll(".hero-panel, section"), {
    max: 5,
    speed: 400,
    glare: true,
    "max-glare": 0.2,
    scale: 1.02
});

// Initialize AOS (Existing)

// Initialize AOS (Existing)
AOS.init({
    duration: 800,
    offset: 80,
    once: false,   // animate on scroll down and up
    mirror: true,  // animate out on scroll up
    easing: 'ease-out'
});

// --- 4. Page Transition (Curtain Reveal) ---
window.addEventListener('load', () => {
    const curtain = document.querySelector('.page-curtain');
    if (curtain) {
        gsap.to(curtain, {
            opacity: 0,
            duration: 1.2,
            ease: 'power3.inOut',
            onComplete: () => {
                curtain.style.display = 'none';
                // Trigger Hero animations after curtain lifts
                gsap.from('.hero-intro', { opacity: 0, y: 30, duration: 1, ease: 'back.out(1.7)' });
            }
        });
    }
});

// --- 5. Scrollytelling: Timeline Drawing ---
gsap.utils.toArray('.timeline').forEach(timeline => {
    // Create a proxy object to tween
    let proxy = { lineProgress: 0 };

    ScrollTrigger.create({
        trigger: timeline,
        start: 'top 80%',
        end: 'bottom 60%',
        scrub: 1.5,
        onUpdate: self => {
            // Update the custom property on the timeline element itself
            timeline.style.setProperty('--line-progress', (self.progress * 100) + '%');
        }
    });
});

// CSS for the timeline variable (Injecting dynamic style to support the JS above)
const styleSheet = document.createElement("style");
styleSheet.innerText = `
    .timeline::before { height: var(--line-progress, 0%); transition: height 0.1s linear; }
`;
document.head.appendChild(styleSheet);


// --- 6. Code Typewriter & Terminal Effect ---
gsap.utils.toArray('pre').forEach(preBlock => {
    const codeBlock = preBlock.querySelector('code');
    if (!codeBlock) return;

    const rawText = codeBlock.innerText;
    codeBlock.innerText = '';

    // Create Terminal Output elements dynamically
    const terminal = document.createElement('div');
    terminal.classList.add('terminal-window');
    terminal.innerHTML = `
        <div class="terminal-header">
            <div class="terminal-dot" style="background:#ff5f56"></div>
            <div class="terminal-dot" style="background:#ffbd2e"></div>
            <div class="terminal-dot" style="background:#27c93f"></div>
        </div>
        <div class="terminal-output"></div>
    `;
    preBlock.parentNode.insertBefore(terminal, preBlock.nextSibling);

    // Determine output based on code content (Simulated)
    let outputText = "> Compiling...\n> Build Success.\n> Running Program...\n";
    if (rawText.includes("Hello, World")) outputText += "Hello, World!";
    else if (rawText.includes("int x = 10 / 0")) outputText += "> Error: Attempted to divide by zero.\n> Exception caught: System.DivideByZeroException";
    else outputText += "> Execution finished. Code 0.";

    ScrollTrigger.create({
        trigger: preBlock,
        start: 'top 85%',
        onEnter: () => {
            // 1. Type Code
            gsap.to(codeBlock, {
                text: { value: rawText, delimiter: "" },
                duration: 2.5,
                ease: 'none',
                onComplete: () => {
                    // 2. Show Terminal
                    terminal.style.display = 'block';
                    gsap.to(terminal, { opacity: 1, duration: 0.4 });

                    // 3. Print Output
                    gsap.to(terminal.querySelector('.terminal-output'), {
                        text: { value: outputText, delimiter: "" },
                        duration: 2,
                        delay: 0.2,
                        ease: 'none'
                    });
                }
            });
        },
        once: true
    });
});

// --- 7. Microinteractions: Magnetic Buttons ---
const buttons = document.querySelectorAll('button, .btn, .chip');
buttons.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        gsap.to(btn, { x: x * 0.3, y: y * 0.3, duration: 0.3 });
    });
    btn.addEventListener('mouseleave', () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.5)' });
    });
});
