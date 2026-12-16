const HOTEL_CONFIG = {
    hotelName: 'Satara Stay',
    whatsappPhone: '919765432109',
    displayPhone: '+91 97654 32109',
    landline: '+91 2162 234 890',
    landlineTel: '+912162234890',
    email: 'stay@example.com',
    address: 'Near Powai Naka, Ajinkyatara Fort Road, Satara, Maharashtra 415001, India',
    googleMapsEmbedUrl: 'https://www.openstreetmap.org/export/embed.html?bbox=73.9650%2C17.6550%2C74.0350%2C17.7150&layer=mapnik',
    rooms: [
        {
            id: 'sahyadri-deluxe',
            name: 'Sahyadri Deluxe Room',
            startingRate: '₹3,200',
            occupancy: 'Up to 2 Guests',
            bed: 'Queen Bed',
            image: './images/room-deluxe.svg',
            summary: 'Air-conditioned room with warm wood accents, seating corner, free Wi-Fi, and morning breakfast option.',
            perks: ['AC & Wi-Fi', 'Queen Bed', 'Up to 2 Guests', 'Parking Access'],
        },
        {
            id: 'fort-view-heritage',
            name: 'Fort View Heritage Room',
            startingRate: '₹3,900',
            occupancy: 'Up to 2 Guests',
            bed: 'King Bed',
            image: './images/room-heritage.svg',
            summary: 'Elevated corner room overlooking the Satara hillside with king bedding, work desk, and tea/coffee setup.',
            perks: ['Hillside Outlook', 'King Bed', 'AC & Wi-Fi', 'Desk & Lounge Chair'],
        },
        {
            id: 'courtyard-family-suite',
            name: 'Courtyard Family Suite',
            startingRate: '₹5,400',
            occupancy: 'Up to 4 Guests',
            bed: 'King Bed + Twin / Sofa',
            image: './images/room-family.svg',
            summary: 'Spacious family layout ideal for road trips to Kaas Plateau, Thoseghar, and Sajjangad with extra seating space.',
            perks: ['Up to 4 Guests', 'Family Layout', 'AC & Wi-Fi', 'Priority Parking'],
        },
        {
            id: 'plateau-executive-twin',
            name: 'Plateau Executive Twin',
            startingRate: '₹3,600',
            occupancy: 'Up to 2 Guests',
            bed: 'Two Twin Beds',
            image: './images/room-twin.svg',
            summary: 'Clean twin-bed room suited for colleagues, friends, or visiting relatives travelling together in Satara.',
            perks: ['Two Twin Beds', 'Up to 2 Guests', 'AC & Wi-Fi', 'Daily Housekeeping'],
        },
    ],
};

const GALLERY_PHOTOS = [
    { title: 'Sahyadri Deluxe Interior', category: 'Rooms', url: './images/room-deluxe.svg' },
    { title: 'Fort View Heritage Room', category: 'Rooms', url: './images/room-heritage.svg' },
    { title: 'Courtyard Family Suite', category: 'Rooms', url: './images/room-family.svg' },
    { title: 'Evening Courtyard & Arrival', category: 'Property & Dining', url: './images/property.svg' },
    { title: 'Breakfast & Dining Corner', category: 'Property & Dining', url: './images/dining.svg' },
    { title: 'Sahyadri Hills & Green Valleys', category: 'Satara & Hills', url: './images/hills.svg' },
];

const VALID_PAGES = ['home', 'rooms', 'gallery', 'amenities', 'location', 'contact'];
const VALID_POLICY_TABS = ['cancellation', 'refund', 'privacy', 'terms'];
let lastFocusedElement = null;
let copyStatusTimer = null;

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function cleanText(value) {
    return String(value || '').replace(/[\u0000-\u001F\u007F]/g, '').trim();
}

function cleanMultiline(value) {
    return String(value || '')
        .replace(/\r\n?/g, '\n')
        .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '')
        .trim();
}

