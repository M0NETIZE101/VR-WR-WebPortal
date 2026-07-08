/* ============================================================
   SHARED JAVASCRIPT - Virtual World Experience
   ============================================================ */

(function() {
    'use strict';

    // ===== CONFIG =====
    const CONFIG = {
        portalCooldown: 3000,
        guidanceHideDelay: 8000,
        toastDuration: 2500,
        sessionId: Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
    };

    // ===== DOM REFS =====
    const loading = document.getElementById('loading');
    const progress = document.getElementById('progress');
    const toast = document.getElementById('toast');
    const guidance = document.getElementById('guidance');
    const statusDot = document.getElementById('statusDot');
    const statusText = document.getElementById('statusText');
    const scene = document.getElementById('scene');
    const portal = document.getElementById('portal');

    // ===== STATE =====
    let isPortalActive = false;
    let progressValue = 0;
    let toastTimeout = null;

    // ===== LOADING =====
    function updateProgress(value) {
        progressValue = Math.min(value, 100);
        if (progress) progress.style.width = progressValue + '%';
        
        if (progressValue >= 100) {
            setTimeout(() => {
                if (loading) loading.classList.add('hidden');
                setTimeout(() => {
                    if (guidance) {
                        guidance.style.opacity = '0';
                        setTimeout(() => guidance.classList.add('hidden'), 500);
                    }
                }, CONFIG.guidanceHideDelay);
            }, 300);
        }
    }

    // Simulate loading
    if (loading) {
        let loadInterval = setInterval(() => {
            if (progressValue < 90) {
                updateProgress(progressValue + Math.random() * 15);
            } else if (progressValue < 100) {
                updateProgress(100);
                clearInterval(loadInterval);
            }
        }, 200);
    }

    // ===== SCENE EVENTS =====
    if (scene) {
        scene.addEventListener('loaded', () => {
            console.log('✅ Virtual World loaded');
            updateProgress(100);
            updateStatus('ready', 'Ready');
        });

        scene.addEventListener('camera-init', () => {
            console.log('📷 Camera initialized');
            updateStatus('active', 'Live');
            showToast('📷 Camera ready!', 'success');
        });

        scene.addEventListener('markerFound', () => {
            console.log('🔍 Marker detected!');
            updateStatus('active', 'Tracking');
            showToast('✅ Entering the virtual world!', 'success');
            
            const fallback = document.getElementById('fallback-content');
            if (fallback) fallback.setAttribute('visible', 'false');
        });

        scene.addEventListener('markerLost', () => {
            console.log('🔍 Marker lost');
            updateStatus('active', 'Searching');
            
            const fallback = document.getElementById('fallback-content');
            if (fallback) fallback.setAttribute('visible', 'true');
        });

        scene.addEventListener('arjs-video-loaded', () => {
            console.log('📹 Video feed loaded');
        });
    }

    // ===== UPDATE STATUS =====
    function updateStatus(state, text) {
        if (!statusDot || !statusText) return;
        
        const dotColors = {
            'active': '#4CAF50',
            'ready': '#FFC107',
            'error': '#FF5722',
            'searching': '#FF9800'
        };
        statusDot.style.background = dotColors[state] || '#FFC107';
        statusText.textContent = text;
    }

    // ===== PORTAL ACTIVATION =====
    window.activatePortal = function() {
        if (isPortalActive || !portal) return;
        isPortalActive = true;
        
        portal.setAttribute('scale', '1.3 1.3 1.3');
        portal.setAttribute('animation', 'property: scale; to: 1 1 1; dur: 600; easing: easeOutElastic;');
        
        const ring = portal.querySelector('a-torus');
        if (ring) {
            ring.setAttribute('color', '#4CAF50');
            ring.setAttribute('material', 'emissive', '#4CAF50');
        }
        
        showToast('🌍 Welcome to the Virtual World!', 'success');
        if (navigator.vibrate) navigator.vibrate(30);
        
        console.log('📊 Portal activated:', { sessionId: CONFIG.sessionId, timestamp: Date.now() });
        
        setTimeout(() => {
            isPortalActive = false;
        }, CONFIG.portalCooldown);
    };

    // ===== RESET VIEW =====
    window.resetView = function() {
        const camera = document.querySelector('a-camera');
        if (camera) {
            camera.setAttribute('rotation', '0 0 0');
            showToast('🔄 View reset', 'info');
            if (navigator.vibrate) navigator.vibrate(15);
        }
    };

    // ===== SHARE =====
    window.shareExperience = function() {
        const data = {
            title: 'Virtual World Experience',
            text: 'Scan this QR code to enter an immersive virtual world! 🚀',
            url: window.location.href
        };
        
        if (navigator.share) {
            navigator.share(data).catch(() => {});
        } else {
            navigator.clipboard?.writeText(window.location.href).then(() => {
                showToast('📋 Link copied!', 'success');
            }).catch(() => {
                showToast('📤 Share this link with others', 'info');
            });
        }
    };

    // ===== TOAST =====
    function showToast(message, type = 'info') {
        if (!toast) return;
        if (toastTimeout) clearTimeout(toastTimeout);
        
        toast.textContent = message;
        toast.className = 'show';
        
        const colors = {
            success: '#4CAF50',
            error: '#FF5722',
            info: '#00BCD4',
            warning: '#FFC107'
        };
        toast.style.borderLeftColor = colors[type] || '#00BCD4';
        
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, CONFIG.toastDuration);
    }

    // ===== GYROSCOPE PERMISSION (iOS) =====
    function requestMotionPermission() {
        if (typeof DeviceOrientationEvent !== 'undefined' && 
            typeof DeviceOrientationEvent.requestPermission === 'function') {
            const handler = () => {
                DeviceOrientationEvent.requestPermission()
                    .then(response => {
                        if (response === 'granted') {
                            console.log('✅ Gyroscope granted');
                        }
                    })
                    .catch(console.error);
                document.removeEventListener('touchstart', handler);
            };
            document.addEventListener('touchstart', handler, { once: true });
        }
    }

    // ===== INIT =====
    function init() {
        console.log('🌍 Virtual World starting...');
        console.log('📱 Session:', CONFIG.sessionId);
        requestMotionPermission();
        updateStatus('ready', 'Loading...');
        
        document.addEventListener('visibilitychange', () => {
            console.log(document.hidden ? '⏸️ Tab hidden' : '▶️ Tab visible');
        });
    }

    // Start
    if (document.readyState === 'complete') {
        init();
    } else {
        document.addEventListener('DOMContentLoaded', init);
    }

    // ===== EXPOSE FOR DEBUGGING =====
    window.__debug = {
        sessionId: CONFIG.sessionId,
        CONFIG: CONFIG,
        showToast: showToast,
        updateStatus: updateStatus
    };

})();

// ============================================================
// QR CODE SPECIFIC FUNCTIONS
// ============================================================

// Generate QR code (only runs if #qrcode exists)
document.addEventListener('DOMContentLoaded', function() {
    const qrContainer = document.getElementById('qrcode');
    if (qrContainer && typeof QRCode !== 'undefined') {
        function getBaseUrl() {
            const url = new URL(window.location.href);
            const pathParts = url.pathname.split('/');
            pathParts.pop();
            url.pathname = pathParts.join('/') + '/';
            url.search = '';
            url.hash = '';
            return url.toString();
        }

        const baseUrl = getBaseUrl();
        console.log('📎 QR Code URL:', baseUrl);
        
        new QRCode(qrContainer, {
            text: baseUrl,
            width: 200,
            height: 200,
            colorDark: '#1a1a2e',
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.H
        });
        
        const urlDisplay = document.getElementById('urlDisplay');
        if (urlDisplay) urlDisplay.textContent = `📎 ${baseUrl}`;
    }
});