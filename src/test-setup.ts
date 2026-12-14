import "fake-indexeddb/auto";
import { cleanup, configure } from "@solidjs/testing-library";
import { afterEach } from "vitest";

// Globals are off, so testing-library doesn't auto-clean; leftover DOM and router state leak between tests.
afterEach(cleanup);

// Screens read from fake IndexedDB, which can be slow on a busy machine. Wait a little longer before failing.
configure({ asyncUtilTimeout: 4000 });
