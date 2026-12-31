export function initGameDirectory() {
	const list = document.querySelector<HTMLUListElement>('#game-list');

	const search = document.querySelector<HTMLInputElement>('#game-search');

	const manufacturer =
		document.querySelector<HTMLSelectElement>('#game-manufacturer');

	const sort = document.querySelector<HTMLSelectElement>('#game-sort');

	const count = document.querySelector<HTMLElement>('#game-count');

	const emptyState = document.querySelector<HTMLElement>('#no-game-results');

	const resetButton = document.querySelector<HTMLButtonElement>(
		'#reset-game-filters',
	);

	const controls = document.querySelector<HTMLElement>('[data-game-controls]');

	if (!list || !search || !manufacturer || !sort) {
		return;
	}

	const cards = Array.from(
		list.querySelectorAll<HTMLElement>('[data-game-card]'),
	);

	// Cache each machine's searchable information.
	const machines = cards.map((card) => {
		const rawYear = card.dataset.year?.trim() ?? '';
		const year = Number(rawYear);

		return {
			element: card,
			name: card.dataset.name ?? '',
			manufacturer: card.dataset.manufacturer ?? '',
			year: rawYear && Number.isFinite(year) && year > 0 ? year : null,
			searchText: [
				card.dataset.name,
				card.dataset.manufacturer,
				card.dataset.year,
			]
				.filter(Boolean)
				.join(' ')
				.toLowerCase(),
		};
	});

	type Machine = (typeof machines)[number];

	function compareNames(a: Machine, b: Machine) {
		return a.name.localeCompare(b.name);
	}

	function compareYears(a: Machine, b: Machine, descending = false) {
		// Machines without a release year appear last.
		if (a.year === null && b.year === null) {
			return compareNames(a, b);
		}

		if (a.year === null) return 1;
		if (b.year === null) return -1;

		const difference = descending ? b.year - a.year : a.year - b.year;

		return difference || compareNames(a, b);
	}

	function updateDirectory() {
		const query = search!.value.trim().toLowerCase();

		const selectedManufacturer = manufacturer!.value;

		const sortBy = sort!.value;

		const sortedMachines = [...machines].sort((a, b) => {
			switch (sortBy) {
				case 'za':
					return compareNames(b, a);

				case 'newest':
					return compareYears(a, b, true);

				case 'oldest':
					return compareYears(a, b);

				case 'manufacturer':
					return (
						a.manufacturer.localeCompare(b.manufacturer) || compareNames(a, b)
					);

				default:
					return compareNames(a, b);
			}
		});

		let visibleCount = 0;

		const fragment = document.createDocumentFragment();

		for (const machine of sortedMachines) {
			const matchesSearch = query
				.split(/\s+/)
				.every((term) => machine.searchText.includes(term));

			const matchesManufacturer =
				!selectedManufacturer || machine.manufacturer === selectedManufacturer;

			const visible = matchesSearch && matchesManufacturer;

			machine.element.hidden = !visible;

			if (visible) {
				visibleCount++;

				const number = machine.element.querySelector('[data-game-number]');

				if (number) {
					number.textContent = String(visibleCount).padStart(2, '0');
				}
			}

			fragment.append(machine.element);
		}

		list!.append(fragment);

		if (count) {
			count.textContent =
				`Showing ${visibleCount} of ` + `${machines.length} Machines`;
		}

		if (emptyState) {
			emptyState.hidden = visibleCount !== 0;
		}

		list!.hidden = visibleCount === 0;
	}

	function resetFilters() {
		search!.value = '';
		manufacturer!.value = '';
		sort!.value = 'az';

		updateDirectory();
		search!.focus();
	}

	search.addEventListener('input', updateDirectory);

	manufacturer.addEventListener('change', updateDirectory);

	sort.addEventListener('change', updateDirectory);

	resetButton?.addEventListener('click', resetFilters);

	if (controls) {
		controls.hidden = false;
	}

	updateDirectory();
}
