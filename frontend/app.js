// NeuroSynth Studio - Professional AI Music Generation Platform
// Advanced functionality and interactions

class NeuroSynthStudio {
    constructor() {
        this.isPlaying = false;
        this.currentTime = 0;
        this.duration = 150; // 2:30 in seconds
        this.bpm = 128;
        this.key = 'Cm';
        this.activeTrack = 'drums';
        this.tracks = {
            drums: { volume: 80, muted: false, solo: false, instrument: 'Acoustic Kit' },
            bass: { volume: 75, muted: false, solo: false, instrument: 'Synth Bass' },
            lead: { volume: 70, muted: false, solo: false, instrument: 'Synth Lead' },
            pads: { volume: 60, muted: false, solo: false, instrument: 'Warm Pad' },
            fx: { volume: 50, muted: false, solo: false, instrument: 'Ambient FX' },
            vocals: { volume: 65, muted: false, solo: false, instrument: 'AI Vocals' }
        };
        this.collaborators = [
            { name: 'Alex Bass', status: 'online', avatar: 'AB', color: '#34d399' },
            { name: 'DJ Mike', status: 'editing', avatar: 'DJ', color: '#f59e0b' }
        ];
        this.selectedGenre = 'electronic';
        this.selectedMood = 'chill';
        this.animationFrame = null;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initializeWaveforms();
        this.startRealTimeUpdates();
        this.loadTemplate('electronic');
        
        // Show welcome message
        this.showWelcomeMessage();
    }

    setupEventListeners() {
        // Genre selection
        document.querySelectorAll('.genre-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.selectGenre(e.target.dataset.genre));
        });

