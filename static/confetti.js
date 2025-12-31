/**
 * Confetti Animation System
 * Creates celebratory particle effects
 */

class ConfettiSystem {
    constructor() {
        this.container = document.getElementById('confetti-container');
        if (!this.container) {
            this.container = document.createElement('div');
            this.container.id = 'confetti-container';
            this.container.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                pointer-events: none;
                z-index: 9999;
                overflow: hidden;
            `;
            document.body.appendChild(this.container);
        }
    }

    createConfetti(count = 50) {
        const colors = ['#6B73FF', '#000DFF', '#FFD93D', '#FF9900', '#4CAF50', '#FF5722', '#E91E63'];
        const shapes = ['circle', 'square', 'triangle'];

        for (let i = 0; i < count; i++) {
            const confetti = document.createElement('div');
            const shape = shapes[Math.floor(Math.random() * shapes.length)];
            const color = colors[Math.floor(Math.random() * colors.length)];
            const size = Math.random() * 10 + 5;
            const startX = Math.random() * window.innerWidth;
            const endX = startX + (Math.random() - 0.5) * 200;
            const duration = Math.random() * 3 + 2;
            const delay = Math.random() * 0.5;

            confetti.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                background-color: ${color};
                top: -20px;
                left: ${startX}px;
                opacity: 1;
                border-radius: ${shape === 'circle' ? '50%' : '0'};
                transform: ${shape === 'triangle' ? 'rotate(45deg)' : 'rotate(0deg)'};
                animation: confettiFall ${duration}s ease-out ${delay}s forwards;
            `;

            this.container.appendChild(confetti);

            // Add custom animation
            const keyframes = `
                @keyframes confettiFall {
                    0% {
                        transform: translateY(0) translateX(0) rotate(0deg);
                        opacity: 1;
                    }
                    100% {
                        transform: translateY(${window.innerHeight + 100}px) translateX(${endX - startX}px) rotate(${Math.random() * 720}deg);
                        opacity: 0;
                    }
                }
            `;

            // Remove after animation
            setTimeout(() => {
                confetti.remove();
            }, (duration + delay) * 1000);
        }
    }

    burst(x, y, count = 30) {
        const colors = ['#6B73FF', '#000DFF', '#FFD93D', '#FF9900', '#4CAF50', '#FF5722', '#E91E63'];

        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            const color = colors[Math.floor(Math.random() * colors.length)];
            const angle = (Math.PI * 2 * i) / count;
            const velocity = Math.random() * 150 + 100;
            const size = Math.random() * 8 + 4;

            particle.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                background-color: ${color};
                top: ${y}px;
                left: ${x}px;
                border-radius: 50%;
                opacity: 1;
                pointer-events: none;
            `;

            this.container.appendChild(particle);

            const endX = x + Math.cos(angle) * velocity;
            const endY = y + Math.sin(angle) * velocity;

            particle.animate([
                { transform: 'translate(0, 0) scale(1)', opacity: 1 },
                { transform: `translate(${endX - x}px, ${endY - y}px) scale(0)`, opacity: 0 }
            ], {
                duration: 1000,
                easing: 'cubic-bezier(0, 0.5, 0.5, 1)'
            });

            setTimeout(() => particle.remove(), 1000);
        }
    }

    celebrate() {
        // Create multiple bursts
        this.createConfetti(100);
        setTimeout(() => this.createConfetti(50), 300);
        setTimeout(() => this.createConfetti(50), 600);
    }
}

// Particle Background System
class ParticleBackground {
    constructor() {
        this.container = document.getElementById('particles');
        if (!this.container) {
            this.container = document.createElement('div');
            this.container.id = 'particles';
            this.container.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                pointer-events: none;
                z-index: 0;
                overflow: hidden;
            `;
            document.body.insertBefore(this.container, document.body.firstChild);
        }
        this.createParticles();
    }

    createParticles() {
        const particleCount = 30;

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            const size = Math.random() * 4 + 2;
            const startX = Math.random() * window.innerWidth;
            const startY = Math.random() * window.innerHeight;
            const duration = Math.random() * 20 + 10;
            const delay = Math.random() * 5;

            particle.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                background: rgba(255, 255, 255, 0.3);
                border-radius: 50%;
                top: ${startY}px;
                left: ${startX}px;
                animation: particleFloat ${duration}s linear ${delay}s infinite;
                box-shadow: 0 0 10px rgba(255, 255, 255, 0.2);
            `;

            this.container.appendChild(particle);
        }

        // Add CSS animation
        if (!document.getElementById('particle-animation')) {
            const style = document.createElement('style');
            style.id = 'particle-animation';
            style.textContent = `
                @keyframes particleFloat {
                    0% {
                        transform: translateY(0) translateX(0);
                        opacity: 0;
                    }
                    10% {
                        opacity: 0.5;
                    }
                    90% {
                        opacity: 0.5;
                    }
                    100% {
                        transform: translateY(-100vh) translateX(${Math.random() * 100 - 50}px);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }
}

// Initialize on load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.confetti = new ConfettiSystem();
        window.particles = new ParticleBackground();
    });
} else {
    window.confetti = new ConfettiSystem();
    window.particles = new ParticleBackground();
}
