import '@testing-library/jest-dom'
import { beforeAll, afterEach, afterAll } from 'vitest'
import { server } from './mocks/server'

// Mocks globais ou comportamentos de teste
beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