function buildWhatsAppUrl(messageText) {
    return `https://wa.me/${HOTEL_CONFIG.whatsappPhone}?text=${encodeURIComponent(cleanMultiline(messageText))}`;
}

function composeEnquiryMessage({ name = '', phone = '', checkIn = '', checkOut = '', room = 'Any Available Room', guests = '2', notes = '' } = {}) {
    return [
        `Hello ${HOTEL_CONFIG.hotelName} desk, I would like to enquire about room availability.`,
        cleanText(name) ? `Name: ${cleanText(name)}` : null,
        cleanText(phone) ? `Phone: ${cleanText(phone)}` : null,
        cleanText(checkIn) ? `Check-in: ${cleanText(checkIn)}` : null,
        cleanText(checkOut) ? `Check-out: ${cleanText(checkOut)}` : null,
        `Room: ${cleanText(room) || 'Any Available Room'}`,
        `Guests: ${cleanText(guests) || '2'}`,
        cleanMultiline(notes) ? `Notes: ${cleanMultiline(notes)}` : null,
        'Please confirm availability and share the advance payment link once confirmed.',
    ].filter(Boolean).join('\n');
}

function getLocalTodayIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function addDaysIso(isoDate, days) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return '';
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    if (Number.isNaN(dt.getTime())) return '';
    dt.setDate(dt.getDate() + days);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

function ensureLocationMapLoaded() {
    const map = document.querySelector('[title="Satara Location Map"]');
    if (!map) return;
    const desiredSrc = map.getAttribute('data-src') || HOTEL_CONFIG.googleMapsEmbedUrl;
    if (desiredSrc && (!map.getAttribute('src') || map.getAttribute('src') === 'about:blank')) {
        map.addEventListener('load', () => {
            const currentSrc = map.getAttribute('src');
            if (currentSrc && currentSrc !== 'about:blank') {
                map.classList.remove('opacity-0', 'pointer-events-none');
            }
        });
        map.src = desiredSrc;
    }
}

window.navigateTo = function navigateTo(pageId, options = {}) {
    const { scrollToTop = true, updateHash = true } = options;
    const target = VALID_PAGES.includes(pageId) ? pageId : 'home';

    document.querySelectorAll('.page-view').forEach(section => {
        section.classList.add('hidden');
        section.classList.remove('block');
    });

    const activeSection = document.getElementById(`page-${target}`);
    if (activeSection) {
        activeSection.classList.remove('hidden');
        activeSection.classList.add('block');
    }

    document.querySelectorAll('.nav-link').forEach(btn => {
        const isCurrent = btn.getAttribute('data-nav') === target;
        btn.classList.toggle('text-terracotta-600', isCurrent);
        btn.classList.toggle('font-semibold', isCurrent);
        btn.classList.toggle('bg-terracotta-500/10', isCurrent);
        btn.classList.toggle('text-forest-800', !isCurrent);
        btn.classList.toggle('font-medium', !isCurrent);
        if (isCurrent) {
            btn.setAttribute('aria-current', 'page');
        } else {
            btn.removeAttribute('aria-current');
        }
    });

    document.querySelectorAll('.mobile-nav-link').forEach(btn => {
        const isCurrent = btn.getAttribute('data-mobile-nav') === target;
        btn.classList.toggle('text-terracotta-600', isCurrent);
        btn.classList.toggle('font-semibold', isCurrent);
        btn.classList.toggle('bg-terracotta-500/10', isCurrent);
        btn.classList.toggle('text-forest-900', !isCurrent);
        btn.classList.toggle('font-medium', !isCurrent);
        if (isCurrent) {
            btn.setAttribute('aria-current', 'page');
        } else {
            btn.removeAttribute('aria-current');
        }
    });

    if (target === 'location') {
        ensureLocationMapLoaded();
    }

    if (updateHash && window.location.hash !== `#${target}`) {
        try {
            history.pushState({ page: target }, '', `#${target}`);
        } catch (_err) {
            window.location.hash = `#${target}`;
        }
    }

    if (scrollToTop) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (window.lucide) window.lucide.createIcons();
};

