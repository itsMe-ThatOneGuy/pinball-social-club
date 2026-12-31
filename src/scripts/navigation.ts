export function initNavigation(): void {
	const header = document.querySelector<HTMLElement>('#site-header');

	const mobileNavButton =
		document.querySelector<HTMLButtonElement>('#mobile-nav-button');

	const mobileNav = document.querySelector<HTMLElement>('#mobile-nav');

	const openText = document.querySelector('.open-mobile-nav');
	const closeText = document.querySelector('.close-mobile-nav');

	if (header && mobileNavButton && mobileNav && openText && closeText) {
		// Scroll configuration
		const scrollThreshold = 10;
		const hideAfter = 100;

		let lastScrollY = Math.max(window.scrollY, 0);
		let ticking = false;
		let ownsScrollLock = false;

		const isMenuOpen = () => {
			return mobileNav.dataset.visible === 'true';
		};

		// Header visibility
		const showHeader = () => {
			header.classList.remove('is-hidden');
		};

		const hideHeader = () => {
			header.classList.add('is-hidden');
		};

		// Mobile navigation
		const closeMenu = () => {
			if (!isMenuOpen()) return;

			mobileNav.dataset.visible = 'false';

			mobileNavButton.setAttribute('aria-expanded', 'false');
			mobileNavButton.setAttribute('aria-label', 'Open navigation menu');

			openText.classList.remove('hidden');
			closeText.classList.add('hidden');

			if (ownsScrollLock) {
				document.body.classList.remove('overflow-hidden');
				ownsScrollLock = false;
			}

			lastScrollY = Math.max(window.scrollY, 0);
		};

		const openMenu = () => {
			showHeader();

			mobileNav.dataset.visible = 'true';

			mobileNavButton.setAttribute('aria-expanded', 'true');
			mobileNavButton.setAttribute('aria-label', 'Close navigation menu');

			openText.classList.add('hidden');
			closeText.classList.remove('hidden');

			ownsScrollLock = !document.body.classList.contains('overflow-hidden');

			document.body.classList.add('overflow-hidden');
		};

		const toggleMenu = () => {
			if (isMenuOpen()) {
				closeMenu();
			} else {
				openMenu();
			}
		};

		// Scroll-aware header
		const updateHeader = () => {
			// Clamp scroll position to prevent overscroll issues.
			const maxScrollY = Math.max(
				document.documentElement.scrollHeight - window.innerHeight,
				0,
			);

			const currentScrollY = Math.min(Math.max(window.scrollY, 0), maxScrollY);

			const scrollDifference = currentScrollY - lastScrollY;

			header.classList.toggle('is-scrolled', currentScrollY > 20);

			// Keep navigation visible when the menu is open,
			// the header has keyboard focus, or we're near the top.
			if (
				isMenuOpen() ||
				header.matches(':focus-within') ||
				currentScrollY <= hideAfter
			) {
				showHeader();
				lastScrollY = currentScrollY;
				return;
			}

			// Ignore small scroll movements.
			if (Math.abs(scrollDifference) < scrollThreshold) {
				return;
			}

			if (scrollDifference > 0) {
				hideHeader();
			} else {
				showHeader();
			}

			lastScrollY = currentScrollY;
		};

		// Scroll listener
		window.addEventListener(
			'scroll',
			() => {
				if (ticking) return;

				ticking = true;

				window.requestAnimationFrame(() => {
					updateHeader();
					ticking = false;
				});
			},
			{ passive: true },
		);

		// Mobile menu button
		mobileNavButton.addEventListener('click', toggleMenu);

		// Close menu when navigating
		mobileNav.querySelectorAll('a').forEach((link) => {
			link.addEventListener('click', closeMenu);
		});

		// Reveal header when navigating with the keyboard
		header.addEventListener('focusin', showHeader);

		// Escape key
		document.addEventListener('keydown', (event) => {
			if (event.key === 'Escape' && isMenuOpen()) {
				closeMenu();
				mobileNavButton.focus();
			}
		});

		// Reset mobile menu when switching to desktop
		const desktopMedia = window.matchMedia('(min-width: 768px)');

		desktopMedia.addEventListener('change', (event) => {
			if (event.matches) {
				closeMenu();
			}

			showHeader();
			lastScrollY = Math.max(window.scrollY, 0);
		});

		// Initialize header state
		updateHeader();
	}
}
