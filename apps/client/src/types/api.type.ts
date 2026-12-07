/** Ошибки по полям: ключ — имя поля, значение — сообщение (раздел 2). */
export type ApiErrors = Record<string, string>;

/**
 * Тело ошибки любого эндпоинта — раздел 7 API_CONTRACT.md.
 * Используется и для ошибок валидации (`errors` по полям),
 * и для общих ошибок (`errors.detail`).
 */
export interface ApiErrorBody {
	status: "error";
	errors: ApiErrors;
}