window.toggleMobileMenu = function toggleMobileMenu(forceState) {
    const menu = document.getElementById('mobile-menu');
    const toggleBtn = document.getElementById('mobile-menu-toggle');
    if (!menu) return;
    const willOpen = typeof forceState === 'boolean' ? forceState : menu.classList.contains('hidden');
    menu.classList.toggle('hidden', !willOpen);
    if (toggleBtn) {
        toggleBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    }
};

function renderRooms() {
    const homeGrid = document.getElementById('home-rooms-grid');
    const allGrid = document.getElementById('all-rooms-grid');

    if (homeGrid) {
        homeGrid.innerHTML = HOTEL_CONFIG.rooms.map(room => {
            const url = buildWhatsAppUrl(composeEnquiryMessage({ room: room.name }));
            const name = escapeHtml(room.name);
            const rate = escapeHtml(room.startingRate);
            const occ = escapeHtml(room.occupancy);
            const bed = escapeHtml(room.bed);
            const summary = escapeHtml(room.summary);
            const img = escapeHtml(room.image);
            return `<div class="bg-white rounded-2xl overflow-hidden border border-ivory-200 shadow-sm flex flex-col justify-between"><div><div class="aspect-[4/3] overflow-hidden bg-ivory-200"><img src="${img}" alt="${name}" class="w-full h-full object-cover hover:scale-105 transition duration-500" decoding="async"></div><div class="p-5"><div class="flex items-baseline justify-between gap-2"><h3 class="font-bold text-base text-forest-900">${name}</h3><span class="text-sm font-bold text-terracotta-600 shrink-0">${rate}<span class="text-[11px] font-normal text-forest-600">/night*</span></span></div><p class="text-xs text-forest-600 mt-1">${occ} • ${bed}</p><p class="text-xs text-forest-700 mt-2.5 leading-relaxed">${summary}</p></div></div><div class="px-5 pb-5"><a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="w-full py-2.5 px-4 min-h-[44px] rounded-xl bg-whatsapp-500 hover:bg-whatsapp-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"><i data-lucide="message-circle" class="w-3.5 h-3.5"></i>Enquire on WhatsApp</a></div></div>`;
        }).join('');
    }

    if (allGrid) {
        allGrid.innerHTML = HOTEL_CONFIG.rooms.map(room => {
            const url = buildWhatsAppUrl(composeEnquiryMessage({ room: room.name }));
            const name = escapeHtml(room.name);
            const rate = escapeHtml(room.startingRate);
            const occ = escapeHtml(room.occupancy);
            const bed = escapeHtml(room.bed);
            const summary = escapeHtml(room.summary);
            const img = escapeHtml(room.image);
            const perks = room.perks.map(perk => `<span class="px-2.5 py-1 rounded-lg bg-ivory-100 text-forest-800 text-xs font-medium">${escapeHtml(perk)}</span>`).join('');
            return `<div class="bg-white rounded-2xl overflow-hidden border border-ivory-200 shadow-sm flex flex-col"><div class="aspect-[16/10] overflow-hidden bg-ivory-200"><img src="${img}" alt="${name}" class="w-full h-full object-cover" decoding="async"></div><div class="p-6 flex-1 flex flex-col justify-between space-y-5"><div><div class="flex flex-wrap items-baseline justify-between gap-2"><h2 class="text-xl font-bold text-forest-900">${name}</h2><div class="text-right"><span class="text-lg font-bold text-terracotta-600">${rate}</span><span class="text-xs text-forest-600"> starting / night (taxes extra)</span></div></div><p class="text-xs text-forest-600 mt-1">${occ} • ${bed}</p><p class="text-sm text-forest-700 mt-3 leading-relaxed">${summary}</p><div class="flex flex-wrap gap-2 mt-4">${perks}</div></div><div class="flex flex-wrap items-center gap-3 pt-2 border-t border-ivory-100"><a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="flex-1 min-w-[180px] py-3 px-4 min-h-[44px] rounded-xl bg-whatsapp-500 hover:bg-whatsapp-600 text-white text-xs font-semibold flex items-center justify-center gap-2 transition"><i data-lucide="message-circle" class="w-4 h-4"></i>Enquire for ${name}</a><a href="tel:${escapeHtml(HOTEL_CONFIG.displayPhone.replace(/[^0-9+]/g, ''))}" class="py-3 px-4 min-h-[44px] inline-flex items-center justify-center rounded-xl border border-forest-900/20 text-forest-900 hover:bg-ivory-100 text-xs font-semibold transition">Call Desk</a></div></div></div>`;
        }).join('');
    }

    ['quick-room', 'contact-room'].forEach(id => {
        const select = document.getElementById(id);
        if (!select) return;
        select.innerHTML = HOTEL_CONFIG.rooms.map(room => {
            const name = escapeHtml(room.name);
            return `<option value="${name}">${name}</option>`;
        }).join('');
    });
}

