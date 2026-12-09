(function () {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const page = document.body.classList.contains('ai-agent-page');
  if (!page) return;

  function initializeNetwork() {
    const canvas = document.querySelector('[data-neural-field]');
    if (!canvas) return;

    const context = canvas.getContext('2d');
    if (!context) return;

    let width = 0;
    let height = 0;
    let nodes = [];
    let animationFrame = 0;

    function resize() {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.max(1, Math.floor(width * ratio));
      canvas.height = Math.max(1, Math.floor(height * ratio));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      nodes = Array.from({ length: Math.max(18, Math.floor(width / 54)) }, (_, index) => ({
        x: (width * ((index * 0.61803398875) % 1)),
        y: height * (((index + 2) * 0.38196601125) % 1),
        phase: index * 0.73,
        radius: index % 7 === 0 ? 2.2 : 1.2,
      }));
      draw(0);
    }

    function draw(timestamp) {
      context.clearRect(0, 0, width, height);
      const motion = reducedMotion.matches ? 0 : timestamp * 0.00008;

      nodes.forEach((node, index) => {
        const x = node.x + Math.sin(motion + node.phase) * 9;
        const y = node.y + Math.cos(motion * 0.8 + node.phase) * 7;

        for (let next = index + 1; next < nodes.length; next += 1) {
          const other = nodes[next];
          const otherX = other.x + Math.sin(motion + other.phase) * 9;
          const otherY = other.y + Math.cos(motion * 0.8 + other.phase) * 7;
          const distance = Math.hypot(otherX - x, otherY - y);
          if (distance < 165) {
            context.beginPath();
            context.moveTo(x, y);
            context.lineTo(otherX, otherY);
            context.strokeStyle = `rgba(75, 211, 244, ${0.13 * (1 - distance / 165)})`;
            context.lineWidth = 1;
            context.stroke();
          }
        }

        context.beginPath();
        context.arc(x, y, node.radius, 0, Math.PI * 2);
        context.fillStyle = index % 7 === 0 ? 'rgba(102, 235, 255, .7)' : 'rgba(84, 177, 224, .42)';
        context.fill();
      });

      if (!reducedMotion.matches) {
        animationFrame = window.requestAnimationFrame(draw);
      }
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    if (!reducedMotion.matches) animationFrame = window.requestAnimationFrame(draw);

    reducedMotion.addEventListener('change', function () {
      window.cancelAnimationFrame(animationFrame);
      if (reducedMotion.matches) draw(0);
      else animationFrame = window.requestAnimationFrame(draw);
    });
  }

  function initializeReveals() {
    const elements = document.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window) || reducedMotion.matches) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    document.documentElement.classList.add('reveal-ready');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px' });

    elements.forEach((element) => observer.observe(element));
  }

  function initializeArchitecture() {
    const nodes = Array.from(document.querySelectorAll('[data-architecture-flow] .arch-node'));
    if (!nodes.length || reducedMotion.matches) return;

    let activeIndex = 0;
    let timer = 0;

    function activate(index) {
      nodes.forEach((node, nodeIndex) => node.classList.toggle('is-active', nodeIndex === index));
      activeIndex = index;
    }

    function startCycle() {
      window.clearInterval(timer);
      activate(activeIndex);
      timer = window.setInterval(() => activate((activeIndex + 1) % nodes.length), 2300);
    }

    nodes.forEach((node, index) => {
      node.addEventListener('mouseenter', () => activate(index));
      node.addEventListener('focus', () => activate(index));
      node.addEventListener('mouseleave', startCycle);
      node.addEventListener('blur', startCycle);
    });

    startCycle();
  }

  function initializePrompts() {
    const input = document.querySelector('[data-zee-input]');
    if (!input) return;

    document.querySelectorAll('[data-agent-prompt]').forEach((button) => {
      button.addEventListener('click', () => {
        if (input.disabled) return;
        input.value = button.dataset.agentPrompt || '';
        document.querySelector('#free-demo')?.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'center' });
        input.focus({ preventScroll: true });
      });
    });
  }

  initializeNetwork();
  initializeReveals();
  initializeArchitecture();
  initializePrompts();
}());
