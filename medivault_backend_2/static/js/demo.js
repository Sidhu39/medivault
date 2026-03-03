// Demo JavaScript
document.addEventListener('DOMContentLoaded', function() {
    let currentStep = 1;
    const totalSteps = 4;

    // Initialize demo
    initializeDemo();

    function initializeDemo() {
        setupEventListeners();
        showStep(1);
    }

    function setupEventListeners() {
        const prevBtn = document.getElementById('prevStepBtn');
        const nextBtn = document.getElementById('nextStepBtn');
        const resetBtn = document.getElementById('resetDemoBtn');

        if (prevBtn) {
            prevBtn.addEventListener('click', previousStep);
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', nextStep);
        }

        if (resetBtn) {
            resetBtn.addEventListener('click', resetDemo);
        }

        // Step navigation
        const stepButtons = document.querySelectorAll('.progress-step');
        stepButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const step = parseInt(this.dataset.step);
                showStep(step);
            });
        });
    }

    function showStep(stepNumber) {
        // Validate step number
        if (stepNumber < 1 || stepNumber > totalSteps) {
            return;
        }

        currentStep = stepNumber;

        // Update progress indicators
        const stepButtons = document.querySelectorAll('.progress-step');
        stepButtons.forEach(btn => {
            const step = parseInt(btn.dataset.step);
            if (step === currentStep) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // Update step content
        const stepContents = document.querySelectorAll('.demo-step');
        stepContents.forEach(content => {
            content.classList.remove('active');
        });

        const currentContent = document.getElementById(`demoStep${currentStep}`);
        if (currentContent) {
            currentContent.classList.add('active');
        }

        // Update navigation buttons
        updateNavigationButtons();

        // Add animation
        animateStepTransition();
    }

    function nextStep() {
        if (currentStep < totalSteps) {
            showStep(currentStep + 1);
        }
    }

    function previousStep() {
        if (currentStep > 1) {
            showStep(currentStep - 1);
        }
    }

    function resetDemo() {
        showStep(1);

        // Add reset animation
        const demoContent = document.querySelector('.demo-content');
        if (demoContent) {
            demoContent.style.opacity = '0';
            setTimeout(() => {
                demoContent.style.opacity = '1';
            }, 200);
        }
    }

    function updateNavigationButtons() {
        const prevBtn = document.getElementById('prevStepBtn');
        const nextBtn = document.getElementById('nextStepBtn');

        if (prevBtn) {
            prevBtn.disabled = (currentStep === 1);
            prevBtn.classList.toggle('disabled', currentStep === 1);
        }

        if (nextBtn) {
            if (currentStep === totalSteps) {
                nextBtn.innerHTML = `
                    <i class="fas fa-redo"></i>
                    Start Over
                `;
                nextBtn.onclick = () => showStep(1);
            } else {
                nextBtn.innerHTML = `
                    Next
                    <i class="fas fa-chevron-right"></i>
                `;
                nextBtn.onclick = nextStep;
            }
        }
    }

    function animateStepTransition() {
        const activeStep = document.querySelector('.demo-step.active');
        if (activeStep) {
            activeStep.style.opacity = '0';
            activeStep.style.transform = 'translateY(20px)';

            setTimeout(() => {
                activeStep.style.opacity = '1';
                activeStep.style.transform = 'translateY(0)';
            }, 100);
        }
    }

    // Auto-advance demo (optional)
    let autoAdvanceTimer = null;

    function startAutoAdvance() {
        stopAutoAdvance();
        autoAdvanceTimer = setInterval(() => {
            if (currentStep < totalSteps) {
                nextStep();
            } else {
                stopAutoAdvance();
            }
        }, 5000); // 5 seconds per step
    }

    function stopAutoAdvance() {
        if (autoAdvanceTimer) {
            clearInterval(autoAdvanceTimer);
            autoAdvanceTimer = null;
        }
    }

    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (e.key === 'ArrowLeft') {
            previousStep(1);
        } else if (e.key === 'ArrowRight') {
            nextStep(1);
        } else if (e.key === 'Home') {
            showStep(1);
        } else if (e.key === 'End') {
            showStep(totalSteps);
        }
    });
});