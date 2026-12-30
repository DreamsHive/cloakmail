import { describe, test, expect } from 'vitest';
import { secondsUntilSelfDestruct } from '../selfDestruct';

const NOW = Date.parse('2026-01-01T12:00:00.000Z');
const DAY = 86400;

describe('secondsUntilSelfDestruct', () => {
	test('counts down from the newest message, not from page load', () => {
		const received = '2026-01-01T11:00:00.000Z'; // one hour ago
		expect(secondsUntilSelfDestruct(received, DAY, NOW)).toBe(DAY - 3600);
	});

	test('honours a non-default TTL', () => {
		const received = '2026-01-01T11:30:00.000Z'; // 30 minutes ago
		expect(secondsUntilSelfDestruct(received, 3600, NOW)).toBe(1800);
	});

	test('is stable across reloads for the same message', () => {
		const received = '2026-01-01T09:00:00.000Z';
		const first = secondsUntilSelfDestruct(received, DAY, NOW);
		const second = secondsUntilSelfDestruct(received, DAY, NOW + 5000);
		expect(first - second).toBe(5);
	});

	test('shows the full window for an empty inbox', () => {
		expect(secondsUntilSelfDestruct(undefined, DAY, NOW)).toBe(DAY);
	});

	test('never returns a negative value once expired', () => {
		const received = '2025-12-30T12:00:00.000Z'; // two days ago
		expect(secondsUntilSelfDestruct(received, DAY, NOW)).toBe(0);
	});

	test('never exceeds the TTL when the client clock lags the server', () => {
		const received = '2026-01-01T12:10:00.000Z'; // ten minutes in the future
		expect(secondsUntilSelfDestruct(received, DAY, NOW)).toBe(DAY);
	});

	test('falls back to the full window on an unparseable timestamp', () => {
		expect(secondsUntilSelfDestruct('not a date', DAY, NOW)).toBe(DAY);
	});

	test('returns zero for a non-positive or invalid TTL', () => {
		expect(secondsUntilSelfDestruct('2026-01-01T11:00:00.000Z', 0, NOW)).toBe(0);
		expect(secondsUntilSelfDestruct('2026-01-01T11:00:00.000Z', Number.NaN, NOW)).toBe(0);
	});
});
