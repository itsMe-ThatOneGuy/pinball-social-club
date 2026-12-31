import DOMPurify from 'dompurify';

export function initCalendar() {
	const modal = document.querySelector<HTMLDialogElement>('#modal');

	if (!modal) return;

	const cards = Array.from(
		document.querySelectorAll<HTMLElement>('.calendar-card[data-id]'),
	);

	const closeButton =
		modal.querySelector<HTMLButtonElement>('[data-modal-close]');

	const image = modal.querySelector<HTMLImageElement>('[data-modal-image]');

	const imageRow = modal.querySelector<HTMLElement>('[data-modal-image-row]');

	const description = modal.querySelector<HTMLElement>(
		'[data-modal-description]',
	);

	const descriptionToggle = modal.querySelector<HTMLButtonElement>(
		'[data-modal-description-toggle]',
	);

	const descriptionRow = modal.querySelector<HTMLElement>(
		'[data-modal-description-row]',
	);

	const stats = modal.querySelector<HTMLElement>('[data-modal-stats]');

	const shareButton =
		modal.querySelector<HTMLButtonElement>('[data-modal-share]');

	const shareLabel = modal.querySelector<HTMLElement>(
		'[data-modal-share-label]',
	);

	const status = modal.querySelector<HTMLElement>('[data-modal-status]');

	let currentEventId: string | null = null;
	let previousFocus: HTMLElement | null = null;
	let addedScrollLock = false;

	function setText(selector: string, value = '') {
		const element = modal!.querySelector<HTMLElement>(selector);

		if (element) {
			element.textContent = value;
		}
	}

	function setOptionalField(field: string, value = '') {
		const text = value.trim();

		setText(`[data-modal-${field}]`, text);

		const row = modal!.querySelector<HTMLElement>(`[data-modal-${field}-row]`);

		if (row) {
			row.hidden = !text;
		}
	}

	function updateDescriptionToggle() {
		if (!description || !descriptionToggle || !modal!.open) {
			return;
		}

		description.classList.remove('line-clamp-2');

		const fullHeight = description.scrollHeight;

		description.classList.add('line-clamp-2');

		const collapsedHeight = description.clientHeight;

		const isTooLong = fullHeight > collapsedHeight + 1;

		descriptionToggle.hidden = !isTooLong;

		descriptionToggle.setAttribute('aria-expanded', 'false');

		descriptionToggle.textContent = 'Show More +';
	}

	descriptionToggle?.addEventListener('click', () => {
		if (!description) return;

		const isExpanded =
			descriptionToggle.getAttribute('aria-expanded') === 'true';

		description.classList.toggle('line-clamp-2', isExpanded);

		descriptionToggle.setAttribute('aria-expanded', String(!isExpanded));

		descriptionToggle.textContent = isExpanded ? 'Show More +' : 'Show Less −';
	});

	function showModal() {
		if (modal!.open) return;

		previousFocus =
			document.activeElement instanceof HTMLElement
				? document.activeElement
				: null;

		modal!.showModal();

		addedScrollLock = !document.body.classList.contains('overflow-hidden');

		document.body.classList.add('overflow-hidden');
	}

	function hideModal() {
		if (modal!.open) {
			modal!.close();
		}

		if (addedScrollLock) {
			document.body.classList.remove('overflow-hidden');
		}

		addedScrollLock = false;
		currentEventId = null;

		previousFocus?.focus({
			preventScroll: true,
		});

		previousFocus = null;
	}

	function renderModal(card: HTMLElement) {
		currentEventId = card.dataset.id ?? null;

		setText('[data-modal-title]', card.dataset.title);

		setText('[data-modal-date]', card.dataset.date);

		setOptionalField('doors', card.dataset.doors);

		setOptionalField('start', card.dataset.start);

		setOptionalField('entry', card.dataset.entry);

		setOptionalField('prize', card.dataset.prize);

		if (stats) {
			stats.hidden = !card.dataset.entry?.trim() && !card.dataset.prize?.trim();
		}

		// Event image
		if (image && imageRow) {
			const imageSrc = card.dataset.image ?? '';

			imageRow.hidden = !imageSrc;

			if (imageSrc) {
				image.src = imageSrc;
				image.alt = card.dataset.title ?? '';
			} else {
				image.removeAttribute('src');
				image.alt = '';
			}
		}

		// Sanitized description
		if (description) {
			description.innerHTML = DOMPurify.sanitize(
				card.dataset.description ?? '',
			);

			description.classList.add('line-clamp-2');

			if (descriptionRow) {
				descriptionRow.hidden = !description.innerHTML.trim();
			}
		}

		if (shareLabel) {
			shareLabel.textContent = 'Copy Event Link';
		}

		if (status) {
			status.textContent = '';
		}

		showModal();

		modal!.scrollTop = 0;

		requestAnimationFrame(updateDescriptionToggle);
	}

	function openModal(card: HTMLElement) {
		const eventId = card.dataset.id;

		if (!eventId) return;

		const url = new URL(window.location.href);

		url.hash = encodeURIComponent(eventId);

		if (url.href !== window.location.href) {
			history.pushState(
				{
					eventModal: true,
					eventId,
				},
				'',
				url,
			);
		}

		renderModal(card);
	}

	function syncModalWithUrl() {
		let eventId: string;

		try {
			eventId = decodeURIComponent(window.location.hash.slice(1));
		} catch {
			hideModal();
			return;
		}

		if (!eventId) {
			hideModal();
			return;
		}

		const card = cards.find((item) => item.dataset.id === eventId);

		if (!card) {
			hideModal();
			return;
		}

		if (modal!.open && currentEventId === eventId) {
			return;
		}

		renderModal(card);
	}

	function closeModal() {
		if (
			history.state?.eventModal === true &&
			history.state.eventId === currentEventId
		) {
			history.back();
			return;
		}

		const url = new URL(window.location.href);

		url.hash = '';

		history.replaceState(history.state, '', url);

		hideModal();
	}

	// Open event details
	cards.forEach((card) => {
		const button = card.querySelector<HTMLButtonElement>('[data-event-open]');

		button?.addEventListener('click', () => openModal(card));
	});

	// Close button
	closeButton?.addEventListener('click', closeModal);

	// Backdrop click
	modal.addEventListener('click', (event) => {
		if (event.target !== modal) return;

		const rect = modal.getBoundingClientRect();

		const outside =
			event.clientX < rect.left ||
			event.clientX > rect.right ||
			event.clientY < rect.top ||
			event.clientY > rect.bottom;

		if (outside) {
			closeModal();
		}
	});

	// Native Escape key handling
	modal.addEventListener('cancel', (event) => {
		event.preventDefault();
		closeModal();
	});

	// Copy shareable event URL
	shareButton?.addEventListener('click', async () => {
		const url = window.location.href;

		try {
			await navigator.clipboard.writeText(url);

			if (shareLabel) {
				shareLabel.textContent = 'Link Copied!';
			}

			if (status) {
				status.textContent = 'Event link copied to clipboard.';
			}
		} catch {
			if (shareLabel) {
				shareLabel.textContent = 'Copy URL from Address Bar';
			}

			if (status) {
				status.textContent = 'Unable to copy the event link.';
			}
		}
	});

	window.addEventListener('popstate', syncModalWithUrl);

	window.addEventListener('hashchange', syncModalWithUrl);

	syncModalWithUrl();
}