window.switchPolicyTab = function switchPolicyTab(tabName) {
    const activeTab = VALID_POLICY_TABS.includes(tabName) ? tabName : 'cancellation';
    document.querySelectorAll('.policy-panel').forEach(panel => panel.classList.toggle('hidden', panel.id !== `policy-${activeTab}`));
    document.querySelectorAll('.policy-tab-btn').forEach(btn => {
        const isCurrent = btn.getAttribute('data-policy-tab') === activeTab;
        btn.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
        btn.classList.toggle('bg-forest-900', isCurrent);
        btn.classList.toggle('text-white', isCurrent);
        btn.classList.toggle('font-semibold', isCurrent);
        btn.classList.toggle('border-forest-900', isCurrent);
        btn.classList.toggle('bg-ivory-50', !isCurrent);
        btn.classList.toggle('text-forest-800', !isCurrent);
        btn.classList.toggle('font-medium', !isCurrent);
        btn.classList.toggle('border-ivory-200', !isCurrent);
        btn.classList.toggle('hover:bg-ivory-100', !isCurrent);
    });
};

window.openPolicyDirectly = function openPolicyDirectly(tabName) {
    window.navigateTo('amenities', { scrollToTop: false });
    window.switchPolicyTab(tabName);
    const policiesSection = document.getElementById('policies-section');
    if (policiesSection) {
        requestAnimationFrame(() => {
            policiesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    }
};

function renderGallery(selectedCategory = 'All') {
    const grid = document.getElementById('gallery-grid');
    if (!grid) return;
    const items = selectedCategory === 'All' ? GALLERY_PHOTOS : GALLERY_PHOTOS.filter(photo => photo.category === selectedCategory);
    grid.innerHTML = items.map(photo => {
        const url = escapeHtml(photo.url);
        const title = escapeHtml(photo.title);
        const cat = escapeHtml(photo.category);
        return `<button type="button" class="group text-left bg-white rounded-2xl overflow-hidden border border-ivory-200 shadow-sm cursor-pointer" data-url="${url}" data-title="${title}" data-category="${cat}"><div class="aspect-[4/3] overflow-hidden bg-ivory-200"><img src="${url}" alt="${title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" decoding="async"></div><div class="p-4"><span class="text-[11px] font-semibold uppercase tracking-wider text-terracotta-600 block">${cat}</span><h3 class="text-sm font-bold text-forest-900 mt-0.5">${title}</h3></div></button>`;
    }).join('');
    grid.querySelectorAll('[data-url]').forEach(card => card.addEventListener('click', () => window.openLightbox(card.dataset.url, card.dataset.title, card.dataset.category)));
}

window.filterGallery = function filterGallery(category) {
    document.querySelectorAll('.gallery-filter-btn').forEach(btn => {
        const active = btn.getAttribute('data-filter') === category;
        btn.className = active
            ? 'gallery-filter-btn px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-semibold bg-forest-900 text-white cursor-pointer'
            : 'gallery-filter-btn px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-semibold bg-white border border-ivory-200 text-forest-800 hover:bg-ivory-100 cursor-pointer';
    });
    renderGallery(category);
};

window.openLightbox = function openLightbox(url, title, category) {
    const modal = document.getElementById('lightbox-modal');
    const img = document.getElementById('lightbox-image');
    const titleEl = document.getElementById('lightbox-title');
    const catEl = document.getElementById('lightbox-category');
    const closeBtn = document.getElementById('lightbox-close-btn');
    if (!modal || !img || !titleEl || !catEl) return;

    lastFocusedElement = document.activeElement;
    img.src = url;
    img.alt = title;
    titleEl.textContent = title;
    catEl.textContent = category;
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
};

window.closeLightbox = function closeLightbox() {
    const modal = document.getElementById('lightbox-modal');
    if (!modal || modal.classList.contains('hidden')) return;
    modal.classList.add('hidden');
    document.body.style.overflow = '';
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
    }
    lastFocusedElement = null;
};

function setupHotelConfig() {
    document.querySelectorAll('[data-hotel-name]').forEach(el => el.textContent = HOTEL_CONFIG.hotelName);

    document.querySelectorAll('a[href^="tel:+919765432109"]').forEach(el => {
        el.href = `tel:${HOTEL_CONFIG.displayPhone.replace(/[^0-9+]/g, '')}`;
        el.innerHTML = el.innerHTML.replace('+91 97654 32109', escapeHtml(HOTEL_CONFIG.displayPhone));
    });

    document.querySelectorAll('a[href^="tel:+912162234890"]').forEach(el => {
        el.href = `tel:${HOTEL_CONFIG.landlineTel}`;
        el.innerHTML = el.innerHTML.replace('+91 2162 234 890', escapeHtml(HOTEL_CONFIG.landline));
    });

    const map = document.querySelector('[title="Satara Location Map"]');
    if (map) map.setAttribute('data-src', HOTEL_CONFIG.googleMapsEmbedUrl);
}

function showFormError(errorEl, message, focusEl) {
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.remove('hidden');
    }
    if (focusEl && typeof focusEl.focus === 'function') {
        focusEl.focus();
    }
}

