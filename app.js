class PresentationApp {
    constructor() {
        this.currentSlide = 1;
        this.totalSlides = 20;
        this.startTime = Date.now();
        this.isFullscreen = false;
        
        this.initializeElements();
        this.bindEvents();
        this.startTimer();
        this.updateProgress();
    }

    initializeElements() {
        // Navigation elements
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.slideSelect = document.getElementById('slideSelect');
        
        // Display elements
        this.currentSlideSpan = document.getElementById('currentSlide');
        this.totalSlidesSpan = document.getElementById('totalSlides');
        this.progressFill = document.getElementById('progressFill');
        this.timer = document.getElementById('timer');
        
        // Control buttons
        this.fullscreenBtn = document.getElementById('fullscreenBtn');
        this.printBtn = document.getElementById('printBtn');
        
        // Slides
        this.slides = document.querySelectorAll('.slide');
        
        // Answer reveal buttons
        this.revealButtons = document.querySelectorAll('.reveal-answer');
        
        // Notes section
        this.notesSection = document.getElementById('notesSection');
        
        // Update total slides display
        this.totalSlidesSpan.textContent = this.totalSlides;
    }

    bindEvents() {
        // Navigation button events
        this.prevBtn.addEventListener('click', () => this.previousSlide());
        this.nextBtn.addEventListener('click', () => this.nextSlide());
        
        // Slide select dropdown
        this.slideSelect.addEventListener('change', (e) => {
            this.goToSlide(parseInt(e.target.value));
        });
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeydown(e));
        
        // Control buttons
        this.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        this.printBtn.addEventListener('click', () => this.print());
        
        // Answer reveal buttons
        this.revealButtons.forEach(button => {
            button.addEventListener('click', (e) => this.revealAnswer(e));
        });
        
        // Prevent space bar from scrolling when used for navigation
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && e.target === document.body) {
                e.preventDefault();
            }
        });
    }

    handleKeydown(event) {
        switch(event.key) {
            case 'ArrowRight':
            case ' ': // Spacebar
                event.preventDefault();
                this.nextSlide();
                break;
            case 'ArrowLeft':
                event.preventDefault();
                this.previousSlide();
                break;
            case 'Home':
                event.preventDefault();
                this.goToSlide(1);
                break;
            case 'End':
                event.preventDefault();
                this.goToSlide(this.totalSlides);
                break;
            case 'F11':
                event.preventDefault();
                this.toggleFullscreen();
                break;
            case 'Escape':
                if (this.isFullscreen) {
                    event.preventDefault();
                    this.exitFullscreen();
                }
                break;
            // Number keys for quick slide navigation
            case '1':
            case '2':
            case '3':
            case '4':
            case '5':
            case '6':
            case '7':
            case '8':
            case '9':
                if (event.ctrlKey || event.metaKey) {
                    event.preventDefault();
                    const slideNum = parseInt(event.key);
                    if (slideNum <= this.totalSlides) {
                        this.goToSlide(slideNum);
                    }
                }
                break;
        }
    }

    nextSlide() {
        if (this.currentSlide < this.totalSlides) {
            this.goToSlide(this.currentSlide + 1);
        }
    }

    previousSlide() {
        if (this.currentSlide > 1) {
            this.goToSlide(this.currentSlide - 1);
        }
    }

    goToSlide(slideNumber) {
        if (slideNumber < 1 || slideNumber > this.totalSlides) {
            return;
        }
        
        // Hide current slide
        const currentSlideElement = document.querySelector('.slide.active');
        if (currentSlideElement) {
            currentSlideElement.classList.remove('active');
        }
        
        // Show new slide
        const newSlideElement = document.querySelector(`[data-slide="${slideNumber}"]`);
        if (newSlideElement) {
            newSlideElement.classList.add('active');
        }
        
        // Update current slide number
        this.currentSlide = slideNumber;
        
        // Update UI
        this.updateNavigation();
        this.updateProgress();
        this.updateSlideSelect();
        
        // Reset any revealed answers on slide change
        this.hideAllAnswers();
    }

    updateNavigation() {
        // Update slide counter
        this.currentSlideSpan.textContent = this.currentSlide;
        
        // Update navigation buttons
        this.prevBtn.disabled = this.currentSlide === 1;
        this.nextBtn.disabled = this.currentSlide === this.totalSlides;
    }

    updateProgress() {
        const progress = (this.currentSlide / this.totalSlides) * 100;
        this.progressFill.style.width = `${progress}%`;
    }

    updateSlideSelect() {
        this.slideSelect.value = this.currentSlide;
    }

    revealAnswer(event) {
        const button = event.target;
        const answerId = button.getAttribute('data-answer');
        const answerElement = document.getElementById(answerId);
        
        if (answerElement) {
            answerElement.classList.remove('hidden');
            button.style.display = 'none';
        }
    }

    hideAllAnswers() {
        // Hide all answers when changing slides
        const answers = document.querySelectorAll('.answer');
        const revealButtons = document.querySelectorAll('.reveal-answer');
        
        answers.forEach(answer => {
            answer.classList.add('hidden');
        });
        
        revealButtons.forEach(button => {
            button.style.display = 'inline-flex';
        });
    }

    startTimer() {
        setInterval(() => {
            const elapsed = Date.now() - this.startTime;
            const minutes = Math.floor(elapsed / 60000);
            const seconds = Math.floor((elapsed % 60000) / 1000);
            
            const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            this.timer.textContent = formattedTime;
        }, 1000);
    }

    toggleFullscreen() {
        if (this.isFullscreen) {
            this.exitFullscreen();
        } else {
            this.enterFullscreen();
        }
    }

    enterFullscreen() {
        const container = document.querySelector('.presentation-container');
        
        if (container.requestFullscreen) {
            container.requestFullscreen();
        } else if (container.webkitRequestFullscreen) {
            container.webkitRequestFullscreen();
        } else if (container.msRequestFullscreen) {
            container.msRequestFullscreen();
        }
        
        container.classList.add('fullscreen');
        this.isFullscreen = true;
        this.fullscreenBtn.textContent = 'Exit Fullscreen';
    }

    exitFullscreen() {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
        
        const container = document.querySelector('.presentation-container');
        container.classList.remove('fullscreen');
        this.isFullscreen = false;
        this.fullscreenBtn.textContent = 'Fullscreen';
    }

    print() {
        // Show all slides for printing
        this.slides.forEach(slide => {
            slide.style.display = 'block';
        });
        
        // Print the document
        window.print();
        
        // Restore normal slide display after printing
        setTimeout(() => {
            this.slides.forEach(slide => {
                slide.style.display = 'none';
            });
            document.querySelector('.slide.active').style.display = 'flex';
        }, 1000);
    }

    toggleNotes() {
        this.notesSection.classList.toggle('hidden');
    }

    // Activity-specific methods for enhanced interactivity
    startQuickTimer(duration = 60) {
        // For timed activities
        let timeLeft = duration;
        const quickTimer = document.createElement('div');
        quickTimer.className = 'quick-timer';
        quickTimer.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: var(--color-warning);
            color: white;
            padding: 10px 15px;
            border-radius: 8px;
            font-weight: bold;
            z-index: 1000;
        `;
        document.body.appendChild(quickTimer);
        
        const interval = setInterval(() => {
            quickTimer.textContent = `Time: ${timeLeft}s`;
            timeLeft--;
            
            if (timeLeft < 0) {
                clearInterval(interval);
                quickTimer.textContent = 'Time\'s up!';
                quickTimer.style.backgroundColor = 'var(--color-error)';
                setTimeout(() => {
                    document.body.removeChild(quickTimer);
                }, 2000);
            }
        }, 1000);
    }

    // Accessibility helpers
    announceSlideChange() {
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'sr-only';
        announcement.textContent = `Slide ${this.currentSlide} of ${this.totalSlides}`;
        document.body.appendChild(announcement);
        
        setTimeout(() => {
            document.body.removeChild(announcement);
        }, 1000);
    }
}

// Interactive features for specific slides
class InteractiveFeatures {
    constructor(app) {
        this.app = app;
        this.initializeInteractiveElements();
    }

    initializeInteractiveElements() {
        // Add click-to-reveal functionality for examples
        this.addClickRevealToExamples();
        
        // Add highlight effects for important terms
        this.addTermHighlighting();
        
        // Add practice mode for error identification
        this.addPracticeMode();
    }

    addClickRevealToExamples() {
        // Add interactive reveal to grammar examples
        const examples = document.querySelectorAll('.rule-box li');
        examples.forEach(example => {
            example.style.cursor = 'pointer';
            example.addEventListener('click', () => {
                example.style.backgroundColor = 'var(--color-bg-3)';
                example.style.border = '1px solid var(--color-success)';
                example.style.borderRadius = 'var(--radius-sm)';
            });
        });
    }

    addTermHighlighting() {
        // Highlight key terms when clicked
        const keyTerms = ['Correct', 'Clear', 'Concise', 'Coherent', 'Complete'];
        keyTerms.forEach(term => {
            const elements = document.querySelectorAll('h3, strong');
            elements.forEach(element => {
                if (element.textContent.includes(term)) {
                    element.style.cursor = 'pointer';
                    element.addEventListener('click', () => {
                        element.style.background = 'var(--color-primary)';
                        element.style.color = 'var(--color-btn-primary-text)';
                        element.style.padding = '2px 4px';
                        element.style.borderRadius = 'var(--radius-sm)';
                        
                        setTimeout(() => {
                            element.style.background = '';
                            element.style.color = '';
                            element.style.padding = '';
                            element.style.borderRadius = '';
                        }, 2000);
                    });
                }
            });
        });
    }

    addPracticeMode() {
        // Add a practice mode toggle for error identification slides
        const practiceSlides = [7, 8, 9]; // Article, Verb, and Mixed error slides
        
        if (practiceSlides.includes(this.app.currentSlide)) {
            this.createPracticeTimer();
        }
    }

    createPracticeTimer() {
        const timerButton = document.createElement('button');
        timerButton.textContent = 'Start 2-min Practice';
        timerButton.className = 'btn btn--secondary btn--sm';
        timerButton.style.position = 'absolute';
        timerButton.style.top = '10px';
        timerButton.style.right = '10px';
        
        const slideContent = document.querySelector('.slide.active .slide-content');
        if (slideContent) {
            slideContent.style.position = 'relative';
            slideContent.appendChild(timerButton);
            
            timerButton.addEventListener('click', () => {
                this.app.startQuickTimer(120); // 2 minutes
                timerButton.style.display = 'none';
            });
        }
    }
}

// Enhanced keyboard shortcuts
class KeyboardShortcuts {
    constructor(app) {
        this.app = app;
        this.registerShortcuts();
    }

    registerShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Only handle shortcuts when not typing in an input
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                return;
            }
            
            switch(true) {
                case e.key === 'h': // Help
                    this.showHelp();
                    break;
                case e.key === 'n': // Notes
                    this.app.toggleNotes();
                    break;
                case e.key === 'r': // Reveal all answers on current slide
                    this.revealAllAnswers();
                    break;
                case e.key === 't': // Start timer
                    this.app.startQuickTimer();
                    break;
                case e.key >= '1' && e.key <= '9' && e.altKey:
                    // Alt + number for quick slide jump
                    e.preventDefault();
                    const slideNum = parseInt(e.key);
                    if (slideNum <= this.app.totalSlides) {
                        this.app.goToSlide(slideNum);
                    }
                    break;
            }
        });
    }

    showHelp() {
        const helpModal = document.createElement('div');
        helpModal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            color: white;
        `;
        
        helpModal.innerHTML = `
            <div style="background: var(--color-surface); color: var(--color-text); padding: 30px; border-radius: 12px; max-width: 500px; border: 1px solid var(--color-border);">
                <h3>Keyboard Shortcuts</h3>
                <ul style="list-style: none; padding: 0;">
                    <li><strong>→ / Space:</strong> Next slide</li>
                    <li><strong>← :</strong> Previous slide</li>
                    <li><strong>Home:</strong> First slide</li>
                    <li><strong>End:</strong> Last slide</li>
                    <li><strong>F11:</strong> Toggle fullscreen</li>
                    <li><strong>Esc:</strong> Exit fullscreen</li>
                    <li><strong>h:</strong> Show this help</li>
                    <li><strong>n:</strong> Toggle notes</li>
                    <li><strong>r:</strong> Reveal all answers</li>
                    <li><strong>t:</strong> Start practice timer</li>
                    <li><strong>Alt + 1-9:</strong> Jump to slide</li>
                </ul>
                <button class="btn btn--primary" onclick="this.parentElement.parentElement.remove()">Close</button>
            </div>
        `;
        
        document.body.appendChild(helpModal);
        
        // Close on click outside
        helpModal.addEventListener('click', (e) => {
            if (e.target === helpModal) {
                helpModal.remove();
            }
        });
    }

    revealAllAnswers() {
        const currentSlide = document.querySelector('.slide.active');
        const answers = currentSlide.querySelectorAll('.answer');
        const buttons = currentSlide.querySelectorAll('.reveal-answer');
        
        answers.forEach(answer => answer.classList.remove('hidden'));
        buttons.forEach(button => button.style.display = 'none');
    }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const app = new PresentationApp();
    const interactiveFeatures = new InteractiveFeatures(app);
    const keyboardShortcuts = new KeyboardShortcuts(app);
    
    // Add some visual feedback for slide transitions
    const slides = document.querySelectorAll('.slide');
    slides.forEach(slide => {
        slide.addEventListener('animationend', () => {
            // Announce slide change for accessibility
            app.announceSlideChange();
        });
    });
    
    // Handle fullscreen change events
    document.addEventListener('fullscreenchange', () => {
        if (!document.fullscreenElement) {
            app.exitFullscreen();
        }
    });
    
    // Handle window resize for responsive adjustments
    window.addEventListener('resize', () => {
        // Adjust slide content if needed
        const activeSlide = document.querySelector('.slide.active');
        if (activeSlide) {
            // Trigger a reflow to ensure proper sizing
            activeSlide.style.display = 'none';
            activeSlide.offsetHeight; // Force reflow
            activeSlide.style.display = 'flex';
        }
    });
    
    // Add smooth scroll behavior for better UX
    document.documentElement.style.scrollBehavior = 'smooth';
    
    console.log('Academic Writing Workshop Presentation loaded successfully!');
    console.log('Press "h" for keyboard shortcuts help.');
});