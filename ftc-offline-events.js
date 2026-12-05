// Events whose teams and schedule are built in, for when FTCScout / FIRST can't supply them.
//
// Typed in from the printed qualification schedule. The site uses this only when FTCScout has nothing
// for the event (it's down, or hasn't published it yet); real data from FTCScout always wins.
// Each match is [Red 1, Red 2, Blue 1, Blue 2]; matches are numbered in order starting at 1.
//
// To add another event: add an entry keyed "<season>/<EVENT CODE>".

export const OFFLINE_EVENTS = {
	"2026/CAONSCQ": {
		name: "St. Catherines Qualifier",
		type: "Qualifier",
		city: "St. Catharines",
		state: "ON",
		country: "Canada",
		matches: [
			[37511, 16417, 27076, 32687],
			[35857, 24418, 21909, 19836],
			[18433, 23880, 25049, 30418],
			[33416, 38251, 18846, 27631],
			[27831, 32195, 27966, 22582],
			[19138, 21393, 35858, 19487],
			[27631, 16417, 23880, 21909],
			[18846, 18433, 22582, 35857],
			[30418, 21393, 24418, 27831],
			[19487, 27966, 38251, 27076],
			[19138, 32687, 32195, 25049],
			[35858, 37511, 19836, 33416],
			[19487, 35857, 16417, 27831],
			[23880, 18846, 21393, 27966],
			[33416, 27076, 19138, 18433],
			[24418, 32195, 27631, 37511],
			[21909, 35858, 38251, 25049],
			[30418, 19836, 32687, 22582],
			[27966, 16417, 18433, 24418],
			[27076, 18846, 27831, 35858],
			[22582, 27631, 25049, 19487],
			[30418, 19138, 35857, 37511],
			[21393, 21909, 32687, 33416],
			[32195, 38251, 19836, 23880],
			[27966, 27631, 35858, 30418],
			[27831, 21909, 37511, 18433],
			[24418, 32687, 19487, 18846],
			[35857, 33416, 32195, 23880],
			[38251, 22582, 16417, 19138],
			[25049, 19836, 21393, 27076]
		]
	}
};

/* "2026/CAONSCQ" lookups, case-insensitive on the code. */
export const offlineEvent = (season, code) => OFFLINE_EVENTS[`${season}/${String(code).toUpperCase()}`] ?? null;

export function offlineEventsFor(season) {
	return Object.entries(OFFLINE_EVENTS)
		.filter(([key]) => key.startsWith(`${season}/`))
		.map(([key, event]) => ({ code: key.split("/")[1], ...event }));
}

/* The event, its teams and its matches in the shape FTCScout's REST API returns them, so everything
   built on that data (scouting, the event pages, the picklist, the sheets) works unchanged. */
export function offlineRaw(season, code, part) {
	const event = offlineEvent(season, code);
	if (!event) return undefined;

	if (part === "teams") {
		return [...new Set(event.matches.flat())].sort((a, b) => a - b).map(teamNumber => ({ teamNumber, stats: null }));
	}

	if (part === "matches") {
		const stations = ["One", "Two"];
		return event.matches.map((teams, index) => ({
			id: index + 1,
			tournamentLevel: "Quals",
			series: 0,
			hasBeenPlayed: false,
			scheduledStartTime: null,
			teams: teams.map((teamNumber, slot) => ({ alliance: slot < 2 ? "Red" : "Blue", station: stations[slot % 2], teamNumber })),
			scores: null,
			builtIn: true
		}));
	}

	return {
		code: String(code).toUpperCase(), name: event.name, type: event.type, start: null, end: null, remote: false,
		city: event.city ?? null, state: event.state ?? null, country: event.country ?? null, liveStreamURL: null, livestreamsByDay: []
	};
}
