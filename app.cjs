// Startup file for hosts that run Node through Passenger (such as Hostinger), which cannot load an ES module directly.
const path = require("node:path");
// Beside the app folder, so redeploys keep it. (Not os.homedir(): under Passenger that is the domain folder.)
process.env.DATA_DIR ||= path.join(__dirname, "..", "syscan-data");
process.env.SECURE_COOKIES ||= "1";
import("./server/index.js").catch((error) => {
  console.error(error);
  process.exit(1);
});
