/**
 * @template [T=unknown]
 * @typedef {{success: boolean, result?: T, errors?: Array<{code: number, message: string}>}} ApiResponse
 */

/** @typedef {{id: string, name: string}} NamedResource */

/** @param {unknown} error */
function errorMessage(error) {
	return error instanceof Error ? error.message : String(error);
}

module.exports = { errorMessage };
