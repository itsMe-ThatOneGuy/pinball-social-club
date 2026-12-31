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

	return result.data.machines.filter(
		(game) => typeof game?.name === 'string' && game.name.trim().length > 0,
	);
}
