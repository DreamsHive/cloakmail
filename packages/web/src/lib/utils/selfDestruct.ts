/**
 * Seconds until a disposable inbox is removed.
 *
 * The server stores each message with its own TTL, and refreshes the TTL on the
 * inbox key every time a new message arrives:
 *
 *   await redis.expire(`email:${id}`, TTL);
 *   await redis.zadd(inboxKey, Date.now(), id);
 *   await redis.expire(inboxKey, TTL);
 *
 * So the inbox disappears TTL seconds after its *most recent* message, not after
 * the first one and not TTL after the page was opened.
 */
export function secondsUntilSelfDestruct(
	newestReceivedAt: string | undefined,
	ttlSeconds: number,
	now: number = Date.now()
): number {
	if (!Number.isFinite(ttlSeconds) || ttlSeconds <= 0) return 0;

	// An empty inbox has nothing to expire yet; show the full window.
	if (!newestReceivedAt) return Math.floor(ttlSeconds);

	const received = Date.parse(newestReceivedAt);
	if (Number.isNaN(received)) return Math.floor(ttlSeconds);

	const elapsed = (now - received) / 1000;
	// Clamp both ends: a clock skewed behind the server must not show more than
	// the TTL, and an expired inbox must not count into negative numbers.
	return Math.max(0, Math.min(Math.floor(ttlSeconds), Math.floor(ttlSeconds - elapsed)));
}