        // Mood selection
        document.querySelectorAll('.mood-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.selectMood(e.target.dataset.mood));
        });

        // Tempo slider
        const tempoSlider = document.getElementById('tempoSlider');
        const tempoValue = document.getElementById('tempoValue');
        tempoSlider.addEventListener('input', (e) => {
            this.bpm = e.target.value;
            tempoValue.textContent = this.bpm;
            this.updateTransportInfo();
        });

        // Key selector
        document.getElementById('keySelect').addEventListener('change', (e) => {
            this.key = e.target.value;
            this.updateTransportInfo();
        });

        // Duration buttons
        document.querySelectorAll('.duration-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.selectDuration(e.target.dataset.duration));
        });

        // Template selector
        document.getElementById('templateSelect').addEventListener('change', (e) => {
            if (e.target.value) {
                this.loadTemplate(e.target.value);
            }
        });

        // Generate button
        document.getElementById('generateBtn').addEventListener('click', () => this.generateMusic());

        // Playback controls
        document.getElementById('playBtn').addEventListener('click', () => this.play());
        document.getElementById('pauseBtn').addEventListener('click', () => this.pause());
        document.getElementById('stopBtn').addEventListener('click', () => this.stop());
        document.getElementById('recordBtn').addEventListener('click', () => this.toggleRecord());

        // Track controls
        document.querySelectorAll('.track-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleTrackControl(e));
        });

        // Track volume controls
        document.querySelectorAll('.track-volume').forEach(slider => {
            slider.addEventListener('input', (e) => this.updateTrackVolume(e));
        });

        // Track selection
        document.querySelectorAll('.track').forEach(track => {
            track.addEventListener('click', (e) => {
                if (!e.target.closest('.track__controls')) {
                    this.selectTrack(track.dataset.track);
                }
            });
        });

        // Progress bar seeking
        document.querySelector('.progress-bar').addEventListener('click', (e) => this.seekToPosition(e));

        // Export button
        document.getElementById('exportBtn').addEventListener('click', () => this.exportProject());

        // EQ controls
        document.querySelectorAll('.eq-slider').forEach(slider => {
            slider.addEventListener('input', (e) => this.updateEQ(e));
        });

        // Modal close
        document.getElementById('aiModal').addEventListener('click', (e) => {
            if (e.target.id === 'aiModal') {
                this.hideModal();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));

        // Waveform interactions
        document.querySelectorAll('.waveform').forEach(waveform => {
            waveform.addEventListener('dblclick', (e) => this.regenerateTrack(e));
        });
    }

    showWelcomeMessage() {
        setTimeout(() => {
            this.showNotification('🎵 Ласкаво просимо до NeuroSynth Studio! Оберіть параметри та згенеруйте свою першу композицію.', 'info');
        }, 1000);
    }

    selectGenre(genre) {
        document.querySelectorAll('.genre-btn').forEach(btn => btn.classList.remove('genre-btn--active'));
        document.querySelector(`[data-genre="${genre}"]`).classList.add('genre-btn--active');
        this.selectedGenre = genre;
        
        // Auto-adjust BPM based on genre
        const bpmRanges = {
            'hip-hop': 140,
            'electronic': 128,
            'house': 124,
            'trap': 145,
            'neurofunk': 174,
            'jazz': 120,
            'rock': 130,
            'classical': 110
        };
        
        if (bpmRanges[genre]) {
            this.bpm = bpmRanges[genre];
            document.getElementById('tempoSlider').value = this.bpm;
            document.getElementById('tempoValue').textContent = this.bpm;
            this.updateTransportInfo();
        }

        this.updatePromptSuggestion();
    }

    selectMood(mood) {
        document.querySelectorAll('.mood-btn').forEach(btn => btn.classList.remove('mood-btn--active'));
        document.querySelector(`[data-mood="${mood}"]`).classList.add('mood-btn--active');
        this.selectedMood = mood;
        this.updatePromptSuggestion();
    }

    selectDuration(duration) {
        document.querySelectorAll('.duration-btn').forEach(btn => btn.classList.remove('duration-btn--active'));
        document.querySelector(`[data-duration="${duration}"]`).classList.add('duration-btn--active');
        this.duration = parseInt(duration);
    }

    updatePromptSuggestion() {
        const prompts = {
            'electronic-chill': 'Розслаблений електронний трек з теплими синтезаторами та м\'яким басом',
            'electronic-energetic': 'Енергійний електронний трек з потужними ударними та яскравими синтезаторами',
            'electronic-dark': 'Темний електронний трек з глибоким басом та атмосферними текстурами',
            'neurofunk-dark': 'Темний neurofunk трек з важким reese басом та складними барабанними партернами',
            'hip-hop-aggressive': 'Агресивний хіп-хоп бит з потужними 808-ми та гострими снейрами',
            'house-uplifting': 'Підбадьорливий house трек з драйвовим басом та піднімальними мелодіями',
            'trap-energetic': 'Енергійний trap бит з важкими 808-ми та швидкими хет-хетами',
            'jazz-ambient': 'Ембієнт джаз з м\'якими акордами та імпровізаційними мелодіями'
        };

        const key = `${this.selectedGenre}-${this.selectedMood}`;
        const suggestion = prompts[key] || prompts[`${this.selectedGenre}-chill`] || 'Опишіть бажану композицію...';
        
        const promptArea = document.getElementById('promptText');
        if (promptArea.value === promptArea.getAttribute('placeholder') || !promptArea.value.trim()) {
            promptArea.value = suggestion;
        }
    }

    loadTemplate(template) {
        const templates = {
            'electronic': {
                bpm: 128,
                key: 'Cm',
                tracks: ['drums', 'bass', 'lead', 'pads', 'fx'],
                prompt: 'Електронний трек з енергійними синтезаторами та драйвовим басом'
            },
            'hiphop': {
                bpm: 140,
                key: 'Gm',
                tracks: ['drums', 'bass', 'lead', 'vocals'],
                prompt: 'Хіп-хоп трек з потужними 808-ми та мелодійними елементами'
            },
            'neurofunk': {
                bpm: 174,
                key: 'Am',
                tracks: ['drums', 'bass', 'lead', 'pads', 'fx'],
                prompt: 'Темний neurofunk з важким reese басом та складними ритмами'
            }
        };

        const config = templates[template];
        if (config) {
            this.bpm = config.bpm;
            this.key = config.key;
            
            document.getElementById('tempoSlider').value = this.bpm;
            document.getElementById('tempoValue').textContent = this.bpm;
            document.getElementById('keySelect').value = this.key;
            document.getElementById('promptText').value = config.prompt;
            
            this.updateTransportInfo();
            this.showNotification(`📁 Завантажено шаблон: ${template.toUpperCase()}`, 'success');
        }
    }

    async generateMusic() {
        const btn = document.getElementById('generateBtn');
        const btnText = btn.querySelector('.generate-btn__text');
        const btnLoading = btn.querySelector('.generate-btn__loading');
        
        // Show loading state
        btnText.classList.add('hidden');
        btnLoading.classList.remove('hidden');
        btn.disabled = true;
        
        // Show AI modal
        this.showAIGenerationModal();
        
        // Simulate AI processing
        await this.simulateAIGeneration();
        
        // Hide modal and restore button
        this.hideModal();
        btnText.classList.remove('hidden');
        btnLoading.classList.add('hidden');
        btn.disabled = false;
        
        // Update waveforms with new data
        this.generateNewWaveforms();
        
        this.showNotification('🎵 Нову композицію успішно згенеровано! Натисніть play для прослуховування.', 'success');
    }

    showAIGenerationModal() {
        const modal = document.getElementById('aiModal');
        modal.classList.remove('hidden');
        
        // Reset progress
        const progressFill = document.querySelector('.ai-progress-fill');
        const steps = document.querySelectorAll('.ai-step');
        
        progressFill.style.width = '0%';
        steps.forEach(step => step.classList.remove('ai-step--active'));
    }

    async simulateAIGeneration() {
        const progressFill = document.querySelector('.ai-progress-fill');
        const steps = document.querySelectorAll('.ai-step');
        const stages = [
            { progress: 25, step: 0, delay: 1000 },
            { progress: 50, step: 1, delay: 1500 },
            { progress: 75, step: 2, delay: 1200 },
            { progress: 100, step: 3, delay: 800 }
        ];
        
        for (let stage of stages) {
            await new Promise(resolve => {
                setTimeout(() => {
                    progressFill.style.width = stage.progress + '%';
                    steps.forEach((step, index) => {
                        if (index <= stage.step) {
                            step.classList.add('ai-step--active');
                        }
                    });
                    resolve();
                }, stage.delay);
            });
        }
    }

    hideModal() {
        document.getElementById('aiModal').classList.add('hidden');
    }

    initializeWaveforms() {
        document.querySelectorAll('.waveform-canvas').forEach((canvas, index) => {
            this.drawWaveform(canvas, index);
        });
    }

    drawWaveform(canvas, trackIndex) {
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        
        // Clear canvas
        ctx.clearRect(0, 0, width, height);
        
        // Set colors
        const gradient = ctx.createLinearGradient(0, 0, width, 0);
        gradient.addColorStop(0, getComputedStyle(document.documentElement).getPropertyValue('--color-primary'));
        gradient.addColorStop(1, getComputedStyle(document.documentElement).getPropertyValue('--color-teal-300'));
        
        ctx.fillStyle = gradient;
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 2;
        
        // Generate waveform data
        const points = 200;
        const waveData = this.generateWaveformData(points, trackIndex);
        
        ctx.beginPath();
        ctx.moveTo(0, height / 2);
        
        for (let i = 0; i < points; i++) {
            const x = (i / points) * width;
            const y = (height / 2) + (waveData[i] * (height / 2));
            ctx.lineTo(x, y);
        }
        
        ctx.lineTo(width, height / 2);
        ctx.closePath();
        ctx.fill();
        
        // Draw center line
        ctx.beginPath();
        ctx.moveTo(0, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    generateWaveformData(points, trackIndex) {
        const data = [];
        const trackPatterns = {
            0: { freq: 0.02, amp: 0.8 }, // drums - sparse, high peaks
            1: { freq: 0.01, amp: 0.6 }, // bass - low freq, medium amp
            2: { freq: 0.03, amp: 0.7 }, // lead - high freq, varied amp
            3: { freq: 0.005, amp: 0.4 }, // pads - very low freq, low amp
            4: { freq: 0.008, amp: 0.3 }, // fx - low freq, low amp
            5: { freq: 0.015, amp: 0.5 }  // vocals - medium freq, medium amp
        };
        
        const pattern = trackPatterns[trackIndex] || trackPatterns[0];
        
        for (let i = 0; i < points; i++) {
            const baseWave = Math.sin(i * pattern.freq * Math.PI * 2) * pattern.amp;
            const noise = (Math.random() - 0.5) * 0.1;
            const envelope = Math.sin((i / points) * Math.PI) * 0.8 + 0.2;
            
            data.push((baseWave + noise) * envelope);
        }
        
        return data;
    }

    generateNewWaveforms() {
        document.querySelectorAll('.waveform-canvas').forEach((canvas, index) => {
            this.drawWaveform(canvas, index);
        });
    }

    play() {
        this.isPlaying = true;
        document.getElementById('playBtn').classList.add('hidden');
        document.getElementById('pauseBtn').classList.remove('hidden');
        
        this.animateWaveforms();
        this.updateLevelMeters();
        this.showNotification('▶️ Відтворення розпочато', 'info');
    }

    pause() {
        this.isPlaying = false;
        document.getElementById('playBtn').classList.remove('hidden');
        document.getElementById('pauseBtn').classList.add('hidden');
        
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
        this.showNotification('⏸️ Відтворення призупинено', 'info');
    }

    stop() {
        this.isPlaying = false;
        this.currentTime = 0;
        document.getElementById('playBtn').classList.remove('hidden');
        document.getElementById('pauseBtn').classList.add('hidden');
        
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
        
        this.updateProgressBar();
        this.showNotification('⏹️ Відтворення зупинено', 'info');
    }

    toggleRecord() {
        const btn = document.getElementById('recordBtn');
        btn.classList.toggle('active');
        
        if (btn.classList.contains('active')) {
            this.showNotification('⏺️ Запис розпочато', 'warning');
        } else {
            this.showNotification('⏹️ Запис зупинено', 'info');
        }
    }

    animateWaveforms() {
        if (!this.isPlaying) return;
        
        document.querySelectorAll('.waveform-canvas').forEach((canvas, index) => {
            if (!this.tracks[Object.keys(this.tracks)[index]]?.muted) {
                this.drawAnimatedWaveform(canvas, index);
            }
        });
        
        this.animationFrame = requestAnimationFrame(() => this.animateWaveforms());
    }

    drawAnimatedWaveform(canvas, trackIndex) {
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        
        // Add animated overlay
        const time = Date.now() * 0.001;
        const playbackPosition = (this.currentTime / this.duration) * width;
        
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.fillRect(0, 0, playbackPosition, height);
        ctx.restore();
    }

    updateLevelMeters() {
        if (!this.isPlaying) return;
        
        document.querySelectorAll('.level-bar').forEach(bar => {
            const height = Math.random() * 60 + 40;
            bar.style.height = height + '%';
        });
        
        setTimeout(() => this.updateLevelMeters(), 100);
    }

    handleTrackControl(e) {
        const action = e.target.dataset.action;
        const track = e.target.closest('.track').dataset.track;
        
        switch (action) {
            case 'mute':
                this.toggleTrackMute(track, e.target);
                break;
            case 'solo':
                this.toggleTrackSolo(track, e.target);
                break;
            case 'effects':
                this.showTrackEffects(track);
                break;
        }
    }

    toggleTrackMute(trackName, button) {
        this.tracks[trackName].muted = !this.tracks[trackName].muted;
        button.classList.toggle('active');
        
        const status = this.tracks[trackName].muted ? 'приглушено' : 'увімкнено';
        this.showNotification(`🔇 Трек "${this.getTrackDisplayName(trackName)}" ${status}`, 'info');
    }

    toggleTrackSolo(trackName, button) {
        // Clear other solo states
        Object.keys(this.tracks).forEach(track => {
            this.tracks[track].solo = false;
        });
        document.querySelectorAll('.track-btn--solo').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Toggle this track
        this.tracks[trackName].solo = !this.tracks[trackName].solo;
        button.classList.toggle('active');
        
        const status = this.tracks[trackName].solo ? 'соло увімкнено' : 'соло вимкнено';
        this.showNotification(`🎵 Трек "${this.getTrackDisplayName(trackName)}" ${status}`, 'info');
    }

    getTrackDisplayName(trackName) {
        const names = {
            drums: 'Барабани',
            bass: 'Бас',
            lead: 'Ліди',
            pads: 'Подушки',
            fx: 'Ефекти',
            vocals: 'Вокал'
        };
        return names[trackName] || trackName;
    }

    updateTrackVolume(e) {
        const track = e.target.closest('.track').dataset.track;
        const volume = e.target.value;
        this.tracks[track].volume = volume;
        
        // Update active track display if this is the selected track
        if (track === this.activeTrack) {
            this.updateTrackDetails();
        }
    }

    selectTrack(trackName) {
        // Remove active class from all tracks
        document.querySelectorAll('.track').forEach(track => {
            track.classList.remove('track--active');
        });
        
        // Add active class to selected track
        document.querySelector(`[data-track="${trackName}"]`).classList.add('track--active');
        
        this.activeTrack = trackName;
        this.updateTrackDetails();
        
        this.showNotification(`🎛️ Обрано трек: ${this.getTrackDisplayName(trackName)}`, 'info');
    }

    updateTrackDetails() {
        const trackNameDisplay = document.querySelector('.track-name-display');
        const trackName = this.getTrackDisplayName(this.activeTrack);
        const instrument = this.tracks[this.activeTrack].instrument;
        
        trackNameDisplay.textContent = `${trackName} - ${instrument}`;
    }

    seekToPosition(e) {
        const progressBar = e.currentTarget;
        const rect = progressBar.getBoundingClientRect();
        const position = (e.clientX - rect.left) / rect.width;
        
        this.currentTime = position * this.duration;
        this.updateProgressBar();
        
        const timeStr = this.formatTime(this.currentTime);
        this.showNotification(`⏭️ Перехід до позиції: ${timeStr}`, 'info');
    }

    updateProgressBar() {
        const progressBar = document.querySelector('.progress-bar');
        const position = (this.currentTime / this.duration) * 100;
        
        progressBar.style.setProperty('--progress', position + '%');
        
        // Update time display
        const timeDisplay = document.querySelector('.time-display');
        const current = this.formatTime(this.currentTime);
        const total = this.formatTime(this.duration);
        timeDisplay.textContent = `${current} / ${total}`;
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    updateTransportInfo() {
        document.querySelector('.bpm-display').textContent = `${this.bpm} BPM`;
        document.querySelector('.key-display').textContent = this.key;
    }

    async exportProject() {
        const btn = document.getElementById('exportBtn');
        const progress = document.getElementById('exportProgress');
        
        btn.disabled = true;
        progress.classList.remove('hidden');
        
        // Simulate export process
        const progressFill = progress.querySelector('.progress-fill');
        const progressText = progress.querySelector('.progress-text');
        
        for (let i = 0; i <= 100; i += 5) {
            await new Promise(resolve => setTimeout(resolve, 100));
            progressFill.style.width = i + '%';
            progressText.textContent = `Експорт: ${i}%`;
        }
        
        setTimeout(() => {
            progress.classList.add('hidden');
            btn.disabled = false;
            progressFill.style.width = '0%';
            this.showNotification('📥 Проект успішно експортовано!', 'success');
        }, 500);
    }

    regenerateTrack(e) {
        const track = e.currentTarget.closest('.track').dataset.track;
        const trackName = this.getTrackDisplayName(track);
        
        // Show regeneration animation
        const canvas = e.currentTarget.querySelector('.waveform-canvas');
        canvas.style.opacity = '0.5';
        
        setTimeout(() => {
            this.drawWaveform(canvas, Object.keys(this.tracks).indexOf(track));
            canvas.style.opacity = '1';
            this.showNotification(`🎵 Трек "${trackName}" перегенеровано`, 'success');
        }, 1500);
        
        this.showNotification(`🔄 Регенерація треку "${trackName}"...`, 'info');
    }

    updateEQ(e) {
        const value = e.target.value;
        const band = e.target.closest('.eq-band').querySelector('span');
        band.textContent = (value > 0 ? '+' : '') + value + 'dB';
    }

    handleKeyboardShortcuts(e) {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            return;
        }
        
        switch (e.key.toLowerCase()) {
            case ' ':
                e.preventDefault();
                if (this.isPlaying) {
                    this.pause();
                } else {
                    this.play();
                }
                break;
            case 'r':
                e.preventDefault();
                this.toggleRecord();
                break;
            case 's':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    this.showNotification('💾 Проект автоматично збережено', 'success');
                }
                break;
            case 'g':
                e.preventDefault();
                this.generateMusic();
                break;
            case 'e':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    this.exportProject();
                }
                break;
        }
    }

    startRealTimeUpdates() {
        setInterval(() => {
            if (this.isPlaying) {
                this.currentTime += 0.1;
                if (this.currentTime >= this.duration) {
                    this.stop();
                } else {
                    this.updateProgressBar();
                }
            }
            
            // Update collaboration indicators
            this.updateCollaboration();
        }, 100);
    }

    updateCollaboration() {
        // Simulate real-time collaboration activity
        const collaborators = document.querySelectorAll('.collaborator');
        collaborators.forEach((collab, index) => {
            if (index > 0) { // Skip the main user
                const statusElement = collab.querySelector('.status');
                if (Math.random() < 0.1) { // 10% chance to change status
                    const statuses = ['online', 'editing', 'listening'];
                    const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
                    
                    statusElement.className = `status status--${randomStatus === 'online' ? 'success' : 'warning'}`;
                    statusElement.textContent = randomStatus === 'online' ? 'Онлайн' : 
                                               randomStatus === 'editing' ? 'Редагує' : 'Слухає';
                }
            }
        });
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;
        notification.textContent = message;
        
        // Style the notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '90px',
            right: '20px',
            background: type === 'success' ? 'var(--color-success)' : 
                       type === 'warning' ? 'var(--color-warning)' : 
                       type === 'error' ? 'var(--color-error)' : 'var(--color-info)',
            color: 'white',
            padding: '12px 16px',
            borderRadius: 'var(--radius-base)',
            boxShadow: 'var(--shadow-lg)',
            zIndex: '2001',
            maxWidth: '300px',
            fontSize: 'var(--font-size-sm)',
            fontWeight: 'var(--font-weight-medium)',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease'
        });
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 10);
        
        // Animate out and remove
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    const app = new NeuroSynthStudio();
    
    // Add CSS for notifications and additional styles
    const additionalStyles = `
        .track--active {
            border-color: var(--color-primary) !important;
            box-shadow: 0 0 0 2px rgba(var(--color-primary-rgb, 33, 128, 141), 0.2) !important;
        }
        
        .notification {
            animation: slideIn 0.3s ease;
        }
        
        @keyframes slideIn {
            from { transform: translateX(100%); }
            to { transform: translateX(0); }
        }
        
        .progress-bar::after {
            left: var(--progress, 0%) !important;
            transition: left 0.1s ease;
        }
        
        .control-btn.active {
            background: var(--color-error) !important;
            color: var(--color-white) !important;
            animation: pulse 2s infinite;
        }
        
        .waveform-canvas {
            transition: opacity 0.3s ease;
        }
        
        .track:hover .track__header {
            background: var(--color-bg-1);
        }
        
        .level-bar {
            transition: height 0.1s ease;
        }
        
        .generate-btn:active {
            transform: translateY(-1px) scale(0.98);
        }
        
        .ai-processing {
            animation: fadeInScale 0.5s ease;
        }
        
        @keyframes fadeInScale {
            from { opacity: 0; transform: scale(0.9); }
            to { opacity: 1; transform: scale(1); }
        }
    `;
    
    const styleSheet = document.createElement('style');
    styleSheet.textContent = additionalStyles;
    document.head.appendChild(styleSheet);
    
    // Make app globally available for debugging
    window.NeuroSynthApp = app;
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NeuroSynthStudio;
}