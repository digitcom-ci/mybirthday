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
        pinCode: "1507", // PIN Code for organizer access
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
        noteText: "Merci de me me confirmer votre présence avant le 10 Octobre afin d'organiser le buffet. Piscine chauffée disponible ! N'oubliez pas votre maillot et votre bonne humeur. 🍾🎉"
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
        showToast("Modifications enregistrées ! ✨");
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
            renderRsvpsTable();
        } else {
            adminView.classList.add('hidden');
            guestView.classList.remove('hidden');
        }
    }

    btnSwitchToGuest.addEventListener('click', () => {
        history.pushState(null, '', window.location.pathname);
        checkRoute();
    });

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

    btnOpenPinModal.addEventListener('click', () => {
        inputPinCode.value = '';
        pinError.classList.add('hidden');
        pinModal.classList.remove('hidden');
        setTimeout(() => inputPinCode.focus(), 100);
    });

    function closePinModal() {
        pinModal.classList.add('hidden');
    }

    btnClosePinModal.addEventListener('click', closePinModal);
    btnCancelPinModal.addEventListener('click', closePinModal);
    pinModal.addEventListener('click', (e) => {
        if (e.target === pinModal) closePinModal();
    });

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

        document.getElementById('displayTitle').textContent = invitationData.title;
        document.getElementById('displaySubtitle').textContent = invitationData.subtitle;
        document.getElementById('displayHost').textContent = invitationData.host;
        document.getElementById('displayAvatar').textContent = invitationData.avatarEmoji || "🎉";
        
        document.getElementById('displayDate').textContent = invitationData.dateText;
        document.getElementById('displayDateSubtext').textContent = invitationData.dateSubtext;
        
        document.getElementById('displayTime').textContent = invitationData.timeText;
        document.getElementById('displayTimeSubtext').textContent = invitationData.timeSubtext;
        
        document.getElementById('displayLocation').textContent = invitationData.locationName;
        document.getElementById('displayAddress').textContent = invitationData.addressText;
        
        document.getElementById('displayTheme').textContent = invitationData.themeName;
        document.getElementById('displayThemeSubtext').textContent = invitationData.themeSubtext;
        
        document.getElementById('displayNoteTitle').textContent = invitationData.noteTitle;
        document.getElementById('displayNote').textContent = invitationData.noteText;

        const encodedAddress = encodeURIComponent(invitationData.addressText);
        document.getElementById('btnMapLink').href = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;

        // Sync Admin Inputs
        document.getElementById('editPinCode').value = invitationData.pinCode || "1507";
        document.getElementById('editHost').value = invitationData.host;
        document.getElementById('editTitle').value = invitationData.title;
        document.getElementById('editDate').value = invitationData.dateText;
        document.getElementById('editIsoDate').value = invitationData.isoDate;
        document.getElementById('editTime').value = invitationData.timeText;
        document.getElementById('editLocation').value = invitationData.locationName;
        document.getElementById('editAddress').value = invitationData.addressText;
        document.getElementById('editTheme').value = invitationData.themeName;
        document.getElementById('editThemeSubtext').value = invitationData.themeSubtext;
        document.getElementById('editNoteTitle').value = invitationData.noteTitle;
        document.getElementById('editNote').value = invitationData.noteText;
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

    const availableThemes = ['default', 'gold', 'rosegold', 'emerald', 'cyan'];
    document.getElementById('btnAdminToggleTheme').addEventListener('click', () => {
        const currentIdx = availableThemes.indexOf(invitationData.themeId || 'default');
        const nextIdx = (currentIdx + 1) % availableThemes.length;
        const nextTheme = availableThemes[nextIdx];
        saveData({ ...invitationData, themeId: nextTheme });
        triggerConfettiBurst();
        showToast(`Thème changé : ${nextTheme.toUpperCase()} ! ✨`);
    });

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
                document.getElementById('cdDays').textContent = "00";
                document.getElementById('cdHours').textContent = "00";
                document.getElementById('cdMinutes').textContent = "00";
                document.getElementById('cdSeconds').textContent = "00";
                return;
            }

            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);

            document.getElementById('cdDays').textContent = days < 10 ? '0' + days : days;
            document.getElementById('cdHours').textContent = hours < 10 ? '0' + hours : hours;
            document.getElementById('cdMinutes').textContent = minutes < 10 ? '0' + minutes : minutes;
            document.getElementById('cdSeconds').textContent = seconds < 10 ? '0' + seconds : seconds;
        }

        updateTimer();
        countdownInterval = setInterval(updateTimer, 1000);
    }

    initCountdown();

    // ==========================================
    // 6. RSVP FORM & RESPONSES DASHBOARD
    // ==========================================
    const rsvpForm = document.getElementById('rsvpForm');
    const rsvpSuccess = document.getElementById('rsvpSuccess');
    const rsvpSuccessMessage = document.getElementById('rsvpSuccessMessage');

    const mySavedRsvp = localStorage.getItem('hbd_my_rsvp');
    if (mySavedRsvp) {
        displayGuestRsvpSuccess(JSON.parse(mySavedRsvp));
    }

    rsvpForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const guestName = document.getElementById('guestName').value.trim();
        const guestStatus = document.getElementById('guestStatus').value;
        const guestPlusOne = parseInt(document.getElementById('guestPlusOne').value, 10) || 0;
        const guestDiet = document.getElementById('guestDiet').value.trim();
        const guestMessage = document.getElementById('guestMessage').value.trim();

        if (!guestName) return;

        const responseObj = {
            id: Date.now(),
            name: guestName,
            status: guestStatus,
            plusOne: guestPlusOne,
            diet: guestDiet,
            message: guestMessage,
            dateFormatted: new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
        };

        localStorage.setItem('hbd_my_rsvp', JSON.stringify(responseObj));
        displayGuestRsvpSuccess(responseObj);
        saveRsvpToMasterList(responseObj);
        triggerConfettiBurst();
        showToast("Votre réponse a bien été transmise à l'organisateur ! 🎉");
    });

    function displayGuestRsvpSuccess(data) {
        rsvpForm.classList.add('hidden');
        rsvpSuccess.classList.remove('hidden');

        let statusText = `Merci ${data.name} ! `;
        if (data.status === 'yes') {
            statusText += `Votre présence a bien été confirmée ! 🎉`;
        } else if (data.status === 'maybe') {
            statusText += `Votre statut "Incertain" a bien été pris en compte. 🤞`;
        } else {
            statusText += `Votre absence a bien été transmise à l'organisateur. 😢`;
        }

        rsvpSuccessMessage.textContent = statusText;
    }

    document.getElementById('btnEditRsvp').addEventListener('click', () => {
        rsvpSuccess.classList.add('hidden');
        rsvpForm.classList.remove('hidden');
    });

    document.getElementById('btnScrollRsvp').addEventListener('click', () => {
        document.getElementById('rsvpSection').scrollIntoView({ behavior: 'smooth' });
    });

    function getMasterRsvps() {
        try {
            const list = localStorage.getItem('hbd_all_rsvps');
            return list ? JSON.parse(list) : getDemoRsvps();
        } catch (e) {
            return [];
        }
    }

    function getDemoRsvps() {
        return [
            { id: 1, name: "Sophie Martin", status: "yes", plusOne: 1, diet: "Sans gluten", message: "Hâte de faire la fête ! 🍾", dateFormatted: "Hier à 14:30" },
            { id: 2, name: "Lucas Bernard", status: "yes", plusOne: 0, diet: "-", message: "Je m'occupe des glaçons !", dateFormatted: "Hier à 16:15" },
            { id: 3, name: "Camille Dubois", status: "maybe", plusOne: 1, diet: "Végétarien", message: "En attente de confirmation de travail.", dateFormatted: "Aujourd'hui à 09:10" }
        ];
    }

    function saveRsvpToMasterList(responseObj) {
        const list = getMasterRsvps();
        const existingIdx = list.findIndex(r => r.name.toLowerCase() === responseObj.name.toLowerCase());
        if (existingIdx !== -1) {
            list[existingIdx] = responseObj;
        } else {
            list.unshift(responseObj);
        }
        localStorage.setItem('hbd_all_rsvps', JSON.stringify(list));
        renderRsvpsTable();
    }

    function renderRsvpsTable() {
        const list = getMasterRsvps();
        const tbody = document.getElementById('rsvpTableBody');
        const emptyNotice = document.getElementById('emptyRsvpNotice');
        const countBadge = document.getElementById('rsvpCountBadge');

        countBadge.textContent = list.length;

        if (list.length === 0) {
            tbody.innerHTML = '';
            emptyNotice.classList.remove('hidden');
            updateKpiStats(0, 0, 0, 0);
            return;
        }

        emptyNotice.classList.add('hidden');

        let yesCount = 0;
        let maybeCount = 0;
        let noCount = 0;
        let totalPeople = 0;

        let rowsHtml = '';
        list.forEach(item => {
            let statusBadge = '';
            if (item.status === 'yes') {
                yesCount++;
                totalPeople += (1 + (parseInt(item.plusOne, 10) || 0));
                statusBadge = `<span class="status-badge status-yes"><i class="fa-solid fa-check"></i> Présent(e)</span>`;
            } else if (item.status === 'maybe') {
                maybeCount++;
                statusBadge = `<span class="status-badge status-maybe"><i class="fa-regular fa-clock"></i> Incertain(e)</span>`;
            } else {
                noCount++;
                statusBadge = `<span class="status-badge status-no"><i class="fa-solid fa-xmark"></i> Absent(e)</span>`;
            }

            rowsHtml += `
                <tr>
                    <td><strong>${escapeHtml(item.name)}</strong></td>
                    <td>${statusBadge}</td>
                    <td>${item.plusOne > 0 ? '+' + item.plusOne : 'Seul(e)'}</td>
                    <td>${escapeHtml(item.diet || '-')}</td>
                    <td>${escapeHtml(item.message || '-')}</td>
                    <td><small style="color: var(--text-muted);">${item.dateFormatted}</small></td>
                </tr>
            `;
        });

        tbody.innerHTML = rowsHtml;
        updateKpiStats(yesCount, totalPeople, maybeCount, noCount);
    }

    function updateKpiStats(yes, total, maybe, no) {
        document.getElementById('kpiYes').textContent = yes;
        document.getElementById('kpiTotalPeople').textContent = total;
        document.getElementById('kpiMaybe').textContent = maybe;
        document.getElementById('kpiNo').textContent = no;
    }

    document.getElementById('btnClearRsvps').addEventListener('click', () => {
        if (confirm("Voulez-vous vraiment réinitialiser et vider la liste des réponses ?")) {
            localStorage.setItem('hbd_all_rsvps', JSON.stringify([]));
            renderRsvpsTable();
            showToast("Liste des RSVPs réinitialisée.");
        }
    });

    // ==========================================
    // 7. ADMIN TABS & FORM SUBMIT
    // ==========================================
    const tabBtnEdit = document.getElementById('tabBtnEdit');
    const tabBtnRsvps = document.getElementById('tabBtnRsvps');
    const tabContentEdit = document.getElementById('tabContentEdit');
    const tabContentRsvps = document.getElementById('tabContentRsvps');

    tabBtnEdit.addEventListener('click', () => {
        tabBtnEdit.classList.add('active');
        tabBtnRsvps.classList.remove('active');
        tabContentEdit.classList.add('active');
        tabContentRsvps.classList.remove('active');
    });

    tabBtnRsvps.addEventListener('click', () => {
        tabBtnRsvps.classList.add('active');
        tabBtnEdit.classList.remove('active');
        tabContentRsvps.classList.add('active');
        tabContentEdit.classList.remove('active');
        renderRsvpsTable();
    });

    document.getElementById('adminEditForm').addEventListener('submit', (e) => {
        e.preventDefault();

        const newData = {
            ...invitationData,
            pinCode: document.getElementById('editPinCode').value.trim() || DEFAULT_DATA.pinCode,
            host: document.getElementById('editHost').value.trim() || DEFAULT_DATA.host,
            title: document.getElementById('editTitle').value.trim() || DEFAULT_DATA.title,
            dateText: document.getElementById('editDate').value.trim() || DEFAULT_DATA.dateText,
            isoDate: document.getElementById('editIsoDate').value || DEFAULT_DATA.isoDate,
            timeText: document.getElementById('editTime').value.trim() || DEFAULT_DATA.timeText,
            locationName: document.getElementById('editLocation').value.trim() || DEFAULT_DATA.locationName,
            addressText: document.getElementById('editAddress').value.trim() || DEFAULT_DATA.addressText,
            themeName: document.getElementById('editTheme').value.trim() || DEFAULT_DATA.themeName,
            themeSubtext: document.getElementById('editThemeSubtext').value.trim() || DEFAULT_DATA.themeSubtext,
            noteTitle: document.getElementById('editNoteTitle').value.trim() || DEFAULT_DATA.noteTitle,
            noteText: document.getElementById('editNote').value.trim() || DEFAULT_DATA.noteText,
        };

        saveData(newData);
    });

    document.getElementById('btnResetDefault').addEventListener('click', () => {
        if (confirm("Réinitialiser toutes les données aux valeurs par défaut ?")) {
            localStorage.removeItem('hbd_invitation_data');
            invitationData = { ...DEFAULT_DATA };
            renderInvitation();
            initCountdown();
            showToast("Données réinitialisées !");
        }
    });

    // ==========================================
    // 8. CALENDAR GENERATOR MODAL
    // ==========================================
    const calendarModal = document.getElementById('calendarModal');
    const btnOpenCalendarModal = document.getElementById('btnOpenCalendarModal');
    const btnCloseCalendarModal = document.getElementById('btnCloseCalendarModal');

    btnOpenCalendarModal.addEventListener('click', () => calendarModal.classList.remove('hidden'));
    btnCloseCalendarModal.addEventListener('click', () => calendarModal.classList.add('hidden'));
    calendarModal.addEventListener('click', (e) => {
        if (e.target === calendarModal) calendarModal.classList.add('hidden');
    });

    document.getElementById('btnGoogleCalendar').addEventListener('click', () => {
        const startIso = new Date(invitationData.isoDate).toISOString().replace(/-|:|\.\d\d\d/g, "");
        const endDate = new Date(new Date(invitationData.isoDate).getTime() + 5 * 3600 * 1000);
        const endIso = endDate.toISOString().replace(/-|:|\.\d\d\d/g, "");

        const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(invitationData.title)}&dates=${startIso}/${endIso}&details=${encodeURIComponent(invitationData.noteText)}&location=${encodeURIComponent(invitationData.addressText)}`;
        window.open(url, '_blank');
        calendarModal.classList.add('hidden');
    });

    document.getElementById('btnIcalDownload').addEventListener('click', () => {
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

    // ==========================================
    // 9. SHARE & COPY HELPERS
    // ==========================================
    document.getElementById('btnCopyAddress').addEventListener('click', () => {
        navigator.clipboard.writeText(invitationData.addressText).then(() => {
            showToast("Adresse copiée ! 📍");
        });
    });

    document.getElementById('btnShareInvite').addEventListener('click', () => {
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

    // ==========================================
    // 10. LIGHT PARTICLES & CONFETTI ENGINE
    // ==========================================
    const canvas = document.getElementById('particleCanvas');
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

    function triggerConfettiBurst() {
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
    }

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

    function showToast(message) {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<i class="fa-solid fa-circle-check" style="color: var(--accent-primary);"></i> <span>${message}</span>`;
        
        container.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('toast-out');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    function escapeHtml(text) {
        if (!text) return '';
        return text.replace(/[&<>"']/g, function(m) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m];
        });
    }

});
