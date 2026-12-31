const locks = new Set<string>();

const LOCK_CLASS = 'overflow-hidden';

let wasAlreadyLocked = false;

export function lockScroll(owner: string): void {
	if (locks.has(owner)) return;

	if (locks.size === 0) {
		wasAlreadyLocked = document.body.classList.contains(LOCK_CLASS);
	}

	locks.add(owner);

	document.body.classList.add(LOCK_CLASS);
}

export function unlockScroll(owner: string): void {
	if (!locks.delete(owner)) return;

	if (locks.size === 0) {
		if (!wasAlreadyLocked) {
			document.body.classList.remove(LOCK_CLASS);
		}

		wasAlreadyLocked = false;
	}
}
