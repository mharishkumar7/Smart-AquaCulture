document.addEventListener('DOMContentLoaded', () => {
    gsap.registerPlugin(ScrollTrigger);

    // Fade the hero out as we scroll down
    gsap.to('.workflow-hero', {
        opacity: 0,
        y: -100,
        scrollTrigger: {
            trigger: '.workflow-hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true
        }
    });

    const panels = [
        { id: '#panel-1', content: '.pk-1' },
        { id: '#panel-2', content: '.pk-2' },
        { id: '#panel-3', content: '.pk-3' },
        { id: '#panel-4', content: '.pk-4' },
        { id: '#panel-5', content: '.pk-5' },
        { id: '#panel-6', content: '.pk-6' }
    ];

    // For each panel, we pin it, fade it in, then fade it out.
    panels.forEach((panel, i) => {
        let tl = gsap.timeline({
            scrollTrigger: {
                trigger: panel.id,
                start: "top top",
                end: "+=120%", // Pin for viewport height
                pin: true,
                scrub: 1,
            }
        });

        // 1. Enter
        tl.to(panel.content, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.5,
            ease: "power2.out"
        });

        // 2. Hold (Do nothing for a bit while scrubbing)
        tl.to({}, { duration: 0.8 });

        // 3. Exit (Only if it's not the last panel)
        if (i !== panels.length - 1) {
            tl.to(panel.content, {
                opacity: 0,
                y: -50,
                scale: 0.95,
                duration: 0.5,
                ease: "power2.in"
            });
        }
    });
});