function clearFormFeedback(errorEl, fallbackEl) {
    if (errorEl) {
        errorEl.textContent = '';
        errorEl.classList.add('hidden');
    }
    if (fallbackEl) {
        fallbackEl.innerHTML = '';
        fallbackEl.classList.add('hidden');
    }
}

function validateEnquiryFields({ nameEl, phoneEl, requirePhone, checkInEl, checkOutEl, guestsEl, maxGuests }) {
    const name = cleanText(nameEl?.value);
    if (name.length < 2) {
        return { error: 'Please enter your full name (at least 2 characters).', focusEl: nameEl };
    }

    if (requirePhone) {
        const phone = cleanText(phoneEl?.value);
        const digits = phone.replace(/\D/g, '');
        if (digits.length < 7 || digits.length > 15) {
            return { error: 'Please enter a valid phone number (7 to 15 digits).', focusEl: phoneEl };
        }
    }

    const today = getLocalTodayIso();
    const checkIn = cleanText(checkInEl?.value);
    const checkOut = cleanText(checkOutEl?.value);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(checkIn)) {
        return { error: 'Please select a valid check-in date.', focusEl: checkInEl };
    }
    if (checkIn < today) {
        return { error: 'Check-in date cannot be in the past.', focusEl: checkInEl };
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(checkOut)) {
        return { error: 'Please select a valid check-out date.', focusEl: checkOutEl };
    }
    if (checkOut <= checkIn) {
        return { error: 'Check-out date must be after the check-in date.', focusEl: checkOutEl };
    }

    const guestsRaw = Number(guestsEl?.value);
    if (!Number.isInteger(guestsRaw) || guestsRaw < 1 || guestsRaw > maxGuests) {
        return { error: `Guests must be a whole number between 1 and ${maxGuests}.`, focusEl: guestsEl };
    }

    return { error: null };
}

