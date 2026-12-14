import "fake-indexeddb/auto";
import { cleanup } from "@solidjs/testing-library";
import { afterEach } from "vitest";

// Globals are off, so testing-library doesn't auto-clean; leftover DOM and router state leak between tests.
afterEach(cleanup);
