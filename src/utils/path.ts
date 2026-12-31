const BASE_URL = import.meta.env.BASE_URL.replace(/\/+$/, '');

export function withBase(path = ''): string {
	const normalizedPath = path.replace(/^\/+/, '');

	return `${BASE_URL}/${normalizedPath}`;
}
