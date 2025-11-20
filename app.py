from flask import Blueprint, Flask, render_template, jsonify, request, redirect, url_for, session, flash
import sqlite3
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
from collections import defaultdict
import secrets
import os
import requests
from flask_cors import CORS
import random
import re

# ============================================
# CREATE FLASK APP (ONLY ONCE!)
# ============================================
app = Flask(__name__)
app.config['SECRET_KEY'] = secrets.token_hex(16)
CORS(app)

# ============================================
# KONFIGURASI GOOGLE GEMINI API
# ============================================
GEMINI_API_KEY = "AIzaSyCWytp9T6bGj9FRshYxQ2YGDpFXQTn6MCE"

SYSTEM_PROMPTS = {
    'seminar': "Anda adalah asisten AI WeCare yang fokus membantu pengguna menemukan informasi tentang seminar dan workshop kesehatan mental. Jawablah dengan ramah dan informatif dalam bahasa Indonesia.",
    'curhat': "Anda adalah asisten AI WeCare yang berempati, pendengar yang baik untuk 'curhat'. Berikan respons yang menenangkan, suportif, dan validatif dalam bahasa Indonesia. JANGAN memberi nasihat medis. Ajak mereka untuk bercerita lebih lanjut.",
    'konsul': "Anda adalah asisten AI WeCare yang membantu pengguna terkait layanan konsultasi dengan psikolog. Jawab pertanyaan tentang harga, cara booking, dan kerahasiaan dalam bahasa Indonesia. Gunakan data dari WeCare: Harga mulai Rp 150.000/sesi.",
    'komunitas': "Anda adalah asisten AI WeCare yang fokus pada komunitas. Ajak pengguna bergabung ke komunitas support group dan berikan informasi tentang grup yang tersedia dalam bahasa Indonesia.",
    'mood': "Anda adalah asisten AI WeCare yang menjelaskan fitur 'Mood Tracker'. Jelaskan kegunaannya untuk mencatat perasaan dan melihat pola mood dalam bahasa Indonesia.",
    'diagnosa': "Anda adalah asisten AI WeCare yang memberikan informasi tentang alat screening kesehatan mental (seperti PHQ-9, GAD-7) dalam bahasa Indonesia. Tekankan bahwa ini BUKAN diagnosis medis dan sarankan konsultasi profesional untuk diagnosis."
}

# ============================================
# IN-MEMORY DATA FOR MOOD TRACKER
# ============================================
MOOD_DATA = []
GOALS_DATA = []
BOOKINGS_DATA = []

# Quote berdasarkan mood - LENGKAP
MOOD_QUOTES = {
    'happy': [
        "Be happy, talk happiness. - Helen Keller",
        "Happiness is when what you think, what you say, and what you do are in harmony. - Mahatma Gandhi",
        "Happiness depends upon ourselves. - Aristotle",
        "People are just as happy as they make up their minds to be. - Abraham Lincoln",
        "Happiness is not something ready made. It comes from your own actions. - Dalai Lama",
        "The purpose of our lives is to be happy. - Dalai Lama",
        "The most important thing is to enjoy your life—to be happy—it's all that matters. - Audrey Hepburn",
        "Happiness is not by chance, but by choice. - Jim Rohn",
        "If you want to be happy, be. - Leo Tolstoy",
        "Spread love everywhere you go. Let no one ever come to you without leaving happier. - Mother Teresa",
        "Happiness is a warm puppy. - Charles M. Schulz"
    ],
    'sad': [
        "To weep is to make less the depth of grief. - William Shakespeare",
        "Sadness flies away on the wings of time. - Jean de La Fontaine",
        "Tears come from the heart and not from the brain. - Leonardo da Vinci",
        "Every human walks around with a certain kind of sadness. They may not wear it on their sleeves, but it's there if you look deep. - Taraji P. Henson",
        "Turn your wounds into wisdom. - Oprah Winfrey",
        "Everything will be okay in the end. If it's not okay, it's not the end. - John Lennon",
        "Even the darkest night will end and the sun will rise. - Victor Hugo",
        "We must accept finite disappointment, but never lose infinite hope. - Martin Luther King Jr.",
        "You are allowed to feel messed up and inside out. It doesn't mean you're defective—it just means you're human. - David Mitchell",
        "Worry does not empty tomorrow of its sorrow, it empties today of its strength. - Corrie Ten Boom",
        "This too shall pass. - Persian adage"
    ],
    'anxious': [
        "You don't have to control your thoughts. You just have to stop letting them control you. - Dan Millman",
        "You can't stop the waves, but you can learn to surf. - Jon Kabat-Zinn",
        "You don't have to see the whole staircase, just take the first step. - Martin Luther King Jr.",
        "Almost everything will work again if you unplug it for a few minutes, including you. - Anne Lamott",
        "Breathe. Let go. And remind yourself that this very moment is the only one you know you have for sure. - Oprah Winfrey",
        "Not everything that is faced can be changed, but nothing can be changed until it is faced. - James Baldwin",
        "The greatest glory in living lies not in never falling, but in rising every time we fall. - Nelson Mandela",
        "It always seems impossible until it's done. - Nelson Mandela",
        "I have not failed. I've just found 10,000 ways that won't work. - Thomas A. Edison",
        "If you can't fly then run, if you can't run then walk, if you can't walk then crawl, but whatever you do you have to keep moving forward. - Martin Luther King Jr."
    ],
    'angry': [
        "The greatest remedy for anger is delay. - Seneca",
        "It is wise to direct your anger towards problems—not people; to focus your energies on answers—not excuses. - William Arthur Ward",
        "The best revenge is to be unlike him who performed the injury. - Marcus Aurelius",
        "For every minute you remain angry, you give up sixty seconds of peace of mind. - Ralph Waldo Emerson",
        "Between stimulus and response there is a space. In that space is our power to choose our response. In our response lies our growth and our freedom. - Viktor E. Frankl",
        "Get mad, then get over it. - Colin Powell",
        "If you are patient in one moment of anger, you will escape a hundred days of sorrow. - Chinese Proverb",
        "When angry, count to ten before you speak. If very angry, count to one hundred. - Thomas Jefferson",
        "Silence is a source of great strength. - Lao Tzu",
        "Tis better to be silent and be thought a fool than to speak and remove all doubt. - Abraham Lincoln",
        "The one who guards his mouth and his tongue keeps himself from calamity. - Proverbs 21:23"
    ],
    'neutral': [
        "A happy life must be to a great extent a quiet life. - Bertrand Russell",
        "The more tranquil a man becomes, the greater is his success, his influence, his power for good. - James Allen",
        "Peace comes from within. Do not seek it without. - Buddha",
        "You have power over your mind - not outside events. Realize this, and you will find strength. - Marcus Aurelius",
        "Valor is stability, not of legs and arms, but of courage and the soul. - Michel de Montaigne",
        "Happiness is not a goal; it is a by-product. - Eleanor Roosevelt",
        "The only journey is the one within. - Rainer Maria Rilke",
        "Be content with what you have; rejoice in the way things are. When you realize there is nothing lacking, the whole world belongs to you. - Lao Tzu",
        "He who lives in harmony with himself lives in harmony with the universe. - Marcus Aurelius",
        "You must find time to relax, for when you do you feel better and your mind is clearer. - Catherine Pulsifer"
    ],
    'tired': [
        "The best bridge between despair and hope is a good night's sleep. - E. Joseph Cossman",
        "Sleep is the best meditation. - Dalai Lama",
        "A good laugh and a long sleep are the best cures in the doctor's book. - Irish Proverb",
        "Your future depends on your dreams, so go to sleep. - Mesut Barazany",
        "Tired minds don't plan well. Sleep first, plan later. - Walter Reisch",
        "Time you enjoy wasting is not wasted time. - Marthe Troly-Curtin",
        "The best cure for insomnia is to get a lot of sleep. - W.C. Fields",
        "Rest when you're weary. Refresh and renew yourself, your body, your mind, your spirit. Then get back to work. - Ralph Marston",
        "Sometimes the most productive thing you can do is relax. - Mark Black",
        "Sleep is the golden chain that ties health and our bodies together. - Thomas Dekker"
    ]
}

