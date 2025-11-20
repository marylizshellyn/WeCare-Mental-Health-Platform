
        // Toggle Mobile Menu
        function toggleMenu() {
            const navMenu = document.getElementById('navMenu');
            const hamburger = document.getElementById('hamburger');
            navMenu.classList.toggle('active');
            hamburger.classList.toggle('active');
        }

        // Close menu when clicking outside
        document.addEventListener('click', function (event) {
            const navMenu = document.getElementById('navMenu');
            const hamburger = document.getElementById('hamburger');
            const isClickInside = hamburger.contains(event.target) || navMenu.contains(event.target);

            if (!isClickInside && navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                hamburger.classList.remove('active');
            }
        });

        // State Management
        let currentMood = null;
        let currentIntensity = 5;
        let selectedActivities = [];
        let currentDate = new Date();
        let moodData = [];
        let goalsData = [];

        // Switch Tab Function
        function switchTab(tabName) {
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
            });
            document.querySelectorAll('.tab-btn').forEach(btn => {
                btn.classList.remove('active');
            });

            document.getElementById(tabName + 'Tab').classList.add('active');
            event.target.classList.add('active');

            if (tabName === 'calendar') {
                loadCalendar();
            } else if (tabName === 'goals') {
                loadGoals();
            } else if (tabName === 'reports') {
                loadReports();
            }
        }

        // Mood Selection
        function selectMood(mood) {
            currentMood = mood;
            document.querySelectorAll('.mood-option').forEach(option => {
                option.classList.remove('selected');
            });
            event.target.closest('.mood-option').classList.add('selected');
        }

        // Intensity Slider
        function updateIntensity(value) {
            currentIntensity = parseInt(value);
            document.getElementById('intensityValue').textContent = value + '/10';
            document.getElementById('intensityLabel').textContent = '(' + value + '/10)';
        }

        // Activity Toggle
        function toggleActivity(element, activity) {
            element.classList.toggle('selected');
            if (selectedActivities.includes(activity)) {
                selectedActivities = selectedActivities.filter(a => a !== activity);
            } else {
                selectedActivities.push(activity);
            }
        }

        // Submit Mood
        async function submitMood() {
            if (!currentMood) {
                alert('Pilih mood terlebih dahulu!');
                return;
            }

            const moodEntry = {
                date: new Date().toISOString().split('T')[0],
                mood: currentMood,
                intensity: currentIntensity,
                activities: selectedActivities,
                notes: document.getElementById('moodNotes').value
            };

            try {
                const response = await fetch('/api/mood/add', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(moodEntry)
                });

                const data = await response.json();

                if (data.success) {
                    displayQuote(data.quote, data.suggestions);
                    resetMoodForm();
                    moodData.push(data.entry);
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Terjadi kesalahan. Silakan coba lagi.');
            }
        }

        // Display Quote
        function displayQuote(quote, suggestions) {
            const quoteDisplay = document.getElementById('quoteDisplay');
            const quoteText = document.getElementById('quoteText');
            const suggestionsBox = document.getElementById('suggestionsBox');
            const suggestionsList = document.getElementById('suggestionsList');

            quoteText.textContent = quote;
            quoteDisplay.classList.add('show');

            if (suggestions && suggestions.length > 0) {
                suggestionsBox.style.display = 'block';
                suggestionsList.innerHTML = suggestions.map(s => `<li>${s}</li>`).join('');
            }

            setTimeout(() => {
                quoteDisplay.classList.remove('show');
            }, 8000);
        }

        // Reset Mood Form
        function resetMoodForm() {
            currentMood = null;
            currentIntensity = 5;
            selectedActivities = [];

            document.querySelectorAll('.mood-option').forEach(option => {
                option.classList.remove('selected');
            });
            document.querySelectorAll('.activity-tag').forEach(tag => {
                tag.classList.remove('selected');
            });
            document.getElementById('intensitySlider').value = 5;
            document.getElementById('moodNotes').value = '';
            updateIntensity(5);
        }

        // Load Calendar
        async function loadCalendar() {
            const month = currentDate.getMonth() + 1;
            const year = currentDate.getFullYear();

            try {
                const response = await fetch(`/api/mood/calendar?month=${month}&year=${year}`);
                const data = await response.json();

                if (data.success) {
                    renderCalendar(data.data, month, year);
                }
            } catch (error) {
                console.error('Error loading calendar:', error);
            }
        }

        // Render Calendar
        function renderCalendar(moodData, month, year) {
            const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
                'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

            document.getElementById('calendarTitle').textContent = `${monthNames[month - 1]} ${year}`;

            const firstDay = new Date(year, month - 1, 1).getDay();
            const daysInMonth = new Date(year, month, 0).getDate();

            let calendarHTML = '';

            const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
            dayNames.forEach(day => {
                calendarHTML += `<div class="calendar-day-header">${day}</div>`;
            });

            for (let i = 0; i < firstDay; i++) {
                calendarHTML += '<div class="calendar-day"></div>';
            }

            const today = new Date();
            for (let day = 1; day <= daysInMonth; day++) {
                const dateKey = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const isToday = today.getDate() === day && today.getMonth() === month - 1 && today.getFullYear() === year;
                const hasMood = moodData[dateKey];

                let dayClass = 'calendar-day';
                if (isToday) dayClass += ' today';
                if (hasMood) dayClass += ' has-mood';

                let moodIndicator = '';
                if (hasMood && hasMood.length > 0) {
                    const moodIcons = {
                        'happy': '😊',
                        'sad': '😢',
                        'anxious': '😰',
                        'angry': '😠',
                        'neutral': '😐',
                        'tired': '😴'
                    };
                    moodIndicator = `<div class="mood-indicator">${moodIcons[hasMood[0].mood] || '📝'}</div>`;
                }

                calendarHTML += `<div class="${dayClass}">${day}${moodIndicator}</div>`;
            }

            document.getElementById('calendarGrid').innerHTML = calendarHTML;
        }

        // Change Month
        function changeMonth(direction) {
            currentDate.setMonth(currentDate.getMonth() + direction);
            loadCalendar();
        }

        // Add Goal
        async function addGoal() {
            const title = document.getElementById('goalTitle').value;
            if (!title) {
                alert('Masukkan judul goal!');
                return;
            }

            const goalData = {
                title: title,
                description: document.getElementById('goalDescription').value,
                category: document.getElementById('goalCategory').value,
                target_date: document.getElementById('goalDate').value
            };

            try {
                const response = await fetch('/api/goals/add', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(goalData)
                });

                const data = await response.json();

                if (data.success) {
                    alert('Goal berhasil ditambahkan!');
                    goalsData.push(data.goal);
                    loadGoals();

                    document.getElementById('goalTitle').value = '';
                    document.getElementById('goalDescription').value = '';
                    document.getElementById('goalDate').value = '';
                }
            } catch (error) {
                console.error('Error:', error);
            }
        }

        // Load Goals
        async function loadGoals() {
            try {
                const response = await fetch('/api/goals/list');
                const data = await response.json();

                if (data.success) {
                    goalsData = data.data;
                    renderGoals(goalsData);
                }
            } catch (error) {
                console.error('Error loading goals:', error);
            }
        }

        // Render Goals
        function renderGoals(goals) {
            const goalsList = document.getElementById('goalsList');

            if (goals.length === 0) {
                goalsList.innerHTML = '<p style="text-align: center; color: #666;">Belum ada goal. Yuk tambahkan goal pertamamu!</p>';
                return;
            }

            goalsList.innerHTML = goals.map(goal => `
                <div class="goal-card">
                    <div class="goal-header">
                        <h3 class="goal-title">${goal.title}</h3>
                        <span class="goal-category">${goal.category}</span>
                    </div>
                    <p style="color: #666; margin-bottom: 10px;">${goal.description}</p>
                    <p style="color: #999; font-size: 0.9rem;">Target: ${formatDate(goal.target_date)}</p>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${goal.progress}%"></div>
                    </div>
                    <div class="progress-text">${goal.progress}% Complete</div>
                    <div class="goal-actions">
                        <button class="goal-btn update" onclick="updateGoalProgress(${goal.id})">
                            <i class="fas fa-arrow-up"></i> Update Progress
                        </button>
                        ${goal.progress < 100 ?
                    `<button class="goal-btn complete" onclick="completeGoal(${goal.id})">
                                <i class="fas fa-check"></i> Selesai
                            </button>` :
                    '<span style="color: #28a745; font-weight: 600;">✓ Completed</span>'}
                    </div>
                </div>
            `).join('');
        }

        // Update Goal Progress
        async function updateGoalProgress(goalId) {
            const newProgress = prompt('Masukkan progress (0-100):');
            if (newProgress === null || newProgress === '') return;

            const progress = Math.min(100, Math.max(0, parseInt(newProgress)));

            try {
                const response = await fetch(`/api/goals/update/${goalId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ progress: progress })
                });

                const data = await response.json();
                if (data.success) {
                    loadGoals();
                }
            } catch (error) {
                console.error('Error:', error);
            }
        }

        // Complete Goal
        async function completeGoal(goalId) {
            if (!confirm('Tandai goal ini sebagai selesai?')) return;

            try {
                const response = await fetch(`/api/goals/update/${goalId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ progress: 100, status: 'completed' })
                });

                const data = await response.json();
                if (data.success) {
                    alert('Selamat! Goal berhasil diselesaikan!');
                    loadGoals();
                }
            } catch (error) {
                console.error('Error:', error);
            }
        }

        // Load Reports
        async function loadReports() {
            try {
                const response = await fetch('/api/report/weekly');
                const data = await response.json();

                if (data.success) {
                    renderReports(data.report);
                }

                const insightsResponse = await fetch('/api/mood/insights');
                const insightsData = await insightsResponse.json();
                if (insightsData.success) {
                    renderInsights(insightsData);
                }
            } catch (error) {
                console.error('Error loading reports:', error);
            }
        }

        // Render Reports
        function renderReports(report) {
            const reportCards = document.getElementById('reportCards');

            const mostCommonMood = report.most_common_mood || 'N/A';
            const moodEmoji = {
                'happy': '😊',
                'sad': '😢',
                'anxious': '😰',
                'angry': '😠',
                'neutral': '😐',
                'tired': '😴'
            };

            reportCards.innerHTML = `
                <div class="report-card">
                    <i class="fas fa-calendar-check"></i>
                    <h3>${report.total_entries}</h3>
                    <p>Total Entries</p>
                </div>
                <div class="report-card">
                    <i class="fas fa-smile"></i>
                    <h3>${moodEmoji[mostCommonMood] || '🗒'}</h3>
                    <p>Mood Terbanyak</p>
                </div>
                <div class="report-card">
                    <i class="fas fa-chart-line"></i>
                    <h3>${report.average_intensity}</h3>
                    <p>Rata-rata Intensitas</p>
                </div>
                <div class="report-card">
                    <i class="fas fa-bullseye"></i>
                    <h3>${report.average_goal_progress}%</h3>
                    <p>Progress Goals</p>
                </div>
            `;

            renderMoodChart(report.mood_distribution);
        }

        // Render Mood Chart
        function renderMoodChart(distribution) {
            const canvas = document.getElementById('moodChart');
            const ctx = canvas.getContext('2d');

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const moods = Object.entries(distribution);
            if (moods.length === 0) return;

            const barWidth = canvas.width / moods.length - 20;
            const maxCount = Math.max(...Object.values(distribution));

            const colors = {
                'happy': '#ffd700',
                'sad': '#4a90e2',
                'anxious': '#ff6b6b',
                'angry': '#e74c3c',
                'neutral': '#95a5a6',
                'tired': '#9b59b6'
            };

            moods.forEach(([mood, count], index) => {
                const barHeight = (count / maxCount) * (canvas.height - 40);
                const x = index * (barWidth + 20) + 10;
                const y = canvas.height - barHeight - 20;

                ctx.fillStyle = colors[mood] || '#667eea';
                ctx.fillRect(x, y, barWidth, barHeight);

                ctx.fillStyle = '#333';
                ctx.font = '12px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(mood, x + barWidth / 2, canvas.height - 5);
                ctx.fillText(count, x + barWidth / 2, y - 5);
            });
        }

        // Render Insights
        function renderInsights(data) {
            const insightsBox = document.getElementById('insightsBox');

            if (!data.insights) {
                insightsBox.innerHTML = '<p style="text-align: center; color: #666;">Belum cukup data untuk insights. Terus catat mood-mu!</p>';
                return;
            }

            let insightsHTML = '<h3 style="margin-bottom: 20px;">Insights & Rekomendasi</h3>';

            if (data.recommendations && data.recommendations.length > 0) {
                data.recommendations.forEach(rec => {
                    const iconClass = rec.type === 'warning' ? 'fa-exclamation-triangle' : 'fa-lightbulb';
                    const activities = rec.activities ?
                        `<ul style="margin-top: 10px; padding-left: 20px;">
                            ${rec.activities.map(a => `<li>${a}</li>`).join('')}
                        </ul>` : '';

                    insightsHTML += `
                        <div class="insight-item">
                            <div class="insight-icon">
                                <i class="fas ${iconClass}"></i>
                            </div>
                            <div class="insight-content">
                                <h4>${rec.type === 'warning' ? 'Perhatian' : 'Saran'}</h4>
                                <p>${rec.message}</p>
                                ${activities}
                            </div>
                        </div>
                    `;
                });
            }

            if (data.insights) {
                insightsHTML += `
                    <div class="insight-item">
                        <div class="insight-icon">
                            <i class="fas fa-info-circle"></i>
                        </div>
                        <div class="insight-content">
                            <h4>Statistik Mood</h4>
                            <p>Total entries: ${data.insights.total_entries} | Mood dominan: ${data.insights.dominant_mood}</p>
                        </div>
                    </div>
                `;
            }

            insightsBox.innerHTML = insightsHTML;
        }

        // Helper Functions
        function formatDate(dateString) {
            if (!dateString) return 'Tidak ada target';
            const date = new Date(dateString);
            const options = { year: 'numeric', month: 'long', day: 'numeric' };
            return date.toLocaleDateString('id-ID', options);
        }

        // Initialize on page load
        window.addEventListener('DOMContentLoaded', () => {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            document.getElementById('goalDate').min = tomorrow.toISOString().split('T')[0];

            loadCalendar();
        });