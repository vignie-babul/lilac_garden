document.addEventListener('DOMContentLoaded', () => {
	const mobileBtn = document.getElementById('mobile-menu-btn');
	const mobileMenu = document.getElementById('mobile-menu');
	const burgerIcon = document.getElementById('mobile-menu-icon-open');
	const closeIcon = document.getElementById('mobile-menu-icon-close');
	const bookingModal = document.getElementById('booking-modal');
	const tourModal = document.getElementById('tour-modal');
	const modalRoomTitle = document.getElementById('modal-room-title');
	const bookingForm = document.getElementById('booking-form');
	const checkinInput = document.getElementById('booking-checkin');
	const checkoutInput = document.getElementById('booking-checkout');
	const nameInput = document.getElementById('booking-name');
	const phoneInput = document.getElementById('booking-phone');
	const formError = document.getElementById('booking-error');
	const toastEl = document.getElementById('toast-notification');
	const toastMsg = document.getElementById('toast-message');
	let toastTimer = null;

	function setMobileMenuOpen(isOpen) {
		mobileMenu.classList.toggle('is-open', isOpen);
		mobileBtn.setAttribute('aria-expanded', String(isOpen));
		mobileBtn.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
		burgerIcon.style.display = isOpen ? 'none' : 'block';
		closeIcon.style.display = isOpen ? 'block' : 'none';
	}

	if (mobileBtn && mobileMenu) {
		mobileBtn.addEventListener('click', () => {
			const isOpen = mobileMenu.classList.contains('is-open');
			setMobileMenuOpen(!isOpen);
		});

		mobileMenu.querySelectorAll('a, button').forEach((link) => {
			link.addEventListener('click', () => {
				setMobileMenuOpen(false);
			});
		});
	}

	function syncBodyScroll() {
		const hasOpenModal =
			bookingModal.classList.contains('is-open') || tourModal.classList.contains('is-open');
		document.body.classList.toggle('modal-open', hasOpenModal);
	}

	function openBookingModal(roomTitle) {
		modalRoomTitle.textContent = roomTitle;
		formError.textContent = '';
		bookingModal.classList.add('is-open');
		bookingModal.setAttribute('aria-hidden', 'false');
		syncBodyScroll();
		if (nameInput) {
			nameInput.focus();
		}
	}

	function closeBookingModal() {
		bookingModal.classList.remove('is-open');
		bookingModal.setAttribute('aria-hidden', 'true');
		syncBodyScroll();
	}

	function openTourModal() {
		tourModal.classList.add('is-open');
		tourModal.setAttribute('aria-hidden', 'false');
		syncBodyScroll();
	}

	function closeTourModal() {
		tourModal.classList.remove('is-open');
		tourModal.setAttribute('aria-hidden', 'true');
		syncBodyScroll();
	}

	function showToast(message) {
		toastMsg.textContent = message;
		toastEl.classList.add('is-visible');
		if (toastTimer) {
			clearTimeout(toastTimer);
		}
		toastTimer = setTimeout(() => {
			toastEl.classList.remove('is-visible');
		}, 4000);
	}

	function formatRuPhone(raw) {
		let digits = raw.replace(/\D/g, '');
		if (!digits) {
			return '';
		}
		if (digits[0] === '8' || digits[0] === '7') {
			digits = '7' + digits.slice(1);
		} else {
			digits = '7' + digits;
		}
		digits = digits.slice(0, 11);
		const p1 = digits.slice(1, 4);
		const p2 = digits.slice(4, 7);
		const p3 = digits.slice(7, 9);
		const p4 = digits.slice(9, 11);
		let out = '+7';
		if (p1) out += ' (' + p1;
		if (p1.length === 3) out += ')';
		if (p2) out += ' ' + p2;
		if (p3) out += '-' + p3;
		if (p4) out += '-' + p4;
		return out;
	}

	function nextDayIso(dateStr) {
		const dt = new Date(dateStr + 'T00:00:00');
		if (Number.isNaN(dt.getTime())) {
			return '';
		}
		dt.setDate(dt.getDate() + 1);
		const y = dt.getFullYear();
		const m = String(dt.getMonth() + 1).padStart(2, '0');
		const d = String(dt.getDate()).padStart(2, '0');
		return `${y}-${m}-${d}`;
	}

	if (checkinInput && checkoutInput) {
		const minCheckout = nextDayIso(checkinInput.value);
		if (minCheckout) {
			checkoutInput.min = minCheckout;
		}
		checkinInput.addEventListener('change', () => {
			const minOut = nextDayIso(checkinInput.value);
			if (minOut) {
				checkoutInput.min = minOut;
				if (!checkoutInput.value || checkoutInput.value <= checkinInput.value) {
					checkoutInput.value = minOut;
				}
			}
		});
	}

	if (phoneInput) {
		phoneInput.addEventListener('input', () => {
			const formatted = formatRuPhone(phoneInput.value);
			phoneInput.value = formatted;
		});
	}

	document.querySelectorAll('[data-open-booking]').forEach((btn) => {
		btn.addEventListener('click', () => {
			const targetRoom = btn.getAttribute('data-open-booking') || 'Павильон «Сиреневый сад»';
			if (btn.closest('#tour-modal')) {
				closeTourModal();
			}
			openBookingModal(targetRoom);
		});
	});

	document.querySelectorAll('[data-close-booking]').forEach((btn) => {
		btn.addEventListener('click', closeBookingModal);
	});

	document.querySelectorAll('[data-open-tour]').forEach((btn) => {
		btn.addEventListener('click', openTourModal);
	});

	document.querySelectorAll('[data-close-tour]').forEach((btn) => {
		btn.addEventListener('click', closeTourModal);
	});

	bookingModal.addEventListener('click', (event) => {
		if (event.target === bookingModal) {
			closeBookingModal();
		}
	});

	tourModal.addEventListener('click', (event) => {
		if (event.target === tourModal) {
			closeTourModal();
		}
	});

	document.addEventListener('keydown', (event) => {
		if (event.key === 'Escape') {
			if (bookingModal.classList.contains('is-open')) {
				closeBookingModal();
			}
			if (tourModal.classList.contains('is-open')) {
				closeTourModal();
			}
			if (mobileMenu.classList.contains('is-open')) {
				setMobileMenuOpen(false);
			}
		}
	});

	document.querySelectorAll('.tab-btn').forEach((btn) => {
		btn.addEventListener('click', () => {
			const category = btn.getAttribute('data-category') || 'all';
			document.querySelectorAll('.tab-btn').forEach((tab) => {
				tab.classList.remove('is-active');
				tab.setAttribute('aria-pressed', 'false');
			});
			btn.classList.add('is-active');
			btn.setAttribute('aria-pressed', 'true');

			document.querySelectorAll('.room-item').forEach((item) => {
				const cats = item.getAttribute('data-category') || '';
				const matches = category === 'all' || cats.split(/\s+/).includes(category);
				item.style.display = matches ? 'flex' : 'none';
			});
		});
	});

	if (bookingForm) {
		bookingForm.addEventListener('submit', (event) => {
			event.preventDefault();
			const nameVal = (nameInput.value || '').trim();
			const phoneDigits = (phoneInput.value || '').replace(/\D/g, '');
			const inVal = checkinInput.value;
			const outVal = checkoutInput.value;

			if (!inVal || !outVal || outVal <= inVal) {
				formError.textContent = 'Дата выезда должна быть позже даты заезда.';
				checkoutInput.focus();
				return;
			}
			if (nameVal.length < 2 || !/^[А-ЯЁа-яёA-Za-z\s-]+$/.test(nameVal)) {
				formError.textContent = 'Укажите корректное имя (от 2 букв).';
				nameInput.focus();
				return;
			}
			if (phoneDigits.length !== 11) {
				formError.textContent = 'Введите полный номер телефона в формате +7 (999) 000-00-00.';
				phoneInput.focus();
				return;
			}

			formError.textContent = '';
			closeBookingModal();
			bookingForm.reset();
			checkinInput.value = '2026-05-15';
			checkoutInput.value = '2026-05-18';
			showToast('Заявка принята! Служба приёма отеля свяжется с вами в течение 10 минут.');
		});
	}
});
