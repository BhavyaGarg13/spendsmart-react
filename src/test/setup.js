import "@testing-library/jest-dom/vitest";

import { webcrypto } from "node:crypto";

import { afterEach } from "vitest";

import { cleanup } from "@testing-library/react";

// The app uses crypto.randomUUID(); make sure the test environment has it
if (!globalThis.crypto?.randomUUID) {
    Object.defineProperty(
        globalThis,
        "crypto",
        {
            value: webcrypto
        }
    );
}

afterEach(() => {
    cleanup();
});