function bindDateConstraints(checkInId, checkOutId) {
    const checkInEl = document.getElementById(checkInId);
    const checkOutEl = document.getElementById(checkOutId);
    if (!checkInEl || !checkOutEl) return;

    const today = getLocalTodayIso();
    checkInEl.min = today;
    checkOutEl.min = addDaysIso(today, 1) || today;

    checkInEl.addEventListener('change', () => {
        const minOut = addDaysIso(checkInEl.value, 1);
        if (minOut) {
            checkOutEl.min = minOut;
            if (checkOutEl.value && checkOutEl.value < minOut) {
                checkOutEl.value = minOut;
            }
        }
    });
}

function openWhatsAppOrFallback(url, fallbackEl) {
    const popup = window.open(url, '_blank', 'noopener,noreferrer');
    if (!popup && fallbackEl) {
        fallbackEl.innerHTML = `Pop-up was blocked by your browser. <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="font-semibold underline text-whatsapp-600">Tap here to open WhatsApp directly</a>.`;
        fallbackEl.classList.remove('hidden');
    }
}

async function copyToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (_err) {
            // Fall through to textarea fallback
        }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.pointerEvents = 'none';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
        ok = document.execCommand('copy');
    } catch (_err) {
        ok = false;
    }
    document.body.removeChild(ta);
    return ok;
}

function setupWhatsAppActions() {
    const defaultUrl = buildWhatsAppUrl(composeEnquiryMessage());
    ['topbar-whatsapp-link', 'header-whatsapp-btn', 'mobile-whatsapp-btn', 'hero-whatsapp-cta', 'rooms-whatsapp-cta', 'contact-direct-whatsapp'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.href = defaultUrl;
    });

    bindDateConstraints('quick-checkin', 'quick-checkout');
    bindDateConstraints('contact-checkin', 'contact-checkout');

    const quickForm = document.getElementById('home-quick-enquiry-form');
    const quickError = document.getElementById('quick-form-error');
    const quickFallback = document.getElementById('quick-form-fallback');

    quickForm?.querySelectorAll('input, select').forEach(el => {
        el.addEventListener('input', () => clearFormFeedback(quickError, quickFallback));
    });

    quickForm?.addEventListener('submit', event => {
        event.preventDefault();
        clearFormFeedback(quickError, quickFallback);

        const nameEl = document.getElementById('quick-name');
        const checkInEl = document.getElementById('quick-checkin');
        const checkOutEl = document.getElementById('quick-checkout');
        const roomEl = document.getElementById('quick-room');
        const guestsEl = document.getElementById('quick-guests');

        const { error, focusEl } = validateEnquiryFields({
            nameEl,
            requirePhone: false,
            checkInEl,
            checkOutEl,
            guestsEl,
            maxGuests: 12,
        });
        if (error) {
            showFormError(quickError, error, focusEl);
            return;
        }

        const message = composeEnquiryMessage({
            name: nameEl?.value,
            checkIn: checkInEl?.value,
            checkOut: checkOutEl?.value,
            room: roomEl?.value,
            guests: guestsEl?.value,
        });
        openWhatsAppOrFallback(buildWhatsAppUrl(message), quickFallback);
    });

    const contactForm = document.getElementById('contact-whatsapp-form');
    const contactError = document.getElementById('contact-form-error');
    const contactFallback = document.getElementById('contact-form-fallback');
    const copyBtn = document.getElementById('copy-enquiry-btn');
    const copyStatus = document.getElementById('copy-status-msg');

    contactForm?.querySelectorAll('input, select, textarea').forEach(el => {
        el.addEventListener('input', () => clearFormFeedback(contactError, contactFallback));
    });

    function readContactMessage() {
        return composeEnquiryMessage({
            name: document.getElementById('contact-name')?.value,
            phone: document.getElementById('contact-phone')?.value,
            checkIn: document.getElementById('contact-checkin')?.value,
            checkOut: document.getElementById('contact-checkout')?.value,
            room: document.getElementById('contact-room')?.value,
            guests: document.getElementById('contact-guests')?.value,
            notes: document.getElementById('contact-notes')?.value,
        });
    }

    contactForm?.addEventListener('submit', event => {
        event.preventDefault();
        clearFormFeedback(contactError, contactFallback);

        const nameEl = document.getElementById('contact-name');
        const phoneEl = document.getElementById('contact-phone');
        const checkInEl = document.getElementById('contact-checkin');
        const checkOutEl = document.getElementById('contact-checkout');
        const guestsEl = document.getElementById('contact-guests');

        const { error, focusEl } = validateEnquiryFields({
            nameEl,
            phoneEl,
            requirePhone: true,
            checkInEl,
            checkOutEl,
            guestsEl,
            maxGuests: 20,
        });
        if (error) {
            showFormError(contactError, error, focusEl);
            return;
        }

        openWhatsAppOrFallback(buildWhatsAppUrl(readContactMessage()), contactFallback);
    });

    copyBtn?.addEventListener('click', async () => {
        const copied = await copyToClipboard(readContactMessage());
        if (copyStatus) {
            copyStatus.textContent = copied ? 'Enquiry message copied.' : 'Select and copy your details manually.';
        }
        if (copyStatusTimer) clearTimeout(copyStatusTimer);
        copyStatusTimer = setTimeout(() => {
            if (copyStatus) copyStatus.textContent = '';
            copyStatusTimer = null;
        }, 3000);
    });
}

