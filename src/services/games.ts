import type { Game } from '../types/games';

function isGame(value: unknown): value is Game {
	if (typeof value !== 'object' || value === null) {
		return false;
	}

	const game = value as Record<string, unknown>;

	return (
		typeof game.name === 'string' &&
		game.name.trim().length > 0 &&
		(game.manufacturer == null || typeof game.manufacturer === 'string') &&
		(game.year == null ||
			typeof game.year === 'number' ||
			typeof game.year === 'string')
	);
}

export async function getGames() {
	const response = await fetch(
		'https://pbsc-games-api.invadernny.org/api/data',
		{
			signal: AbortSignal.timeout(10000),
		},
	);

	if (!response.ok) {
		throw new Error(`Games API returned ${response.status}`);
	}

	const result = await response.json();

	if (!Array.isArray(result?.data?.machines)) {
		throw new Error('Invalid games API response');
	}

	return result.data.machines.filter(isGame);
}