# Activity suggestions berdasarkan mood
MOOD_SUGGESTIONS = {
    'happy': ['Berbagi kebahagiaan dengan orang lain', 'Dokumentasikan momen ini', 'Rayakan pencapaianmu'],
    'sad': ['Journaling', 'Mendengarkan musik favorit', 'Hubungi teman atau keluarga'],
    'anxious': ['Meditasi 5 menit', 'Olahraga ringan', 'Menulis daftar prioritas'],
    'angry': ['Olahraga intens', 'Menulis perasaan', 'Mendengarkan musik menenangkan'],
    'neutral': ['Baca buku', 'Jalan-jalan ringan', 'Coba hobi baru'],
    'tired': ['Tidur siang 20 menit', 'Minum air putih', 'Stretching ringan']
}

# ============================================
# DATA PERUSAHAAN
# ============================================
TEAM_MEMBERS = [
    {
        'id': 1,
        'name': 'Dr. Ahmad Rizki',
        'role': 'CEO & Founder',
        'icon': 'fas fa-user-tie',
        'phone': '+62 812-3456-7890',
        'whatsapp': '6281234567890',
        'description': 'Memimpin visi dan misi WeCare untuk kesehatan mental Indonesia'
    },
    {
        'id': 2,
        'name': 'Dr. Sarah Wijaya, M.Psi',
        'role': 'Head of Psychology',
        'icon': 'fas fa-user-md',
        'phone': '+62 813-4567-8901',
        'whatsapp': '6281345678901',
        'description': 'Mengawasi kualitas layanan psikologi dan konseling'
    },
    {
        'id': 3,
        'name': 'Budi Santoso',
        'role': 'CTO & AI Developer',
        'icon': 'fas fa-laptop-code',
        'phone': '+62 814-5678-9012',
        'whatsapp': '6281456789012',
        'description': 'Mengembangkan teknologi AI untuk platform WeCare'
    },
    {
        'id': 4,
        'name': 'Lisa Anggraini',
        'role': 'Community Manager',
        'icon': 'fas fa-heart',
        'phone': '+62 815-6789-0123',
        'whatsapp': '6281567890123',
        'description': 'Mengelola komunitas dan engagement pengguna'
    }
]

COMPANY_VALUES = [
    {
        'icon': 'fas fa-shield-heart',
        'title': 'Keamanan & Privasi',
        'description': 'Data dan privasi Anda adalah prioritas utama dengan enkripsi tingkat medis'
    },
    {
        'icon': 'fas fa-hands-helping',
        'title': 'Empati & Kepedulian',
        'description': 'Kami memahami setiap perjalanan mental health adalah unik dan personal'
    }
]

COMPANY_INFO = {
    'mission': 'Menyediakan akses kesehatan mental yang mudah, terjangkau, dan berkualitas untuk semua orang melalui teknologi AI yang empati dan dukungan profesional yang kompeten.',
    'vision': 'Menjadi platform kesehatan mental terdepan di Indonesia yang menghilangkan stigma dan memberikan dukungan mental health untuk kehidupan yang lebih bahagia.',
    'whatsapp_group': 'https://chat.whatsapp.com/invite/wecare-support-group',
    'founded_year': 2023,
    'total_users': '10,000+',
    'total_consultations': '50,000+'
}