function setupGlobalListeners() {
    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        const lightbox = document.getElementById('lightbox-modal');
        if (lightbox && !lightbox.classList.contains('hidden')) {
            window.closeLightbox();
            return;
        }
        const mobileMenu = document.getElementById('mobile-menu');
        if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
            window.toggleMobileMenu(false);
            document.getElementById('mobile-menu-toggle')?.focus();
        }
    });

    document.addEventListener('click', event => {
        const mobileMenu = document.getElementById('mobile-menu');
        const toggleBtn = document.getElementById('mobile-menu-toggle');
        if (!mobileMenu || mobileMenu.classList.contains('hidden')) return;
        if (!mobileMenu.contains(event.target) && !toggleBtn?.contains(event.target)) {
            window.toggleMobileMenu(false);
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth >= 1024) {
            window.toggleMobileMenu(false);
        }
    });

    window.addEventListener('hashchange', () => {
        applyRouteFromHash();
    });
}

function applyRouteFromHash() {
    const rawHash = (window.location.hash || '').replace(/^#/, '').toLowerCase();
    if (rawHash.startsWith('policy-')) {
        const tab = rawHash.replace('policy-', '');
        window.navigateTo('amenities', { scrollToTop: false, updateHash: false });
        window.switchPolicyTab(tab);
        return;
    }
    if (VALID_PAGES.includes(rawHash)) {
        window.navigateTo(rawHash, { scrollToTop: true, updateHash: false });
        return;
    }
    window.navigateTo('home', { scrollToTop: false, updateHash: false });
}

document.addEventListener('DOMContentLoaded', () => {
    try {
        const yearEl = document.getElementById('current-year');
        if (yearEl) yearEl.textContent = String(new Date().getFullYear());
        setupHotelConfig();
        renderRooms();
        renderGallery('All');
        window.switchPolicyTab('cancellation');
        setupWhatsAppActions();
        setupGlobalListeners();
        applyRouteFromHash();
        if (window.lucide) window.lucide.createIcons();
    } catch (error) {
        console.error('Initialization error:', error);
    }
});

window.addEventListener('load', () => {
    if (window.lucide) window.lucide.createIcons();
});
