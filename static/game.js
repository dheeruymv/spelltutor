/**
 * Spell Tutor Game Logic
 * Adaptive learning system for ages 10-15
 */

class SpellTutor {
    constructor() {
        this.username = '';
        this.age = 10;
        this.userId = null;
        this.currentLetter = '';
        this.questions = [];
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.correctAnswers = 0;
        this.wrongAnswers = 0;
        this.maxScore = 25;
        this.nextRecommendedLetter = null;
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.showScreen('nameScreen');
        // Focus on name input
        document.getElementById('usernameInput').focus();
    }

    bindEvents() {
        // Name submission
        document.getElementById('nameSubmitBtn').addEventListener('click', () => {
            this.submitName();
        });

        document.getElementById('usernameInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.submitName();
            }
        });

        // Answer submission
        document.getElementById('submitAnswerBtn').addEventListener('click', () => {
            this.checkAnswer();
        });

        document.getElementById('answerInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.checkAnswer();
            }
        });

        // Skip button
        document.getElementById('skipBtn').addEventListener('click', () => {
            this.skipQuestion();
        });

        // Results actions
        document.getElementById('nextLetterBtn').addEventListener('click', () => {
            if (this.nextRecommendedLetter) {
                this.startGame(this.nextRecommendedLetter);
            } else {
                this.showLetterSelection();
            }
        });

        document.getElementById('retryLetterBtn').addEventListener('click', () => {
            this.startGame(this.currentLetter);
        });

        document.getElementById('backToLettersBtn').addEventListener('click', () => {
            this.showLetterSelection();
        });
    }

    async submitName() {
        const nameInput = document.getElementById('usernameInput');
        const ageInput = document.getElementById('ageInput');
        const name = nameInput.value.trim();
        const age = parseInt(ageInput.value);

        if (!name) {
            alert('Please enter your name!');
            nameInput.focus();
            return;
        }

        this.username = name;
        this.age = age;

        // Register user with backend
        try {
            const response = await fetch('/api/register-user', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    username: name,
                    age: age
                })
            });

            const data = await response.json();
            this.userId = data.user_id;

            this.loadLetters();
        } catch (error) {
            console.error('Error registering user:', error);
            // Continue anyway
            this.loadLetters();
        }
    }

    async loadLetters() {
        try {
            const response = await fetch('/api/letters');
            const data = await response.json();
            
            this.createAlphabetGrid(data.letters);
            this.showLetterSelection();
        } catch (error) {
            console.error('Error loading letters:', error);
            alert('Failed to load letters. Please refresh the page.');
        }
    }

    createAlphabetGrid(letters) {
        const grid = document.getElementById('alphabetGrid');
        grid.innerHTML = '';

        letters.forEach((letter, index) => {
            const btn = document.createElement('button');
            btn.className = 'letter-btn';
            btn.innerHTML = `<span>${letter}</span>`;
            
            // Staggered animation entrance
            btn.style.animation = `letterEntrance 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) ${index * 0.03}s both`;
            
            btn.addEventListener('click', () => {
                // Add click effect
                this.animateClick(btn);
                this.startGame(letter);
            });
            
            // Add hover sound effect placeholder
            btn.addEventListener('mouseenter', () => {
                this.playHoverSound();
            });
            
            grid.appendChild(btn);
        });
        
        // Add entrance animation CSS if not exists
        this.addLetterEntranceAnimation();
    }
    
    addLetterEntranceAnimation() {
        if (!document.getElementById('letter-entrance-style')) {
            const style = document.createElement('style');
            style.id = 'letter-entrance-style';
            style.textContent = `
                @keyframes letterEntrance {
                    from {
                        opacity: 0;
                        transform: translateY(30px) scale(0.8) rotate(-10deg);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0) scale(1) rotate(0deg);
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }
    
    animateClick(element) {
        element.style.transform = 'scale(0.9)';
        setTimeout(() => {
            element.style.transform = '';
        }, 150);
    }
    
    playHoverSound() {
        // Placeholder for sound effect
        // Can implement Web Audio API later
    }
    
    playSuccessSound() {
        // Placeholder for success sound
    }
    
    playErrorSound() {
        // Placeholder for error sound
    }

    showLetterSelection() {
        document.getElementById('playerName').textContent = this.username;
        this.showScreen('letterScreen');
    }

    async startGame(letter) {
        this.currentLetter = letter;
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.correctAnswers = 0;
        this.wrongAnswers = 0;

        try {
            const response = await fetch('/api/start-game', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    letter: letter,
                    age: this.age
                })
            });

            const data = await response.json();
            this.questions = data.questions;
            this.maxScore = data.maxScore;

            // Update UI
            document.getElementById('playerBadge').textContent = this.username;
            document.getElementById('currentLetter').textContent = letter;
            document.getElementById('totalQ').textContent = data.totalQuestions;

            this.showScreen('gameScreen');
            this.displayQuestion();
        } catch (error) {
            console.error('Error starting game:', error);
            alert('Failed to start game. Please try again.');
        }
    }

    displayQuestion() {
        if (this.currentQuestionIndex >= this.questions.length) {
            this.endGame();
            return;
        }

        const question = this.questions[this.currentQuestionIndex];

        // Update UI
        document.getElementById('scrambledWord').textContent = question.scrambled;
        document.getElementById('questionPoints').textContent = question.points;
        document.getElementById('pointsPlural').textContent = question.points > 1 ? 's' : '';
        document.getElementById('currentQ').textContent = this.currentQuestionIndex + 1;
        document.getElementById('scoreValue').textContent = this.score;

        // Set difficulty badge
        const badge = document.getElementById('difficultyBadge');
        badge.textContent = question.difficulty.toUpperCase();
        badge.className = 'difficulty-badge ' + question.difficulty;

        // Clear input and feedback
        document.getElementById('answerInput').value = '';
        document.getElementById('feedback').textContent = '';
        document.getElementById('feedback').className = 'feedback';
        
        // Focus on input
        document.getElementById('answerInput').focus();
    }

    checkAnswer() {
        const answerInput = document.getElementById('answerInput');
        const userAnswer = answerInput.value.trim().toLowerCase();
        const question = this.questions[this.currentQuestionIndex];
        const correctAnswer = question.word.toLowerCase();

        if (!userAnswer) {
            this.shakeElement(answerInput);
            this.showFeedback('Please type an answer!', 'wrong');
            return;
        }

        const feedback = document.getElementById('feedback');

        if (userAnswer === correctAnswer) {
            // Correct answer
            this.score += question.points;
            this.correctAnswers++;
            
            // Animate score update
            const scoreElement = document.getElementById('scoreValue');
            scoreElement.classList.add('score-pulse');
            setTimeout(() => scoreElement.classList.remove('score-pulse'), 400);
            
            this.showFeedback(`✓ Correct! +${question.points} point${question.points > 1 ? 's' : ''}`, 'correct');
            
            // Trigger confetti
            if (window.confetti) {
                const inputRect = answerInput.getBoundingClientRect();
                window.confetti.burst(
                    inputRect.left + inputRect.width / 2,
                    inputRect.top + inputRect.height / 2,
                    20
                );
            }
            
            // Success animation on input
            answerInput.style.borderColor = '#4CAF50';
            answerInput.style.backgroundColor = 'rgba(76, 175, 80, 0.1)';
            
            this.playSuccessSound();
            
            setTimeout(() => {
                answerInput.style.borderColor = '';
                answerInput.style.backgroundColor = '';
                this.nextQuestion();
            }, 1500);
        } else {
            // Wrong answer
            this.wrongAnswers++;
            this.showFeedback(`✗ Wrong! The answer was: ${question.word}`, 'wrong');
            
            // Shake animation
            this.shakeElement(answerInput);
            answerInput.style.borderColor = '#f44336';
            
            this.playErrorSound();
            
            setTimeout(() => {
                answerInput.style.borderColor = '';
                this.nextQuestion();
            }, 2500);
        }
    }
    
    shakeElement(element) {
        element.style.animation = 'shake 0.5s';
        setTimeout(() => {
            element.style.animation = '';
        }, 500);
        
        // Add shake animation if not exists
        if (!document.getElementById('shake-animation')) {
            const style = document.createElement('style');
            style.id = 'shake-animation';
            style.textContent = `
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
                    20%, 40%, 60%, 80% { transform: translateX(10px); }
                }
            `;
            document.head.appendChild(style);
        }
    }

    skipQuestion() {
        const question = this.questions[this.currentQuestionIndex];
        this.wrongAnswers++;
        this.showFeedback(`⏭ Skipped! The answer was: ${question.word}`, 'wrong');
        
        setTimeout(() => {
            this.nextQuestion();
        }, 2000);
    }

    showFeedback(message, type) {
        const feedback = document.getElementById('feedback');
        feedback.textContent = message;
        feedback.className = 'feedback ' + type;
    }

    nextQuestion() {
        this.currentQuestionIndex++;
        this.displayQuestion();
    }

    async endGame() {
        // Submit results to backend
        try {
            const resultResponse = await fetch('/api/submit-results', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    letter: this.currentLetter,
                    correct: this.correctAnswers,
                    total: this.questions.length,
                    score: this.score
                })
            });

            const resultData = await resultResponse.json();
            this.nextRecommendedLetter = resultData.next_letter;

            // Get performance message
            const perfResponse = await fetch('/api/performance-message', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    score: this.score,
                    maxScore: this.maxScore
                })
            });

            const perfData = await perfResponse.json();

            // Update results screen
            document.getElementById('completedLetter').textContent = this.currentLetter;
            document.getElementById('finalScoreValue').textContent = this.score;
            document.getElementById('correctCount').textContent = this.correctAnswers;
            document.getElementById('wrongCount').textContent = this.wrongAnswers;

            const perfBadge = document.getElementById('performanceBadge');
            perfBadge.textContent = perfData.message;
            perfBadge.className = 'performance-badge ' + perfData.level;

            // Update next letter button
            if (this.nextRecommendedLetter) {
                document.getElementById('nextLetterDisplay').textContent = this.nextRecommendedLetter;
                document.getElementById('nextLetterBtn').style.display = 'block';
            } else {
                document.getElementById('nextLetterBtn').style.display = 'none';
            }

            // Update retry button
            document.getElementById('currentLetterRetry').textContent = this.currentLetter;

            this.showScreen('resultsScreen');
        } catch (error) {
            console.error('Error ending game:', error);
            // Fallback display
            document.getElementById('completedLetter').textContent = this.currentLetter;
            document.getElementById('finalScoreValue').textContent = this.score;
            document.getElementById('correctCount').textContent = this.correctAnswers;
            document.getElementById('wrongCount').textContent = this.wrongAnswers;
            document.getElementById('performanceBadge').textContent = 'Game Complete!';
            document.getElementById('currentLetterRetry').textContent = this.currentLetter;
            
            this.showScreen('resultsScreen');
        }
    }

    showScreen(screenId) {
        // Get current active screen
        const currentScreen = document.querySelector('.screen.active');
        
        if (currentScreen) {
            // Add fade-out animation
            currentScreen.classList.add('fade-out');
            
            setTimeout(() => {
                currentScreen.classList.remove('active', 'fade-out');
                
                // Show new screen
                const newScreen = document.getElementById(screenId);
                newScreen.classList.add('active');
                
                // Special entrance for results screen
                if (screenId === 'resultsScreen' && window.confetti) {
                    setTimeout(() => {
                        if (this.score >= this.maxScore * 0.7) {
                            window.confetti.celebrate();
                        }
                    }, 300);
                }
            }, 400);
        } else {
            // First screen, no transition
            document.getElementById(screenId).classList.add('active');
        }
    }
}

// Initialize the game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new SpellTutor();
});
