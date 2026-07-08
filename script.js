// ===== MAIN APPLICATION =====
(function() {
    'use strict';

    // ===== STATE MANAGEMENT =====
    const state = {
        isLoaded: false,
        isInteracting: false,
        isPortalActive: false,
        sessionId: generateSessionId(),
        userAgent: navigator.userAgent,
        startTime: Date.now()
    };

    // ===== DOM REFS =====
    const loadingScreen = document.getElementById('loading-screen');
    const progressBar = document.getElementById('progress-bar');
    const actionButton = document.getElementById('action-button');
    const statusText = document.getElementById('status-text');
    const arGuidance = document.getElementById('ar-guidance');

    // ===== UTILITY FUNCTIONS =====
    function generateSessionId() {
        return Math.random().toString(36).substring(2, 15) + 
               Math.random().toString(36).substring(2, 15);
    }

    function logEvent(eventName, data = {}) {
        console.log(`[Booth AR] ${eventName}`, {
            sessionId: state.sessionId,
            timestamp: Date.now(),
            ...data
        });
        // Send to analytics if needed
        // if (window.gtag) gtag('event', eventName, data);
    }

    // ===== LOADING PROGRESS =====
    function updateProgress(value) {
        const bar = document.getElementById('progress-bar');
        if (bar) {
            bar.style.width = Math.min(value, 100) + '%';
        }
    }

    function hideLoading() {
        loadingScreen.classList.add('hidden');
        state.isLoaded = true;
        logEvent('experience_loaded', { loadTime: Date.now() - state.startTime });
    }

    // ===== AR SCENE INITIALIZATION =====
    function initARScene() {
        const scene = document.querySelector('a-scene');
        
        if (!scene) {
            console.error('AR Scene not found');
            return;
        }

        // Scene loaded event
        scene.addEventListener('loaded', () => {
            console.log('AR Scene loaded');
            updateProgress(100);
            setTimeout(hideLoading, 500);
            
            // Show guidance after load
            setTimeout(() => {
                arGuidance.style.opacity = '1';
            }, 1500);
        });

        // Handle AR errors
        scene.addEventListener('ar-error', (error) => {
            console.error('AR Error:', error);
            statusText.textContent = '⚠️ Camera Error';
            statusText.style.color = '#FF5722';
            showNotification('Camera access required. Please grant permission.', 'error');
        });

        // Handle camera ready
        scene.addEventListener('camera-ready', () => {
            console.log('Camera ready');
            statusText.textContent = '● Live';
            statusText.style.color = '#4CAF50';
            logEvent('camera_ready');
        });

        // Portal animation - trigger on first interaction
        const portal = document.getElementById('portal');
        if (portal) {
            portal.addEventListener('click', () => {
                activatePortal();
            });
        }

        // Click events on products
        document.querySelectorAll('.product').forEach((product, index) => {
            product.addEventListener('click', () => {
                logEvent('product_clicked', { productIndex: index });
                showNotification(`✨ Product ${index + 1} selected!`, 'success');
                playHapticFeedback();
            });
        });

        // Click events on hotspots
        document.querySelectorAll('.hotspot').forEach((hotspot, index) => {
            hotspot.addEventListener('click', () => {
                logEvent('hotspot_clicked', { hotspotIndex: index });
                showNotification('🔍 Additional information loaded!', 'info');
            });
        });
    }

    // ===== PORTAL ACTIVATION =====
    function activatePortal() {
        if (state.isPortalActive) return;
        
        state.isPortalActive = true;
        logEvent('portal_activated');
        
        const portal = document.getElementById('portal');
        const ring = document.getElementById('portal-ring');
        const glow = document.getElementById('portal-glow');
        
        // Portal activation animation
        if (portal) {
            portal.setAttribute('scale', '1.2 1.2 1.2');
            portal.setAttribute('animation', 'property: scale; to: 1 1 1; dur: 800; easing: easeOutElastic;');
        }
        
        if (ring) {
            ring.setAttribute('material', 'color', '#FF5722');
            ring.setAttribute('material', 'emissive', '#FF5722');
        }
        
        if (glow) {
            glow.setAttribute('material', 'color', '#FF5722');
            glow.setAttribute('material', 'emissive', '#FF5722');
        }
        
        // Show success
        showNotification('🚪 Portal Activated! Welcome to the experience.', 'success');
        
        // Trigger confetti effect
        triggerCelebration();
        
        // Update guidance
        arGuidance.querySelector('.guidance-text').textContent = '🎉 You\'ve entered the portal! Explore around you.';
    }

    // ===== INTERACTIONS =====
    // Reset camera view
    window.resetView = function() {
        const camera = document.querySelector('a-camera');
        if (camera) {
            camera.setAttribute('rotation', '0 0 0');
            logEvent('view_reset');
            showNotification('🔄 View reset', 'info');
        }
    };

    // Capture screenshot
    window.captureScreen = function() {
        const scene = document.querySelector('a-scene');
        if (scene) {
            // Trigger screenshot via A-Frame
            scene.components.screenshot = scene.components.screenshot || {
                capture: function() {
                    const canvas = scene.renderer.domElement;
                    const link = document.createElement('a');
                    link.download = 'ar-portal-capture.png';
                    link.href = canvas.toDataURL('image/png');
                    link.click();
                    logEvent('screenshot_captured');
                    showNotification('📸 Screenshot saved!', 'success');
                }
            };
            
            if (scene.components.screenshot.capture) {
                scene.components.screenshot.capture();
            }
        }
    };

    // Toggle info panel
    window.toggleInfo = function() {
        const panel = document.getElementById('info-panel');
        if (panel) {
            const isVisible = panel.getAttribute('visible') === 'true';
            panel.setAttribute('visible', !isVisible);
            logEvent('info_panel_toggled', { visible: !isVisible });
        }
    };

    // Share experience
    window.shareExperience = function() {
        const shareData = {
            title: 'AR Portal Experience',
            text: 'Check out this amazing AR portal! Scan the QR code to enter.',
            url: window.location.href
        };

        if (navigator.share) {
            navigator.share(shareData)
                .then(() => logEvent('shared_experience', { method: 'native' }))
                .catch(() => console.log('Share cancelled'));
        } else {
            // Fallback: copy link
            navigator.clipboard.writeText(window.location.href)
                .then(() => {
                    showNotification('📋 Link copied to clipboard!', 'success');
                    logEvent('shared_experience', { method: 'clipboard' });
                })
                .catch(() => {
                    showNotification('📤 Share this link with others!', 'info');
                });
        }
    };

    // ===== NOTIFICATIONS =====
    function showNotification(message, type = 'info') {
        // Remove existing notification
        const existing = document.querySelector('.custom-notification');
        if (existing) existing.remove();

        const notification = document.createElement('div');
        notification.className = 'custom-notification';
        notification.style.cssText = `
            position: fixed;
            top: 80px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(0,0,0,0.8);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            padding: 14px 24px;
            border-radius: 16px;
            color: white;
            font-size: 14px;
            font-weight: 500;
            z-index: 1000;
            max-width: 90%;
            text-align: center;
            border: 1px solid rgba(255,255,255,0.1);
            animation: slide-down 0.3s ease;
            pointer-events: none;
        `;

        // Color based on type
        const colors = {
            success: '#4CAF50',
            error: '#FF5722',
            info: '#00BCD4',
            warning: '#FFC107'
        };
        notification.style.borderLeft = `4px solid ${colors[type] || '#00BCD4'}`;

        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(-50%) translateY(-20px)';
            notification.style.transition = 'all 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // ===== HAPTIC FEEDBACK =====
    function playHapticFeedback() {
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    }

    // ===== CELEBRATION EFFECT =====
    function triggerCelebration() {
        // Simple confetti using emojis
        const emojis = ['🎉', '✨', '🌟', '💫', '🎊', '⭐'];
        for (let i = 0; i < 20; i++) {
            const el = document.createElement('div');
            el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            el.style.cssText = `
                position: fixed;
                font-size: ${20 + Math.random() * 30}px;
                left: ${Math.random() * 100}%;
                top: -10%;
                z-index: 999;
                pointer-events: none;
                animation: confetti-fall ${2 + Math.random() * 2}s ease-in forwards;
                animation-delay: ${Math.random() * 0.5}s;
            `;
            document.body.appendChild(el);
            setTimeout(() => el.remove(), 4000);
        }

        // Add keyframe animation if not exists
        if (!document.getElementById('confetti-style')) {
            const style = document.createElement('style');
            style.id = 'confetti-style';
            style.textContent = `
                @keyframes confetti-fall {
                    0% { transform: translateY(0) rotate(0deg) scale(1); opacity: 1; }
                    100% { transform: translateY(100vh) rotate(720deg) scale(0.5); opacity: 0; }
                }
                @keyframes slide-down {
                    0% { transform: translateX(-50%) translateY(-20px); opacity: 0; }
                    100% { transform: translateX(-50%) translateY(0); opacity: 1; }
                }
            `;
            document.head.appendChild(style);
        }
    }

    // ===== QR CODE GENERATION =====
    function generateQRCode() {
        // If QRCode library is available
        if (typeof QRCode !== 'undefined') {
            const qrContainer = document.getElementById('qr-code');
            if (qrContainer) {
                new QRCode(qrContainer, {
                    text: window.location.href,
                    width: 200,
                    height: 200,
                    colorDark: '#1a1a2e',
                    colorLight: '#ffffff',
                    correctLevel: QRCode.CorrectLevel.H
                });
            }
        }
    }

    window.closeQR = function() {
        document.getElementById('qr-overlay').style.display = 'none';
    };

    // ===== GYROSCOPE PERMISSION (iOS 13+) =====
    function requestGyroscopePermission() {
        if (typeof DeviceOrientationEvent !== 'undefined' && 
            typeof DeviceOrientationEvent.requestPermission === 'function') {
            document.addEventListener('click', function requestPermission() {
                DeviceOrientationEvent.requestPermission()
                    .then(response => {
                        if (response === 'granted') {
                            console.log('Gyroscope permission granted');
                            logEvent('gyroscope_permission_granted');
                        } else {
                            console.warn('Gyroscope permission denied');
                            showNotification('Please allow motion sensors for AR experience', 'warning');
                        }
                    })
                    .catch(console.error);
                document.removeEventListener('click', requestPermission);
            });
        }
    }

    // ===== ANALYTICS TRACKING =====
    function trackSession() {
        logEvent('session_start', {
            screenWidth: window.innerWidth,
            screenHeight: window.innerHeight,
            pixelRatio: window.devicePixelRatio,
            platform: navigator.platform,
            language: navigator.language
        });

        // Track when user leaves
        window.addEventListener('beforeunload', () => {
            const duration = Date.now() - state.startTime;
            logEvent('session_end', { duration, interactions: state.isInteracting });
        });

        // Track visibility changes
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                logEvent('session_paused');
            } else {
                logEvent('session_resumed');
            }
        });
    }

    // ===== INITIALIZATION =====
    function init() {
        console.log('🚀 Booth AR Portal Initializing...');
        console.log(`📱 Session ID: ${state.sessionId}`);
        console.log(`🌐 User Agent: ${state.userAgent}`);

        // Update progress
        updateProgress(20);

        // Request permissions
        requestGyroscopePermission();

        // Initialize AR scene
        setTimeout(() => {
            updateProgress(50);
            initARScene();
        }, 300);

        // Track session
        trackSession();

        // Action button event
        if (actionButton) {
            actionButton.addEventListener('click', () => {
                state.isInteracting = true;
                activatePortal();
                playHapticFeedback();
                logEvent('action_button_clicked');
            });
        }

        // Hide guidance after 10 seconds
        setTimeout(() => {
            if (arGuidance) {
                arGuidance.style.transition = 'opacity 1s ease';
                arGuidance.style.opacity = '0';
                setTimeout(() => {
                    arGuidance.style.display = 'none';
                }, 1000);
            }
        }, 10000);

        console.log('✅ Initialization complete. Ready!');
    }

    // ===== START =====
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();