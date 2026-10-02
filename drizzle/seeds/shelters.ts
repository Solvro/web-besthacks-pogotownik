import { syncShelters } from "../../src/lib/services/shelters.js";

const count = await syncShelters();
console.error(`✅ Synced ${count.toString()} shelters`);
