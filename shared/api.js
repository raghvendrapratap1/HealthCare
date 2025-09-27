/**
 * Shared code between client and server
 * Useful to share types between client and server
 * and/or small pure JS functions that can be used on both client and server
 */

/**
 * Example response type for /api/demo
 */
// Note: In JavaScript, we don't have interfaces, but we can use JSDoc comments for documentation
// and runtime validation with libraries like Zod if needed

/**
 * @typedef {Object} DemoResponse
 * @property {string} message
 */