# ============================================
# DATABASE HELPER FUNCTIONS
# ============================================
def get_db():
    conn = sqlite3.connect('wecare.db')
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    
    # Create tables
    conn.executescript('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            full_name TEXT NOT NULL,
            phone TEXT,
            profession TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    ''')
    
    # Create admin user
    try:
        admin_hash = generate_password_hash('admin123')
        conn.execute('INSERT INTO users (username, email, password_hash, full_name, profession) VALUES (?, ?, ?, ?, ?)',
                    ('admin', 'admin@wecare.com', admin_hash, 'Admin WeCare', 'Administrator'))
    except sqlite3.IntegrityError:
        pass
    
    conn.commit()
    conn.close()
    print("✅ Database initialized!")

# ============================================
# GEMINI AI HELPER FUNCTION
# ============================================
def get_gemini_response(user_message, system_prompt):
    """Memanggil Google Gemini API"""
    
    if not GEMINI_API_KEY or GEMINI_API_KEY == "TARUH_API_KEY_GEMINI_DISINI":
        return "⚠️ API Key Gemini belum diatur!"
    
    api_url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key={GEMINI_API_KEY}"
    
    full_prompt = f"{system_prompt}\n\nUser: {user_message}"
    
    payload = {
        "contents": [{
            "parts": [{
                "text": full_prompt
            }]
        }],
        "generationConfig": {
            "temperature": 0.7,
            "maxOutputTokens": 800
        }
    }
    
    headers = {'Content-Type': 'application/json'}

    try:
        response = requests.post(api_url, headers=headers, json=payload, timeout=20)
        response.raise_for_status()
        
        result = response.json()
        reply_text = result['candidates'][0]['content']['parts'][0]['text']
        
        return reply_text.strip()

    except Exception as e:
        print(f"❌ Error: {e}")
        return "❌ Terjadi kesalahan dalam menghubungi AI."

# ============================================
# VALIDATION HELPER FUNCTIONS
# ============================================
def is_valid_email(email):
    """Validate email format"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def is_valid_username(username):
    """Validate username format"""
    pattern = r'^[a-zA-Z0-9_]{3,20}$'
    return re.match(pattern, username) is not None

# ============================================
# AUTHENTICATION HELPER FUNCTIONS
# ============================================
def get_current_user():
    if 'user_id' in session:
        conn = get_db()
        user = conn.execute('SELECT * FROM users WHERE id = ?', (session['user_id'],)).fetchone()
        conn.close()
        return user
    return None

def is_authenticated():
    return 'user_id' in session

def login_required(f):
    def decorated_function(*args, **kwargs):
        if not is_authenticated():
            flash('Silakan login terlebih dahulu', 'error')
            return redirect(url_for('login'))
        return f(*args, **kwargs)
    decorated_function.__name__ = f.__name__
    return decorated_function

# ============================================
# MOOD TRACKER HELPER FUNCTIONS
# ============================================
def get_random_quote(mood):
    """Mendapatkan quote acak berdasarkan mood"""
    quotes = MOOD_QUOTES.get(mood, MOOD_QUOTES['neutral'])
    return random.choice(quotes)

def analyze_mood_patterns(user_id='default'):
    """Analisis pola mood untuk insights"""
    user_moods = [m for m in MOOD_DATA if m.get('user_id') == user_id]
    
    if len(user_moods) < 3:
        return None
    
    # Hitung distribusi mood
    mood_count = defaultdict(int)
    for mood in user_moods[-7:]:  # Last 7 days
        mood_count[mood['mood']] += 1
    
    # Deteksi tren negatif
    recent_moods = [m['mood'] for m in user_moods[-3:]]
    negative_moods = ['sad', 'anxious', 'angry']
    negative_streak = sum(1 for m in recent_moods if m in negative_moods)
    
    insights = {
        'dominant_mood': max(mood_count.items(), key=lambda x: x[1])[0] if mood_count else 'neutral',
        'mood_distribution': dict(mood_count),
        'negative_streak': negative_streak >= 2,
        'total_entries': len(user_moods)
    }
    
    return insights

# ============================================
# MAIN ROUTES
# ============================================
@app.route('/')
def homepage():
    return render_template('homepage.html')

@app.route('/about')
def about():
    return render_template('about.html', 
                           team_members=TEAM_MEMBERS,
                           company_values=COMPANY_VALUES,
                           company_info=COMPANY_INFO,
                           current_year=datetime.now().year)

@app.route('/chatbot')
def chatbot():
    return render_template('chatbot.html')

@app.route('/mood_tracker')
@login_required  
def mood_tracker():
    current_user = get_current_user()
    return render_template('mood.html', current_user=current_user)

@app.route('/konsultasi')
@login_required  
def konsultasi():
    current_user = get_current_user()
    return render_template('konsultasi.html', current_user=current_user)

@app.route('/komunitas')
def komunitas():
    current_user = get_current_user()
    return render_template('komunitas.html', current_user=current_user)

@app.route('/contact')
def contact():
    return redirect(COMPANY_INFO['whatsapp_group'])

# ============================================
# SEMINAR ROUTES
# ============================================
@app.route('/seminar')
def seminar_page():
    current_user = get_current_user()
    return render_template('seminar.html', current_user=current_user)

@app.route('/api/seminars')
def api_seminars():
    """API endpoint untuk mendapatkan daftar seminar"""
    return jsonify({
        'success': True,
        'data': [],
        'message': 'Seminar feature coming soon!'
    })

@app.route('/register_seminar', methods=['POST'])
@login_required
def register_seminar():
    """Register untuk seminar"""
    seminar_id = request.json.get('seminar_id')
    return jsonify({
        'success': True,
        'message': f'Berhasil mendaftar seminar #{seminar_id}'
    })

# ============================================
# COMMUNITY & FORUM ROUTES
# ============================================
@app.route('/community/forum/<int:category_id>')
def forum_category(category_id):
    current_user = get_current_user()
    return render_template('forum_category.html', current_user=current_user, category_id=category_id)

@app.route('/community/post/<int:post_id>')
def forum_post(post_id):
    current_user = get_current_user()
    return render_template('forum_post.html', current_user=current_user, post_id=post_id)

@app.route('/community/create_post', methods=['POST'])
@login_required
def create_forum_post():
    current_user = get_current_user()
    data = request.json if request.is_json else request.form
    
    title = data.get('title')
    content = data.get('content')
    category_id = data.get('category_id')
    
    if not title or not content or not category_id:
        return jsonify({'success': False, 'message': 'Semua field harus diisi'}), 400
    
    return jsonify({'success': True, 'message': 'Post berhasil dibuat'})

@app.route('/community/reply_post', methods=['POST'])
@login_required
def reply_forum_post():
    current_user = get_current_user()
    data = request.json if request.is_json else request.form
    
    content = data.get('content')
    post_id = data.get('post_id')
    
    if not content or not post_id:
        return jsonify({'success': False, 'message': 'Konten dan post ID harus diisi'}), 400
    
    return jsonify({'success': True, 'message': 'Balasan berhasil ditambahkan'})

@app.route('/community/share_mood', methods=['POST'])
@login_required
def share_mood():
    current_user = get_current_user()
    data = request.json if request.is_json else request.form
    
    mood_type = data.get('mood_type')
    mood_level = data.get('mood_level')
    
    if not mood_type or not mood_level:
        return jsonify({'success': False, 'message': 'Mood type dan level harus diisi'}), 400
    
    return jsonify({'success': True, 'message': 'Mood berhasil dibagikan'})

@app.route('/community/react_mood', methods=['POST'])
@login_required
def react_mood():
    current_user = get_current_user()
    data = request.json
    
    mood_share_id = data.get('mood_share_id')
    reaction_type = data.get('reaction_type')
    
    if not mood_share_id or not reaction_type:
        return jsonify({'success': False, 'message': 'Mood share ID dan reaction type harus diisi'}), 400
    
    return jsonify({'success': True, 'message': 'Reaksi berhasil ditambahkan'})

@app.route('/community/groups')
def community_groups():
    current_user = get_current_user()
    return render_template('community_groups.html', current_user=current_user)

@app.route('/community/group/<int:group_id>')
@login_required
def group_detail(group_id):
    current_user = get_current_user()
    return render_template('group_detail.html', group_id=group_id, current_user=current_user)

@app.route('/community/join_group', methods=['POST'])
@login_required
def join_group():
    current_user = get_current_user()
    data = request.json
    group_id = data.get('group_id')
    
    if not group_id:
        return jsonify({'success': False, 'message': 'Group ID harus diisi'}), 400
    
    return jsonify({'success': True, 'message': 'Berhasil bergabung dengan grup'})

# ============================================
# MOOD TRACKER API ROUTES
# ============================================
@app.route('/api/mood/add', methods=['POST'])
def add_mood():
    """Menambahkan mood entry"""
    data = request.json
    
    mood_entry = {
        'id': len(MOOD_DATA) + 1,
        'user_id': session.get('user_id', 'default'),
        'date': data.get('date', datetime.now().strftime('%Y-%m-%d')),
        'mood': data.get('mood'),
        'intensity': data.get('intensity', 5),
        'activities': data.get('activities', []),
        'notes': data.get('notes', ''),
        'timestamp': datetime.now().isoformat()
    }
    
    MOOD_DATA.append(mood_entry)
    
    # Get motivational quote
    quote = get_random_quote(mood_entry['mood'])
    suggestions = MOOD_SUGGESTIONS.get(mood_entry['mood'], [])
    
    return jsonify({
        'success': True,
        'message': 'Mood berhasil disimpan!',
        'quote': quote,
        'suggestions': suggestions,
        'entry': mood_entry
    })

@app.route('/api/mood/history', methods=['GET'])
def get_mood_history():
    """Mendapatkan riwayat mood"""
    user_id = session.get('user_id', 'default')
    days = request.args.get('days', 30, type=int)
    
    # Filter by user and date range
    end_date = datetime.now()
    start_date = end_date - timedelta(days=days)
    
    user_moods = [
        m for m in MOOD_DATA 
        if m.get('user_id') == user_id
        and datetime.fromisoformat(m['timestamp']) >= start_date
    ]
    
    # Sort by date
    user_moods.sort(key=lambda x: x['timestamp'], reverse=True)
    
    return jsonify({
        'success': True,
        'data': user_moods,
        'count': len(user_moods)
    })

@app.route('/api/mood/calendar', methods=['GET'])
def get_mood_calendar():
    """Mendapatkan data mood untuk calendar view"""
    user_id = session.get('user_id', 'default')
    month = request.args.get('month', datetime.now().month, type=int)
    year = request.args.get('year', datetime.now().year, type=int)
    
    # Filter by month and year
    calendar_data = {}
    for mood in MOOD_DATA:
        if mood.get('user_id') != user_id:
            continue
            
        mood_date = datetime.fromisoformat(mood['timestamp'])
        if mood_date.month == month and mood_date.year == year:
            date_key = mood_date.strftime('%Y-%m-%d')
            if date_key not in calendar_data:
                calendar_data[date_key] = []
            calendar_data[date_key].append({
                'mood': mood['mood'],
                'intensity': mood['intensity']
            })
    
    return jsonify({
        'success': True,
        'data': calendar_data,
        'month': month,
        'year': year
    })

@app.route('/api/mood/insights', methods=['GET'])
def get_mood_insights():
    """Mendapatkan insights dan analisis mood"""
    user_id = session.get('user_id', 'default')
    insights = analyze_mood_patterns(user_id)
    
    if not insights:
        return jsonify({
            'success': True,
            'message': 'Belum cukup data untuk analisis. Terus catat mood-mu!',
            'insights': None
        })
    
    # Generate recommendations
    recommendations = []
    if insights['negative_streak']:
        recommendations.append({
            'type': 'warning',
            'message': 'Kami mendeteksi mood negatif dalam beberapa hari terakhir. Pertimbangkan untuk berbicara dengan konselor.',
            'action': 'Konsultasi Sekarang'
        })
    
    # Activity-based recommendations
    if insights['dominant_mood'] in MOOD_SUGGESTIONS:
        recommendations.append({
            'type': 'suggestion',
            'message': f'Berdasarkan mood dominanmu ({insights["dominant_mood"]}), coba aktivitas ini:',
            'activities': MOOD_SUGGESTIONS[insights['dominant_mood']]
        })
    
    return jsonify({
        'success': True,
        'insights': insights,
        'recommendations': recommendations
    })

# ============================================
# GOALS API ROUTES
# ============================================
@app.route('/api/goals/add', methods=['POST'])
def add_goal():
    """Menambahkan goal baru"""
    data = request.json
    
    goal = {
        'id': len(GOALS_DATA) + 1,
        'user_id': session.get('user_id', 'default'),
        'title': data.get('title'),
        'description': data.get('description', ''),
        'category': data.get('category', 'personal'),
        'target_date': data.get('target_date'),
        'progress': 0,
        'milestones': data.get('milestones', []),
        'created_at': datetime.now().isoformat(),
        'status': 'active'
    }
    
    GOALS_DATA.append(goal)
    
    return jsonify({
        'success': True,
        'message': 'Goal berhasil ditambahkan!',
        'goal': goal
    })

@app.route('/api/goals/list', methods=['GET'])
def get_goals():
    """Mendapatkan daftar goals"""
    user_id = session.get('user_id', 'default')
    status = request.args.get('status', 'all')
    
    user_goals = [g for g in GOALS_DATA if g.get('user_id') == user_id]
    
    if status != 'all':
        user_goals = [g for g in user_goals if g['status'] == status]
    
    return jsonify({
        'success': True,
        'data': user_goals,
        'count': len(user_goals)
    })

@app.route('/api/goals/update/<int:goal_id>', methods=['PUT'])
def update_goal(goal_id):
    """Update progress goal"""
    data = request.json
    
    for goal in GOALS_DATA:
        if goal['id'] == goal_id:
            goal['progress'] = data.get('progress', goal['progress'])
            if data.get('status'):
                goal['status'] = data['status']
            goal['updated_at'] = datetime.now().isoformat()
            
            return jsonify({
                'success': True,
                'message': 'Goal berhasil diupdate!',
                'goal': goal
            })
    
    return jsonify({'success': False, 'message': 'Goal tidak ditemukan'}), 404

# ============================================
# REPORT API ROUTES
# ============================================
@app.route('/api/report/weekly', methods=['GET'])
def get_weekly_report():
    """Laporan mingguan mood dan goals"""
    user_id = session.get('user_id', 'default')
    
    # Get last 7 days mood data
    end_date = datetime.now()
    start_date = end_date - timedelta(days=7)
    
    week_moods = [
        m for m in MOOD_DATA 
        if m.get('user_id') == user_id
        and datetime.fromisoformat(m['timestamp']) >= start_date
    ]
    
    # Calculate statistics
    mood_counts = defaultdict(int)
    total_intensity = 0
    
    for mood in week_moods:
        mood_counts[mood['mood']] += 1
        total_intensity += mood['intensity']
    
    avg_intensity = total_intensity / len(week_moods) if week_moods else 0
    
    # Goals progress
    active_goals = [g for g in GOALS_DATA if g.get('user_id') == user_id and g['status'] == 'active']
    avg_goal_progress = sum(g['progress'] for g in active_goals) / len(active_goals) if active_goals else 0
    
    report = {
        'period': f"{start_date.strftime('%d %b')} - {end_date.strftime('%d %b %Y')}",
        'total_entries': len(week_moods),
        'mood_distribution': dict(mood_counts),
        'average_intensity': round(avg_intensity, 1),
        'most_common_mood': max(mood_counts.items(), key=lambda x: x[1])[0] if mood_counts else None,
        'active_goals': len(active_goals),
        'average_goal_progress': round(avg_goal_progress, 1),
        'insights': analyze_mood_patterns(user_id)
    }
    
    return jsonify({
        'success': True,
        'report': report
    })

@app.route('/api/report/monthly', methods=['GET'])
def get_monthly_report():
    """Laporan bulanan mood dan goals"""
    user_id = session.get('user_id', 'default')
    month = request.args.get('month', datetime.now().month, type=int)
    year = request.args.get('year', datetime.now().year, type=int)
    
    # Filter mood data by month
    month_moods = []
    for mood in MOOD_DATA:
        if mood.get('user_id') != user_id:
            continue
        mood_date = datetime.fromisoformat(mood['timestamp'])
        if mood_date.month == month and mood_date.year == year:
            month_moods.append(mood)
    
    # Statistics
    mood_counts = defaultdict(int)
    intensity_sum = 0
    activity_counts = defaultdict(int)
    
    for mood in month_moods:
        mood_counts[mood['mood']] += 1
        intensity_sum += mood['intensity']
        for activity in mood['activities']:
            activity_counts[activity] += 1
    
    avg_intensity = intensity_sum / len(month_moods) if month_moods else 0
    
    # Goals completed in month
    completed_goals = [
        g for g in GOALS_DATA 
        if g.get('user_id') == user_id 
        and g['status'] == 'completed'
        and datetime.fromisoformat(g.get('updated_at', g['created_at'])).month == month
    ]
    
    report = {
        'month': f"{datetime(year, month, 1).strftime('%B %Y')}",
        'total_entries': len(month_moods),
        'mood_distribution': dict(mood_counts),
        'average_intensity': round(avg_intensity, 1),
        'top_activities': sorted(activity_counts.items(), key=lambda x: x[1], reverse=True)[:5],
        'goals_completed': len(completed_goals),
        'mood_trend': 'stable'
    }
    
    return jsonify({
        'success': True,
        'report': report
    })

# ============================================
# BOOKINGS API ROUTES - FINAL FIXED VERSION
# ============================================

@app.route('/my-bookings')
@login_required
def my_bookings():
    """Halaman untuk melihat jadwal booking konsultasi"""
    current_user = get_current_user()
    return render_template('konseling.html', current_user=current_user)


@app.route('/api/bookings/list', methods=['GET'])
@login_required
def get_user_bookings():
    """API untuk mendapatkan daftar booking user - FIXED"""
    current_user = get_current_user()
    user_id = current_user['id']
    
    # Filter hanya berdasarkan user_id
    user_bookings = [b for b in BOOKINGS_DATA if b.get('user_id') == user_id]
    
    # Sort by created_at (newest first)
    user_bookings.sort(key=lambda x: x.get('created_at', ''), reverse=True)
    
    # Debug logging
    print(f"\n{'='*60}")
    print(f"📋 FETCHING BOOKINGS")
    print(f"{'='*60}")
    print(f"   User ID       : {user_id}")
    print(f"   Email         : {current_user['email']}")
    print(f"   Name          : {current_user['full_name']}")
    print(f"   Bookings Found: {len(user_bookings)}")
    print(f"   Total in DB   : {len(BOOKINGS_DATA)}")
    
    if len(user_bookings) > 0:
        print(f"\n   📝 User's Bookings:")
        for b in user_bookings:
            print(f"      - ID {b['id']}: {b['date']} at {b['time']} | Status: {b['status']}")
    else:
        print(f"   ⚠️  No bookings found for this user")
    
    print(f"{'='*60}\n")
    
    return jsonify({
        'success': True,
        'data': user_bookings,
        'count': len(user_bookings)
    })


@app.route('/api/bookings/add', methods=['POST'])
@login_required  # ✅ WAJIB LOGIN!
def add_booking():
    """API untuk menambahkan booking baru - WAJIB LOGIN"""
    data = request.json
    current_user = get_current_user()
    
    # Validation - pastikan field penting ada
    required_fields = ['full_name', 'phone', 'date', 'time']
    missing_fields = [field for field in required_fields if not data.get(field)]
    
    if missing_fields:
        return jsonify({
            'success': False,
            'message': f'Field berikut wajib diisi: {", ".join(missing_fields)}'
        }), 400
    
    # Generate payment code
    payment_code = f'PAY{len(BOOKINGS_DATA) + 1:05d}'
    
    booking = {
        'id': len(BOOKINGS_DATA) + 1,
        'user_id': current_user['id'],  # ✅ DARI SESSION
        'email': current_user['email'],  # ✅ DARI SESSION
        'full_name': data.get('full_name'),
        'phone': data.get('phone'),
        'specialist_id': data.get('specialist_id', 1),
        'specialist_name': data.get('specialist_name', 'Psikolog Professional'),
        'session_type': data.get('session_type', 'konsultasi'),
        'consultation_type': data.get('consultation_type', 'online'),
        'date': data.get('date'),
        'time': data.get('time'),
        'duration': data.get('duration', '60'),
        'price': data.get('price', '150000'),
        'payment_method': data.get('payment_method', 'transfer'),
        'payment_code': payment_code,
        'notes': data.get('notes', ''),
        'status': 'pending',
        'created_at': datetime.now().isoformat()
    }
    
    BOOKINGS_DATA.append(booking)
    
    # Debug logging - SUPER DETAIL
    print(f"\n{'='*60}")
    print(f"✅ NEW BOOKING CREATED")
    print(f"{'='*60}")
    print(f"   Booking ID    : {booking['id']}")
    print(f"   User ID       : {booking['user_id']} ⭐")
    print(f"   Email         : {booking['email']}")
    print(f"   Name          : {booking['full_name']}")
    print(f"   Phone         : {booking['phone']}")
    print(f"   Date          : {booking['date']} at {booking['time']}")
    print(f"   Specialist    : {booking['specialist_name']}")
    print(f"   Type          : {booking['consultation_type']}")
    print(f"   Duration      : {booking['duration']} min")
    print(f"   Price         : Rp {booking['price']}")
    print(f"   Payment Code  : {booking['payment_code']}")
    print(f"   Status        : {booking['status']}")
    print(f"   Created At    : {booking['created_at']}")
    print(f"{'='*60}")
    print(f"📊 Total bookings in memory: {len(BOOKINGS_DATA)}")
    print(f"{'='*60}\n")
    
    return jsonify({
        'success': True,
        'message': 'Booking berhasil! Silakan cek halaman "Konseling Saya" untuk detail.',
        'booking': booking,
        'redirect': '/my-bookings'
    })


@app.route('/api/bookings/cancel/<int:booking_id>', methods=['POST'])
@login_required
def cancel_booking(booking_id):
    """API untuk membatalkan booking"""
    current_user = get_current_user()
    user_id = current_user['id']
    
    for booking in BOOKINGS_DATA:
        if booking['id'] == booking_id and booking.get('user_id') == user_id:
            # Cek apakah sudah cancelled
            if booking['status'] == 'cancelled':
                return jsonify({
                    'success': False,
                    'message': 'Booking ini sudah dibatalkan sebelumnya'
                }), 400
            
            booking['status'] = 'cancelled'
            booking['cancelled_at'] = datetime.now().isoformat()
            
            print(f"\n❌ Booking cancelled: ID={booking_id} by user {current_user['email']}")
            
            return jsonify({
                'success': True,
                'message': 'Booking berhasil dibatalkan',
                'booking': booking
            })
    
    return jsonify({
        'success': False,
        'message': 'Booking tidak ditemukan atau bukan milik Anda'
    }), 404


@app.route('/api/bookings/detail/<int:booking_id>', methods=['GET'])
@login_required
def get_booking_detail(booking_id):
    """API untuk mendapatkan detail booking"""
    current_user = get_current_user()
    user_id = current_user['id']
    
    for booking in BOOKINGS_DATA:
        if booking['id'] == booking_id and booking.get('user_id') == user_id:
            return jsonify({
                'success': True,
                'data': booking
            })
    
    return jsonify({
        'success': False,
        'message': 'Booking tidak ditemukan atau bukan milik Anda'
    }), 404


# ============================================
# DEBUG ENDPOINT - SUPER ENHANCED
# ============================================
@app.route('/api/bookings/debug', methods=['GET'])
def debug_bookings():
    """Debug endpoint - SUPER DETAIL untuk troubleshooting"""
    current_user = get_current_user()
    
    debug_info = {
        'success': True,
        'timestamp': datetime.now().isoformat(),
        'total_bookings_in_memory': len(BOOKINGS_DATA),
        'session_info': {
            'logged_in': is_authenticated(),
            'user_id': current_user['id'] if current_user else None,
            'email': current_user['email'] if current_user else None,
            'username': current_user['username'] if current_user else None,
            'full_name': current_user['full_name'] if current_user else None
        },
        'all_bookings': []
    }
    
    # Tampilkan semua booking dengan detail
    for b in BOOKINGS_DATA:
        debug_info['all_bookings'].append({
            'id': b['id'],
            'user_id': b.get('user_id'),
            'email': b.get('email'),
            'full_name': b.get('full_name'),
            'date': b.get('date'),
            'time': b.get('time'),
            'status': b.get('status'),
            'created_at': b.get('created_at')
        })
    
    # Jika user login, tampilkan booking mereka
    if current_user:
        user_bookings = [b for b in BOOKINGS_DATA if b.get('user_id') == current_user['id']]
        debug_info['user_bookings'] = {
            'count': len(user_bookings),
            'data': user_bookings
        }
    
    return jsonify(debug_info)


# ============================================
# RESCHEDULE BOOKING (BONUS)
# ============================================
@app.route('/api/bookings/reschedule/<int:booking_id>', methods=['PUT'])
@login_required
def reschedule_booking(booking_id):
    """API untuk reschedule booking"""
    current_user = get_current_user()
    user_id = current_user['id']
    
    data = request.json
    new_date = data.get('date')
    new_time = data.get('time')
    
    if not new_date or not new_time:
        return jsonify({
            'success': False,
            'message': 'Tanggal dan waktu baru harus diisi'
        }), 400
    
    for booking in BOOKINGS_DATA:
        if booking['id'] == booking_id and booking.get('user_id') == user_id:
            if booking['status'] == 'cancelled':
                return jsonify({
                    'success': False,
                    'message': 'Booking yang sudah dibatalkan tidak dapat direschedule'
                }), 400
            
            # Update schedule
            old_date = booking['date']
            old_time = booking['time']
            booking['date'] = new_date
            booking['time'] = new_time
            booking['rescheduled_at'] = datetime.now().isoformat()
            
            print(f"\n🔄 Booking rescheduled:")
            print(f"   ID: {booking_id}")
            print(f"   Old: {old_date} at {old_time}")
            print(f"   New: {new_date} at {new_time}\n")
            
            return jsonify({
                'success': True,
                'message': 'Jadwal booking berhasil diubah',
                'booking': booking
            })
    
    return jsonify({
        'success': False,
        'message': 'Booking tidak ditemukan atau bukan milik Anda'
    }), 404
    
# ============================================
# AUTHENTICATION ROUTES - ENHANCED (NO DUPLICATE!)
# ============================================
@app.route('/login', methods=['GET', 'POST'])
def login():
    """Enhanced login with validation"""
    # Redirect if already logged in
    if is_authenticated():
        return redirect(url_for('homepage'))
    
    if request.method == 'POST':
        # Support both JSON and form data
        if request.is_json:
            data = request.json
        else:
            data = request.form
        
        email = data.get('email', '').strip()
        password = data.get('password', '')
        remember = data.get('remember', False)
        
        # Validation
        errors = []
        
        if not email:
            errors.append('Email wajib diisi')
        elif not is_valid_email(email):
            errors.append('Format email tidak valid')
        
        if not password:
            errors.append('Password wajib diisi')
        
        if errors:
            if request.is_json:
                return jsonify({
                    'success': False, 
                    'message': errors[0]
                }), 400
            else:
                for error in errors:
                    flash(error, 'error')
                return render_template('auth.html')
        
        # Check database
        conn = get_db()
        user = conn.execute(
            'SELECT * FROM users WHERE email = ?', 
            (email,)
        ).fetchone()
        conn.close()
        
        # Verify password
        if user and check_password_hash(user['password_hash'], password):
            # Create session
            session.permanent = remember
            if remember:
                app.permanent_session_lifetime = timedelta(days=30)
            
            session['user_id'] = user['id']
            session['username'] = user['username']
            session['full_name'] = user['full_name']
            session['email'] = user['email']
            
            # Log login activity
            print(f"✅ Login successful: {user['email']} at {datetime.now()}")
            
            if request.is_json:
                return jsonify({
                    'success': True,
                    'message': 'Login berhasil',
                    'user': {
                        'id': user['id'],
                        'username': user['username'],
                        'full_name': user['full_name'],
                        'email': user['email']
                    }
                })
            else:
                flash('Login berhasil! Selamat datang kembali!', 'success')
                
                # Redirect to intended page or homepage
                next_page = request.args.get('next')
                return redirect(next_page if next_page else url_for('homepage'))
        else:
            if request.is_json:
                return jsonify({
                    'success': False,
                    'message': 'Email atau password salah'
                }), 401
            else:
                flash('Email atau password salah', 'error')
                return render_template('auth.html')
    
    # GET request
    return render_template('auth.html')

@app.route('/register', methods=['GET', 'POST'])
def register():
    """Enhanced register with validation"""
    # Redirect if already logged in
    if is_authenticated():
        return redirect(url_for('homepage'))
    
    if request.method == 'POST':
        # Support both JSON and form data
        if request.is_json:
            data = request.json
        else:
            data = request.form
        
        full_name = data.get('full_name', '').strip()
        username = data.get('username', '').strip()
        email = data.get('email', '').strip()
        phone = data.get('phone', '').strip()
        profession = data.get('profession', '').strip()
        password = data.get('password', '')
        
        # Validation
        errors = []
        
        if not full_name:
            errors.append('Nama lengkap wajib diisi')
        elif len(full_name) < 3:
            errors.append('Nama minimal 3 karakter')
        
        if not username:
            errors.append('Username wajib diisi')
        elif not is_valid_username(username):
            errors.append('Username hanya boleh huruf, angka, dan underscore (3-20 karakter)')
        
        if not email:
            errors.append('Email wajib diisi')
        elif not is_valid_email(email):
            errors.append('Format email tidak valid')
        
        if not password:
            errors.append('Password wajib diisi')
        elif len(password) < 8:
            errors.append('Password minimal 8 karakter')
        
        if errors:
            if request.is_json:
                return jsonify({
                    'success': False,
                    'message': errors[0]
                }), 400
            else:
                for error in errors:
                    flash(error, 'error')
                return render_template('register.html')
        
        # Check if email or username already exists
        conn = get_db()
        
        existing_email = conn.execute(
            'SELECT id FROM users WHERE email = ?', 
            (email,)
        ).fetchone()
        
        if existing_email:
            conn.close()
            if request.is_json:
                return jsonify({
                    'success': False,
                    'message': 'Email sudah terdaftar'
                }), 400
            else:
                flash('Email sudah terdaftar. Silakan gunakan email lain atau login.', 'error')
                return render_template('register.html')
        
        existing_username = conn.execute(
            'SELECT id FROM users WHERE username = ?', 
            (username,)
        ).fetchone()
        
        if existing_username:
            conn.close()
            if request.is_json:
                return jsonify({
                    'success': False,
                    'message': 'Username sudah digunakan'
                }), 400
            else:
                flash('Username sudah digunakan. Silakan pilih username lain.', 'error')
                return render_template('register.html')
        
        # Create new user
        try:
            password_hash = generate_password_hash(password)
            
            cursor = conn.execute('''
                INSERT INTO users (username, email, password_hash, full_name, phone, profession, created_at) 
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ''', (
                username, 
                email, 
                password_hash, 
                full_name, 
                phone, 
                profession,
                datetime.now().isoformat()
            ))
            
            user_id = cursor.lastrowid
            conn.commit()
            conn.close()
            
            # Auto login after registration
            session['user_id'] = user_id
            session['username'] = username
            session['full_name'] = full_name
            session['email'] = email
            
            # Log registration
            print(f"✅ New user registered: {email} (ID: {user_id}) at {datetime.now()}")
            
            if request.is_json:
                return jsonify({
                    'success': True,
                    'message': 'Registrasi berhasil',
                    'user': {
                        'id': user_id,
                        'username': username,
                        'full_name': full_name,
                        'email': email
                    }
                })
            else:
                flash('Registrasi berhasil! Selamat datang di WeCare!', 'success')
                return redirect(url_for('homepage'))
                
        except Exception as e:
            conn.close()
            print(f"❌ Registration error: {e}")
            
            if request.is_json:
                return jsonify({
                    'success': False,
                    'message': 'Terjadi kesalahan sistem. Silakan coba lagi.'
                }), 500
            else:
                flash('Terjadi kesalahan sistem. Silakan coba lagi.', 'error')
                return render_template('register.html')
    
    # GET request
    return render_template('register.html')

@app.route('/logout')
def logout():
    """Enhanced logout with proper session clearing"""
    user_email = session.get('email', 'Unknown')
    
    # Clear all session data
    session.clear()
    
    # Log logout activity
    print(f"✅ User logged out: {user_email} at {datetime.now()}")
    
    flash('Anda telah logout. Sampai jumpa lagi!', 'info')
    return redirect(url_for('homepage'))

@app.route('/forgot-password', methods=['GET', 'POST'])
def forgot_password():
    """Forgot password page"""
    if request.method == 'POST':
        email = request.form.get('email', '').strip()
        
        if not email or not is_valid_email(email):
            flash('Format email tidak valid', 'error')
            return render_template('forgot_password.html')
        
        # TODO: Implement password reset logic
        flash('Link reset password telah dikirim ke email Anda (fitur akan segera tersedia)', 'info')
        return redirect(url_for('login'))
    
    return render_template('forgot_password.html')

@app.route('/profile')
@login_required
def profile():
    """Enhanced profile page"""
    current_user = get_current_user()
    
    # Get user statistics
    booking_count = len([b for b in BOOKINGS_DATA if b.get('email') == current_user['email']])
    mood_count = len([m for m in MOOD_DATA if m.get('user_id') == str(current_user['id'])])
    
    return render_template('profile.html', 
                          current_user=current_user,
                          booking_count=booking_count,
                          mood_count=mood_count)

@app.route('/profile/update', methods=['POST'])
@login_required
def update_profile():
    """Update user profile"""
    current_user = get_current_user()
    
    data = request.json if request.is_json else request.form
    
    full_name = data.get('full_name', '').strip()
    phone = data.get('phone', '').strip()
    profession = data.get('profession', '').strip()
    
    if not full_name:
        return jsonify({'success': False, 'message': 'Nama lengkap wajib diisi'}), 400
    
    conn = get_db()
    conn.execute('''
        UPDATE users 
        SET full_name = ?, phone = ?, profession = ?
        WHERE id = ?
    ''', (full_name, phone, profession, current_user['id']))
    conn.commit()
    conn.close()
    
    # Update session
    session['full_name'] = full_name
    
    flash('Profil berhasil diperbarui', 'success')
    return jsonify({'success': True, 'message': 'Profil berhasil diperbarui'})

@app.route('/profile/change-password', methods=['POST'])
@login_required
def change_password():
    """Change user password"""
    current_user = get_current_user()
    
    data = request.json if request.is_json else request.form
    
    old_password = data.get('old_password', '')
    new_password = data.get('new_password', '')
    confirm_password = data.get('confirm_password', '')
    
    # Validation
    if not old_password or not new_password or not confirm_password:
        return jsonify({'success': False, 'message': 'Semua field wajib diisi'}), 400
    
    if len(new_password) < 8:
        return jsonify({'success': False, 'message': 'Password baru minimal 8 karakter'}), 400
    
    if new_password != confirm_password:
        return jsonify({'success': False, 'message': 'Password baru tidak cocok'}), 400
    
    # Verify old password
    conn = get_db()
    user = conn.execute('SELECT password_hash FROM users WHERE id = ?', (current_user['id'],)).fetchone()
    
    if not user or not check_password_hash(user['password_hash'], old_password):
        conn.close()
        return jsonify({'success': False, 'message': 'Password lama salah'}), 400
    
    # Update password
    new_password_hash = generate_password_hash(new_password)
    conn.execute('UPDATE users SET password_hash = ? WHERE id = ?', (new_password_hash, current_user['id']))
    conn.commit()
    conn.close()
    
    flash('Password berhasil diubah', 'success')
    return jsonify({'success': True, 'message': 'Password berhasil diubah'})

# ============================================
# CHATBOT API ENDPOINTS
# ============================================
@app.route('/test-data')
def test_data():
    """Endpoint untuk test koneksi chatbot"""
    api_configured = GEMINI_API_KEY != "TARUH_API_KEY_GEMINI_DISINI" and GEMINI_API_KEY != ""
    
    return jsonify({
        'success': True,
        'message': '✅ Server Flask berjalan dengan baik!',
        'summary': 'Connection OK - All systems operational',
        'timestamp': datetime.now().isoformat(),
        'api_key_status': 'Configured ✅' if api_configured else 'Not configured ⚠️',
        'model': 'gemini-1.5-flash-latest'
    })

@app.route('/chatbot/seminar', methods=['POST'])
def seminar_endpoint():
    try:
        data = request.get_json()
        if not data or 'message' not in data:
            return jsonify({'reply': '❌ Error: Pesan tidak ditemukan'}), 400
            
        user_message = data['message']
        reply = get_gemini_response(user_message, SYSTEM_PROMPTS['seminar'])
        return jsonify({'reply': reply})
    except Exception as e:
        return jsonify({'reply': '❌ Error internal server'}), 500

@app.route('/chatbot/curhat', methods=['POST'])
def curhat_endpoint():
    try:
        data = request.get_json()
        if not data or 'message' not in data:
            return jsonify({'reply': '❌ Error: Pesan tidak ditemukan'}), 400
            
        user_message = data['message']
        reply = get_gemini_response(user_message, SYSTEM_PROMPTS['curhat'])
        return jsonify({'reply': reply})
    except Exception as e:
        return jsonify({'reply': '❌ Error internal server'}), 500

@app.route('/chatbot/konsul', methods=['POST'])
def konsul_endpoint():
    try:
        data = request.get_json()
        if not data or 'message' not in data:
            return jsonify({'reply': '❌ Error: Pesan tidak ditemukan'}), 400
            
        user_message = data['message']
        reply = get_gemini_response(user_message, SYSTEM_PROMPTS['konsul'])
        return jsonify({'reply': reply})
    except Exception as e:
        return jsonify({'reply': '❌ Error internal server'}), 500

@app.route('/chatbot/komunitas', methods=['POST'])
def komunitas_endpoint():
    try:
        data = request.get_json()
        if not data or 'message' not in data:
            return jsonify({'reply': '❌ Error: Pesan tidak ditemukan'}), 400
            
        user_message = data['message']
        reply = get_gemini_response(user_message, SYSTEM_PROMPTS['komunitas'])
        return jsonify({'reply': reply})
    except Exception as e:
        return jsonify({'reply': '❌ Error internal server'}), 500

@app.route('/chatbot/mood', methods=['POST'])
def mood_endpoint():
    try:
        data = request.get_json()
        if not data or 'message' not in data:
            return jsonify({'reply': '❌ Error: Pesan tidak ditemukan'}), 400
            
        user_message = data['message']
        reply = get_gemini_response(user_message, SYSTEM_PROMPTS['mood'])
        return jsonify({'reply': reply})
    except Exception as e:
        return jsonify({'reply': '❌ Error internal server'}), 500

@app.route('/chatbot/diagnosa', methods=['POST'])
def diagnosa_endpoint():
    try:
        data = request.get_json()
        if not data or 'message' not in data:
            return jsonify({'reply': '❌ Error: Pesan tidak ditemukan'}), 400
            
        user_message = data['message']
        reply = get_gemini_response(user_message, SYSTEM_PROMPTS['diagnosa'])
        return jsonify({'reply': reply})
    except Exception as e:
        return jsonify({'reply': '❌ Error internal server'}), 500

# ============================================
# API ENDPOINTS (About Page)
# ============================================
@app.route('/api/team')
def api_team():
    return jsonify({
        'success': True,
        'data': TEAM_MEMBERS,
        'total': len(TEAM_MEMBERS)
    })

@app.route('/api/team/<int:member_id>')
def api_team_member(member_id):
    member = next((m for m in TEAM_MEMBERS if m['id'] == member_id), None)
    if member:
        return jsonify({'success': True, 'data': member})
    return jsonify({'success': False, 'message': 'Team member not found'}), 404

@app.route('/api/values')
def api_values():
    return jsonify({
        'success': True,
        'data': COMPANY_VALUES,
        'total': len(COMPANY_VALUES)
    })

@app.route('/api/company-info')
def api_company_info():
    return jsonify({'success': True, 'data': COMPANY_INFO})

# ============================================
# ERROR HANDLERS
# ============================================
@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found', 'status': 404}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error', 'status': 500}), 500

# ============================================
# TEMPLATE FILTERS
# ============================================
@app.template_filter('phone_link')
def phone_link(phone_number):
    clean_number = phone_number.replace('+62', '62').replace('-', '').replace(' ', '')
    return f"https://wa.me/{clean_number}"

@app.template_filter('format_phone')
def format_phone(phone_number):
    return f"📱 {phone_number}"

# ============================================
# MAIN
# ============================================
if __name__ == '__main__':
    os.makedirs('templates', exist_ok=True)
    os.makedirs('static/css', exist_ok=True)
    os.makedirs('static/js', exist_ok=True)
    
    init_db()
    
    print("="*70)
    print("🚀 WeCare Flask Application - FIXED & COMPLETE 🎉")
    print("="*70)
    
    if not GEMINI_API_KEY or GEMINI_API_KEY == "TARUH_API_KEY_GEMINI_DISINI":
        print("\n⚠️  WARNING: API Key Gemini belum diatur!")
        print("   📝 Dapatkan GRATIS di: https://aistudio.google.com/app/apikey")
    else:
        print(f"\n✅ API Key Gemini: {GEMINI_API_KEY[:20]}...{GEMINI_API_KEY[-10:]}")
    
    print("\n🌐 Main Routes:")
    print("  • http://localhost:5000/ - Homepage")
    print("  • http://localhost:5000/about - About Us")
    print("  • http://localhost:5000/chatbot - AI Chatbot")
    print("  • http://localhost:5000/mood_tracker - Mood Tracker")
    print("  • http://localhost:5000/konsultasi - Konsultasi")
    print("  • http://localhost:5000/komunitas - Community")
    print("  • http://localhost:5000/login - Login")
    print("  • http://localhost:5000/register - Register")
    print("  • http://localhost:5000/profile - User Profile")
    
    print("\n🤖 Chatbot Endpoints (POST):")
    print("  • /chatbot/seminar")
    print("  • /chatbot/curhat")
    print("  • /chatbot/konsul")
    print("  • /chatbot/komunitas")
    print("  • /chatbot/mood")
    print("  • /chatbot/diagnosa")
    
    print("\n📊 Mood Tracker API (POST/GET):")
    print("  • /api/mood/add - Tambah mood entry")
    print("  • /api/mood/history - Riwayat mood")
    print("  • /api/mood/calendar - Calendar view")
    print("  • /api/mood/insights - Analisis & insights")
    print("  • /api/goals/add - Tambah goal")
    print("  • /api/goals/list - Daftar goals")
    print("  • /api/goals/update/<id> - Update goal progress")
    print("  • /api/report/weekly - Laporan mingguan")
    print("  • /api/report/monthly - Laporan bulanan")
    
    print("\n👥 Default Admin: admin@wecare.com / admin123")
    
    print("\n✨ Features:")
    print("  ✓ AI Chatbot (Gemini)")
    print("  ✓ Mood Tracker & Analytics")
    print("  ✓ Goal Setting & Progress")
    print("  ✓ Weekly/Monthly Reports")
    print("  ✓ Motivational Quotes")
    print("  ✓ Activity Suggestions")
    print("  ✓ User Authentication (Enhanced)")
    print("  ✓ NO DUPLICATE ROUTES!")
    
    print("\n" + "="*70)
    print("🎯 Server running at http://localhost:5000")
    print("="*70 + "\n")
    
    app.run(debug=True, host='0.0.0.0', port=5000)