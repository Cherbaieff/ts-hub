import type { HttpHandler } from 'msw'

// Add shared request handlers here, or use `server.use(...)` inside a
// specific test to override/extend them for that test only.
export const handlers: HttpHandler[] = []
