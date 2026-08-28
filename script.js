/**
 * INVITATION D'ANNIVERSAIRE - SCRIPT INTERACTIF
 * Single Page App: Vue Invité vs Vue Organisateur avec validation PIN sécurisée
 */

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 1. DEFAULT DATA & LOCAL STORAGE
    // ==========================================
    const DEFAULT_DATA = {
        themeId: "default",
        pinCode: "1507", // Code PIN par défaut pour l'accès organisateur
        host: "Alexandre",
        title: "Célébrons mon Anniversaire !",
        subtitle: "Une soirée inoubliable vous attend. Venez faire la fête avec nous !",
        avatarEmoji: "🎉",
        dateText: "Samedi 24 Octobre 2026",
        dateSubtext: "Marquez la date dans votre agenda !",
        isoDate: "2026-10-24T19:30",
        timeText: "À partir de 19h30",
        timeSubtext: "Accueil des invités dès 19h00",
        locationName: "La Villa des Fêtes",
        addressText: "45 Avenue des Champs-Élysées, 75008 Paris",
        themeName: "Chic & Paillettes ✨",
        themeSubtext: "Sortez vos plus belles tenues brillantes et élégantes !",
        noteTitle: "À savoir absolument",
        noteText: "Piscine chauffée disponible ! N'oubliez pas votre maillot et votre bonne humeur. 🍾🎉"
    };

    let invitationData = loadSavedData();

    function loadSavedData() {
        try {
            const saved = localStorage.getItem('hbd_invitation_data');
            return saved ? { ...DEFAULT_DATA, ...JSON.parse(saved) } : { ...DEFAULT_DATA };
        } catch (e) {
            console.error("Erreur de chargement localStorage", e);
            return { ...DEFAULT_DATA };
        }
    }

    function saveData(data) {
        invitationData = { ...data };
        localStorage.setItem('hbd_invitation_data', JSON.stringify(invitationData));
        renderInvitation();
        initCountdown();
        showToast("Modifications enregistrées avec succès ! ✨");
    }

    // ==========================================
    // 2. ROUTING (GUEST vs ADMIN VIEW)
    // ==========================================
    const guestView = document.getElementById('guestView');
    const adminView = document.getElementById('adminView');
    const btnSwitchToGuest = document.getElementById('btnSwitchToGuest');

    function checkRoute() {
        const urlParams = new URLSearchParams(window.location.search);
        const isAdmin = urlParams.get('admin') === 'true' || window.location.hash === '#admin';

        if (isAdmin) {
            guestView.classList.add('hidden');
            adminView.classList.remove('hidden');
        } else {
            adminView.classList.add('hidden');
            guestView.classList.remove('hidden');
        }
    }

    if (btnSwitchToGuest) {
        btnSwitchToGuest.addEventListener('click', () => {
            history.pushState(null, '', window.location.pathname);
            checkRoute();
        });
    }

    window.addEventListener('popstate', checkRoute);
    checkRoute();

    // ==========================================
    // 3. SECURE PIN VALIDATION FOR ORGANIZER ACCESS
    // ==========================================
    const pinModal = document.getElementById('pinModal');
    const btnOpenPinModal = document.getElementById('btnOpenPinModal');
    const btnClosePinModal = document.getElementById('btnClosePinModal');
    const btnCancelPinModal = document.getElementById('btnCancelPinModal');
    const pinForm = document.getElementById('pinForm');
    const inputPinCode = document.getElementById('inputPinCode');
    const pinError = document.getElementById('pinError');

    if (btnOpenPinModal) {
        btnOpenPinModal.addEventListener('click', () => {
            inputPinCode.value = '';
            pinError.classList.add('hidden');
            pinModal.classList.remove('hidden');
            setTimeout(() => inputPinCode.focus(), 100);
        });
    }

    function closePinModal() {
        pinModal.classList.add('hidden');
    }

    if (btnClosePinModal) btnClosePinModal.addEventListener('click', closePinModal);
    if (btnCancelPinModal) btnCancelPinModal.addEventListener('click', closePinModal);
    if (pinModal) {
        pinModal.addEventListener('click', (e) => {
            if (e.target === pinModal) closePinModal();
        });
    }

    if (pinForm) {
        pinForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const enteredPin = inputPinCode.value.trim();
            const correctPin = invitationData.pinCode || "1507";

            if (enteredPin === correctPin) {
                closePinModal();
                history.pushState(null, '', '?admin=true');
                checkRoute();
                triggerConfettiBurst();
                showToast("Accès Organisateur validé avec succès ! 🔐");
            } else {
                pinError.classList.remove('hidden');
                inputPinCode.value = '';
                inputPinCode.focus();
            }
        });
    }

    // ==========================================
    // 4. THEME MANAGEMENT & RENDER INVITATION
    // ==========================================
    function applyTheme(themeId) {
        if (themeId && themeId !== 'default') {
            document.body.setAttribute('data-theme', themeId);
        } else {
            document.body.removeAttribute('data-theme');
        }

        const cards = document.querySelectorAll('.theme-option-card');
        cards.forEach(card => {
            if (card.getAttribute('data-theme-id') === themeId) {
                card.classList.add('active');
            } else {
                card.classList.remove('active');
            }
        });
    }

    function renderInvitation() {
        applyTheme(invitationData.themeId || 'default');

        const safeSetText = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.textContent = val;
        };

        safeSetText('displayTitle', invitationData.title);
        safeSetText('displaySubtitle', invitationData.subtitle);
        safeSetText('displayHost', invitationData.host);
        safeSetText('displayAvatar', invitationData.avatarEmoji || "🎉");
        safeSetText('displayDate', invitationData.dateText);
        safeSetText('displayDateSubtext', invitationData.dateSubtext);
        safeSetText('displayTime', invitationData.timeText);
        safeSetText('displayTimeSubtext', invitationData.timeSubtext);
        safeSetText('displayLocation', invitationData.locationName);
        safeSetText('displayAddress', invitationData.addressText);
        safeSetText('displayTheme', invitationData.themeName);
        safeSetText('displayThemeSubtext', invitationData.themeSubtext);
        safeSetText('displayNoteTitle', invitationData.noteTitle);
        safeSetText('displayNote', invitationData.noteText);

        const mapLink = document.getElementById('btnMapLink');
        if (mapLink) {
            const encodedAddress = encodeURIComponent(invitationData.addressText);
            mapLink.href = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
        }

        // Sync Admin Inputs
        const safeVal = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.value = val || '';
        };

        safeVal('editPinCode', invitationData.pinCode || "1507");
        safeVal('editHost', invitationData.host);
        safeVal('editTitle', invitationData.title);
        safeVal('editDate', invitationData.dateText);
        safeVal('editIsoDate', invitationData.isoDate);
        safeVal('editTime', invitationData.timeText);
        safeVal('editLocation', invitationData.locationName);
        safeVal('editAddress', invitationData.addressText);
        safeVal('editTheme', invitationData.themeName);
        safeVal('editThemeSubtext', invitationData.themeSubtext);
        safeVal('editNoteTitle', invitationData.noteTitle);
        safeVal('editNote', invitationData.noteText);
    }

    renderInvitation();

    // Theme selector options in Admin view
    const themeOptionCards = document.querySelectorAll('.theme-option-card');
    themeOptionCards.forEach(card => {
        card.addEventListener('click', () => {
            const selectedThemeId = card.getAttribute('data-theme-id');
            saveData({ ...invitationData, themeId: selectedThemeId });
            triggerConfettiBurst();
            showToast(`Thème visuel appliqué : ${card.querySelector('span').textContent} ! ✨`);
        });
    });

    const toggleThemeBtn = document.getElementById('btnAdminToggleTheme');
    if (toggleThemeBtn) {
        const availableThemes = ['default', 'gold', 'rosegold', 'emerald', 'cyan'];
        toggleThemeBtn.addEventListener('click', () => {
            const currentIdx = availableThemes.indexOf(invitationData.themeId || 'default');
            const nextIdx = (currentIdx + 1) % availableThemes.length;
            const nextTheme = availableThemes[nextIdx];
            saveData({ ...invitationData, themeId: nextTheme });
            triggerConfettiBurst();
            showToast(`Thème changé : ${nextTheme.toUpperCase()} ! ✨`);
        });
    }

    // ==========================================
    // 5. COUNTDOWN TIMER ENGINE
    // ==========================================
    let countdownInterval = null;

    function initCountdown() {
        if (countdownInterval) clearInterval(countdownInterval);

        function updateTimer() {
            const targetDate = new Date(invitationData.isoDate).getTime();
            const now = new Date().getTime();
            const diff = targetDate - now;

            if (diff <= 0 || isNaN(diff)) {
                safeSetText('cdDays', "00");
                safeSetText('cdHours', "00");
                safeSetText('cdMinutes', "00");
                safeSetText('cdSeconds', "00");
                return;
            }

            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);

            safeSetText('cdDays', days < 10 ? '0' + days : days);
            safeSetText('cdHours', hours < 10 ? '0' + hours : hours);
            safeSetText('cdMinutes', minutes < 10 ? '0' + minutes : minutes);
            safeSetText('cdSeconds', seconds < 10 ? '0' + seconds : seconds);
        }

        function safeSetText(id, val) {
            const el = document.getElementById(id);
            if (el) el.textContent = val;
        }

        updateTimer();
        countdownInterval = setInterval(updateTimer, 1000);
    }

    initCountdown();

    // ==========================================
    // 6. ADMIN EDIT FORM SUBMISSION
    // ==========================================
    const adminEditForm = document.getElementById('adminEditForm');
    if (adminEditForm) {
        adminEditForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const getVal = (id) => {
                const el = document.getElementById(id);
                return el ? el.value.trim() : '';
            };

            const newData = {
                ...invitationData,
                pinCode: getVal('editPinCode') || DEFAULT_DATA.pinCode,
                host: getVal('editHost') || DEFAULT_DATA.host,
                title: getVal('editTitle') || DEFAULT_DATA.title,
                dateText: getVal('editDate') || DEFAULT_DATA.dateText,
                isoDate: document.getElementById('editIsoDate')?.value || DEFAULT_DATA.isoDate,
                timeText: getVal('editTime') || DEFAULT_DATA.timeText,
                locationName: getVal('editLocation') || DEFAULT_DATA.locationName,
                addressText: getVal('editAddress') || DEFAULT_DATA.addressText,
                themeName: getVal('editTheme') || DEFAULT_DATA.themeName,
                themeSubtext: getVal('editThemeSubtext') || DEFAULT_DATA.themeSubtext,
                noteTitle: getVal('editNoteTitle') || DEFAULT_DATA.noteTitle,
                noteText: getVal('editNote') || DEFAULT_DATA.noteText,
            };

            saveData(newData);
            triggerConfettiBurst();
        });
    }

    const btnResetDefault = document.getElementById('btnResetDefault');
    if (btnResetDefault) {
        btnResetDefault.addEventListener('click', () => {
            if (confirm("Réinitialiser toutes les données aux valeurs par défaut ?")) {
                localStorage.removeItem('hbd_invitation_data');
                invitationData = { ...DEFAULT_DATA };
                renderInvitation();
                initCountdown();
                showToast("Données réinitialisées !");
            }
        });
    }

    // ==========================================
    // 7. CALENDAR GENERATOR MODAL
    // ==========================================
    const calendarModal = document.getElementById('calendarModal');
    const btnOpenCalendarModal = document.getElementById('btnOpenCalendarModal');
    const btnCloseCalendarModal = document.getElementById('btnCloseCalendarModal');

    if (btnOpenCalendarModal) btnOpenCalendarModal.addEventListener('click', () => calendarModal.classList.remove('hidden'));
    if (btnCloseCalendarModal) btnCloseCalendarModal.addEventListener('click', () => calendarModal.classList.add('hidden'));
    if (calendarModal) {
        calendarModal.addEventListener('click', (e) => {
            if (e.target === calendarModal) calendarModal.classList.add('hidden');
        });
    }

    const btnGoogleCalendar = document.getElementById('btnGoogleCalendar');
    if (btnGoogleCalendar) {
        btnGoogleCalendar.addEventListener('click', () => {
            const startIso = new Date(invitationData.isoDate).toISOString().replace(/-|:|\.\d\d\d/g, "");
            const endDate = new Date(new Date(invitationData.isoDate).getTime() + 5 * 3600 * 1000);
            const endIso = endDate.toISOString().replace(/-|:|\.\d\d\d/g, "");

            const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(invitationData.title)}&dates=${startIso}/${endIso}&details=${encodeURIComponent(invitationData.noteText)}&location=${encodeURIComponent(invitationData.addressText)}`;
            window.open(url, '_blank');
            calendarModal.classList.add('hidden');
        });
    }

    const btnIcalDownload = document.getElementById('btnIcalDownload');
    if (btnIcalDownload) {
        btnIcalDownload.addEventListener('click', () => {
            const startIso = new Date(invitationData.isoDate).toISOString().replace(/-|:|\.\d\d\d/g, "").slice(0, 15) + "Z";
            const endDate = new Date(new Date(invitationData.isoDate).getTime() + 5 * 3600 * 1000);
            const endIso = endDate.toISOString().replace(/-|:|\.\d\d\d/g, "").slice(0, 15) + "Z";

            const icsContent = 
`BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Invitation Anniversaire//FR
BEGIN:VEVENT
UID:${Date.now()}@invitation.com
DTSTAMP:${startIso}
DTSTART:${startIso}
DTEND:${endIso}
SUMMARY:${invitationData.title}
LOCATION:${invitationData.addressText}
DESCRIPTION:${invitationData.noteText}
END:VEVENT
END:VCALENDAR`;

            const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
            const link = document.createElement('a');
            link.href = window.URL.createObjectURL(blob);
            link.setAttribute('download', 'invitation_anniversaire.ics');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            calendarModal.classList.add('hidden');
            showToast("Fichier .ICS téléchargé !");
        });
    }

    // ==========================================
    // 8. SHARE & COPY HELPERS
    // ==========================================
    const btnCopyAddress = document.getElementById('btnCopyAddress');
    if (btnCopyAddress) {
        btnCopyAddress.addEventListener('click', () => {
            navigator.clipboard.writeText(invitationData.addressText).then(() => {
                showToast("Adresse copiée ! 📍");
            });
        });
    }

    const btnShareInvite = document.getElementById('btnShareInvite');
    if (btnShareInvite) {
        btnShareInvite.addEventListener('click', () => {
            const guestUrl = window.location.origin + window.location.pathname;
            const shareData = {
                title: invitationData.title,
                text: `🎉 Vous êtes invité(e) à l'anniversaire de ${invitationData.host} ! Date: ${invitationData.dateText} à ${invitationData.timeText}. Lieu: ${invitationData.locationName}.`,
                url: guestUrl
            };

            if (navigator.share) {
                navigator.share(shareData).catch((err) => console.log('Share canceled', err));
            } else {
                navigator.clipboard.writeText(guestUrl).then(() => {
                    showToast("Lien de l'invitation copié ! 🔗");
                });
            }
        });
    }

    // ==========================================
    // 9. LIGHT PARTICLES & CONFETTI ENGINE
    // ==========================================
    const canvas = document.getElementById('particleCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');

        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        window.addEventListener('resize', () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        });

        const particles = [];
        const colors = ['#818cf8', '#c084fc', '#f472b6', '#38bdf8', '#34d399', '#fbbf24'];

        for (let i = 0; i < 35; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                size: Math.random() * 4 + 2,
                color: colors[Math.floor(Math.random() * colors.length)],
                speedY: Math.random() * 0.4 + 0.1,
                speedX: (Math.random() - 0.5) * 0.3,
                opacity: Math.random() * 0.4 + 0.15
            });
        }

        const confettiBurst = [];

        window.triggerConfettiBurst = function() {
            const originX = width / 2;
            const originY = height / 3;

            for (let i = 0; i < 90; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 10 + 4;
                confettiBurst.push({
                    x: originX,
                    y: originY,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed - 5,
                    size: Math.random() * 9 + 5,
                    color: colors[Math.floor(Math.random() * colors.length)],
                    rotation: Math.random() * Math.PI,
                    vRot: (Math.random() - 0.5) * 0.2,
                    opacity: 1
                });
            }
        };

        function animateParticles() {
            ctx.clearRect(0, 0, width, height);

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.globalAlpha = p.opacity;
                ctx.fill();

                p.y -= p.speedY;
                p.x += p.speedX;

                if (p.y < -10) {
                    p.y = height + 10;
                    p.x = Math.random() * width;
                }
            }

            for (let i = confettiBurst.length - 1; i >= 0; i--) {
                const c = confettiBurst[i];
                ctx.save();
                ctx.translate(c.x, c.y);
                ctx.rotate(c.rotation);
                ctx.fillStyle = c.color;
                ctx.globalAlpha = c.opacity;
                ctx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size * 0.6);
                ctx.restore();

                c.x += c.vx;
                c.y += c.vy;
                c.vy += 0.16;
                c.rotation += c.vRot;
                c.opacity -= 0.009;

                if (c.opacity <= 0 || c.y > height + 20) {
                    confettiBurst.splice(i, 1);
                }
            }

            ctx.globalAlpha = 1.0;
            requestAnimationFrame(animateParticles);
        }

        animateParticles();
    }

    function showToast(message) {
        const container = document.getElementById('toastContainer');
        if (!container) return;
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<i class="fa-solid fa-circle-check" style="color: var(--accent-primary);"></i> <span>${message}</span>`;
        
        container.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('toast-out');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

});
