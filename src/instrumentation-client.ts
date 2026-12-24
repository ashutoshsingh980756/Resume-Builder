import { config } from "zod/v4/core";

// Avoid the Function constructor probe and generated validators under strict CSP.
config({ jitless: true });
