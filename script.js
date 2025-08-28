// Audio element
const audio = new Audio();
// Playlist data
let playlist = [];
let currentTrackIndex = -1;
// DOM elements
const albumArt = document.getElementById('albumArt');
const trackTitle = document.getElementById('trackTitle');
const trackArtist = document.getElementById('trackArtist');
const progressBar = document.getElementById('progressBar');
const progress = document.getElementById('progress');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const playPauseBtn = document.getElementById('playPauseBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const volumeSlider = document.getElementById('volumeSlider');
const volumeProgress = document.getElementById('volumeProgress');
const playlistContainer = document.getElementById('playlistContainer');
const audioFileInput = document.getElementById('audioFile');

// Initialize
function init() {
    setupEventListeners();
    audio.volume = 0.7;
    updateVolumeDisplay();
}

// Setup event listeners
function setupEventListeners() {
    // Audio events
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', nextTrack);
    audio.addEventListener('play', () => {
        albumArt.classList.add('playing');
        playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
    });
    audio.addEventListener('pause', () => {
        albumArt.classList.remove('playing');
        playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
    });
    
    // Control buttons
    playPauseBtn.addEventListener('click', togglePlayPause);
    prevBtn.addEventListener('click', prevTrack);
    nextBtn.addEventListener('click', nextTrack);
    
    // Progress bar
    progressBar.addEventListener('click', setProgress);
    
    // Volume
    volumeSlider.addEventListener('click', setVolume);
    
    // File upload
    audioFileInput.addEventListener('change', handleFileUpload);
}

// Handle file upload
function handleFileUpload(e) {
    const files = Array.from(e.target.files);
    
    files.forEach(file => {
        if (file.type.startsWith('audio/')) {
            const url = URL.createObjectURL(file);
            const track = {
                id: Date.now() + Math.random(),
                title: file.name.replace(/\.[^/.]+$/, ""), // Remove file extension
                artist: "Unknown Artist",
                duration: "0:00",
                cover: `https://picsum.photos/seed/${file.name}/250/250`,
                url: url,
                file: file
            };
            playlist.push(track);
        }
    });
    
    if (playlist.length > 0) {
        renderPlaylist();
        if (currentTrackIndex === -1) {
            loadTrack(0);
        }
    }
}

// Load track
function loadTrack(index) {
    if (index < 0 || index >= playlist.length) return;
    
    currentTrackIndex = index;
    const track = playlist[index];
    
    trackTitle.textContent = track.title;
    trackArtist.textContent = track.artist;
    albumArt.querySelector('img').src = track.cover;
    
    audio.src = track.url;
    audio.load();
    
    updatePlaylistActive();
}

// Render playlist
function renderPlaylist() {
    if (playlist.length === 0) {
        playlistContainer.innerHTML = '<p style="text-align: center; opacity: 0.7; padding: 20px;">No tracks in playlist. Upload audio files to get started!</p>';
        return;
    }
    
    playlistContainer.innerHTML = playlist.map((track, index) => `
        <div class="playlist-item ${index === currentTrackIndex ? 'active' : ''}" data-index="${index}">
            <img src="${track.cover}" alt="${track.title}">
            <div class="playlist-item-info">
                <div class="playlist-item-title">${track.title}</div>
                <div class="playlist-item-artist">${track.artist}</div>
            </div>
            <div class="playlist-item-duration">${track.duration}</div>
        </div>
    `).join('');
}

// Update playlist active state
function updatePlaylistActive() {
    document.querySelectorAll('.playlist-item').forEach((item, index) => {
        item.classList.toggle('active', index === currentTrackIndex);
    });
}

// Toggle play/pause
function togglePlayPause() {
    if (playlist.length === 0) return;
    
    if (audio.paused) {
        audio.play();
    } else {
        audio.pause();
    }
}

// Previous track
function prevTrack() {
    if (playlist.length === 0) return;
    
    if (currentTrackIndex > 0) {
        loadTrack(currentTrackIndex - 1);
        if (!audio.paused) {
            audio.play();
        }
    }
}

// Next track
function nextTrack() {
    if (playlist.length === 0) return;
    
    if (currentTrackIndex < playlist.length - 1) {
        loadTrack(currentTrackIndex + 1);
        if (!audio.paused) {
            audio.play();
        }
    }
}

// Update progress
function updateProgress() {
    if (audio.duration) {
        const progressPercent = (audio.currentTime / audio.duration) * 100;
        progress.style.width = `${progressPercent}%`;
        currentTimeEl.textContent = formatTime(audio.currentTime);
    }
}

// Update duration
function updateDuration() {
    durationEl.textContent = formatTime(audio.duration);
    
    // Update playlist item duration
    if (currentTrackIndex >= 0 && currentTrackIndex < playlist.length) {
        playlist[currentTrackIndex].duration = formatTime(audio.duration);
        renderPlaylist();
    }
}

// Set progress
function setProgress(e) {
    if (!audio.duration) return;
    
    const rect = progressBar.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    audio.currentTime = (percentage / 100) * audio.duration;
}

// Set volume
function setVolume(e) {
    const rect = volumeSlider.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    audio.volume = percentage / 100;
    updateVolumeDisplay();
}

// Update volume display
function updateVolumeDisplay() {
    const percentage = audio.volume * 100;
    volumeProgress.style.width = `${percentage}%`;
}

// Format time
function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

// Playlist click handler
playlistContainer.addEventListener('click', (e) => {
    const item = e.target.closest('.playlist-item');
    if (item) {
        const index = parseInt(item.dataset.index);
        loadTrack(index);
        audio.play();
    }
});

// Initialize the player
init();