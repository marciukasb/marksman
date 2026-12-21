import '@testing-library/jest-dom';
import 'fake-indexeddb/auto';

// jsdom has no object URLs; browsers do
if (!URL.createObjectURL) URL.createObjectURL = () => 'blob:test';
if (!URL.revokeObjectURL) URL.revokeObjectURL = () => {};

// React Router builds a Request with jsdom's AbortSignal, which Node's Request rejects, so every navigation failed in tests
const NodeRequest = globalThis.Request;
globalThis.Request = class extends NodeRequest {
  constructor(input: RequestInfo | URL, init?: RequestInit) {
    super(input, init && { ...init, signal: undefined });
  }
} as typeof Request;

// Tests must mock GitHub; a forgotten mock fails here instead of calling the real API
globalThis.fetch = (input: RequestInfo | URL) =>
  Promise.reject(new Error(`Tests must not reach the network: ${input instanceof Request ? input.url : String(input)}`));
