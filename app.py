from flask import Flask, render_template, jsonify, request, session
from word_database import get_words_for_letter, get_all_letters
import random
import secrets

app = Flask(__name__)
app.secret_key = secrets.token_hex(16)  # For session management

# Store user progress (in production, use a database)
user_progress = {}

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/letters')
def get_letters():
    """Get all available letters."""
    return jsonify({'letters': get_all_letters()})

@app.route('/api/register-user', methods=['POST'])
def register_user():
    """Register a new user with age information."""
    data = request.json
    username = data.get('username', 'Player')
    age = data.get('age', 10)
    
    # Create user session
    user_id = f"{username}_{secrets.token_hex(4)}"
    session['user_id'] = user_id
    
    # Initialize user progress
    user_progress[user_id] = {
        'username': username,
        'age': age,
        'letters_completed': [],
        'total_correct': 0,
        'total_attempts': 0,
        'current_letter': None
    }
    
    return jsonify({
        'user_id': user_id,
        'username': username,
        'age': age
    })

@app.route('/api/start-game', methods=['POST'])
def start_game():
    """Start a new game for a letter with adaptive difficulty."""
    data = request.json
    letter = data.get('letter', 'A')
    user_id = session.get('user_id')
    age = data.get('age', 10)
    
    # Get user's performance history
    performance_history = None
    if user_id and user_id in user_progress:
        user_data = user_progress[user_id]
        user_data['current_letter'] = letter
        age = user_data.get('age', age)
        
        # Calculate performance for adaptive difficulty
        if user_data['total_attempts'] > 0:
            performance_history = {
                'correct': user_data['total_correct'],
                'total': user_data['total_attempts']
            }
    
    # Get words using adaptive algorithm
    word_data = get_words_for_letter(letter, age=age, performance_history=performance_history)
    
    if not word_data:
        return jsonify({'error': 'Invalid letter'}), 400
    
    # Scramble the words
    questions = []
    for word_info in word_data['words']:
        word = word_info['word']
        scrambled = ''.join(random.sample(word, len(word)))
        
        # Ensure it's actually scrambled
        attempts = 0
        while scrambled.lower() == word.lower() and len(word) > 1 and attempts < 10:
            scrambled = ''.join(random.sample(word, len(word)))
            attempts += 1
        
        questions.append({
            'word': word,
            'scrambled': scrambled.upper(),
            'points': word_info['points'],
            'difficulty': word_info['difficulty']
        })
    
    game_data = {
        'letter': letter,
        'questions': questions,
        'maxScore': word_data['total_possible_score'],
        'totalQuestions': len(questions),
        'distribution': word_data['distribution']
    }
    
    return jsonify(game_data)

@app.route('/api/submit-results', methods=['POST'])
def submit_results():
    """Submit game results and update user progress."""
    data = request.json
    user_id = session.get('user_id')
    
    if user_id and user_id in user_progress:
        user_data = user_progress[user_id]
        
        # Update progress
        correct = data.get('correct', 0)
        total = data.get('total', 0)
        letter = data.get('letter')
        
        user_data['total_correct'] += correct
        user_data['total_attempts'] += total
        
        if letter and letter not in user_data['letters_completed']:
            user_data['letters_completed'].append(letter)
        
        # Get next recommended letter
        next_letter = get_next_letter(user_data['letters_completed'])
        
        return jsonify({
            'success': True,
            'next_letter': next_letter,
            'letters_completed': len(user_data['letters_completed']),
            'overall_accuracy': round((user_data['total_correct'] / max(user_data['total_attempts'], 1)) * 100, 1)
        })
    
    return jsonify({'success': True, 'next_letter': None})

@app.route('/api/performance-message', methods=['POST'])
def get_performance_message():
    """Get performance message based on score."""
    data = request.json
    score = data.get('score', 0)
    max_score = data.get('maxScore', 25)
    
    percentage = (score / max_score) * 100 if max_score > 0 else 0
    
    # Age-appropriate feedback messages
    if percentage >= 90:
        message = "🌟 FANTASTIC! You're a spelling superstar!"
        level = "fantastic"
    elif percentage >= 75:
        message = "⭐ EXCELLENT! You're doing amazing!"
        level = "excellent"
    elif percentage >= 60:
        message = "👍 GOOD JOB! Keep up the great work!"
        level = "good"
    elif percentage >= 40:
        message = "💪 NICE TRY! Practice makes perfect!"
        level = "can-do-better"
    else:
        message = "📚 KEEP GOING! You're learning!"
        level = "needs-practice"
    
    return jsonify({
        'message': message,
        'level': level,
        'percentage': round(percentage, 1)
    })

def get_next_letter(completed_letters):
    """Determine the next recommended letter."""
    all_letters = get_all_letters()
    
    for letter in all_letters:
        if letter not in completed_letters:
            return letter
    
    # If all completed, return first letter
    return all_letters[0] if all_letters else None

if __name__ == '__main__':
    app.run(debug=True, port=5000)
