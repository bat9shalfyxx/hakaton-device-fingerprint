const dateTimeFormatter = new Intl.DateTimeFormat("ru-RU", {
	dateStyle: "short",
	timeStyle: "medium",
});

/**
 * ISO-8601 из API → дата и время в локали браузера.
 * Некорректная строка даёт «—», а не «Invalid Date».
 */
export function formatDateTime(value: string): string {
	const date = new Date(value);

	if (Number.isNaN(date.getTime())) {
		return "—";
	}

	return dateTimeFormatter.format(date);
}

/**
 * Длинный hex-хеш → короткая форма для таблицы.
 * Полное значение показывать в `title`, а не в ячейке.
 */
export function formatHash(hash: string, visibleChars = 12): string {
	if (hash.length <= visibleChars) {
		return hash;
	}

	return `${hash.slice(0, visibleChars)}…`;
}
