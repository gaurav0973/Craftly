// A run that has not replied after this long is not coming back.
const GIVE_UP_AFTER_MS = 20 * 60 * 1000;

interface Timed {
    role: "USER" | "ASSISTANT";
    createdAt: Date | string;
}

/** Whether a recent request is still without a reply. `messages` are oldest first. */
export function isAwaitingReply(messages: Timed[], now: number) {
    const recent = messages.filter(
        (m) => m.role === "USER" && now - new Date(m.createdAt).getTime() < GIVE_UP_AFTER_MS,
    );
    if (recent.length === 0) return false;

    const since = new Date(recent[0].createdAt).getTime();
    const replies = messages.filter(
        (m) => m.role === "ASSISTANT" && new Date(m.createdAt).getTime() >= since,
    );
    return replies.length < recent.length;
}
