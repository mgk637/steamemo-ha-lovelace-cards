import fs from "node:fs";
import vm from "node:vm";

globalThis.window = globalThis;
globalThis.HTMLElement = class {};
const registry = new Map();
globalThis.customElements = {
  get: (name) => registry.get(name),
  define: (name, ctor) => registry.set(name, ctor),
};

const source = fs.readFileSync(new URL("../dist/steamemo-switch-card.js", import.meta.url), "utf8");
if (!source.includes("data:image/png;base64,iVBOR")) {
  console.error("FAIL images are not embedded");
  process.exit(1);
}
if (source.includes("__IMG_")) {
  console.error("FAIL image placeholder left in dist");
  process.exit(1);
}
vm.runInThisContext(source, { filename: "steamemo-switch-card.js" });

const api = window.SteamemoSwitchCardApi;
let failed = 0;
function assert(cond, msg) {
  if (!cond) {
    failed += 1;
    console.error("FAIL", msg);
  } else {
    console.log("ok", msg);
  }
}

const GPS = "gps204v3xxxxxxxxxxxx";
const GS = "gs108v2xxxxxxxxxxxx";

function sensor(state, name) {
  return { state: String(state), attributes: name ? { friendly_name: name } : {} };
}

function states() {
  const s = {};
  const put = (id, value, name) => {
    s[id] = sensor(value, name);
  };
  put(`sensor.${GPS}_voltage`, "52.4", "Hallway GPS204 Voltage");
  put(`sensor.${GPS}_lan2_link`, "1.0G");
  put(`sensor.${GPS}_lan2_rx`, "120.5");
  put(`sensor.${GPS}_lan2_tx`, "8.2");
  put(`sensor.${GPS}_lan1_link`, "1.0G");
  put(`sensor.${GPS}_lan1_rx`, "40.1");
  put(`sensor.${GPS}_lan1_tx`, "88.4");
  put(`sensor.${GPS}_1_link`, "100M");
  put(`sensor.${GPS}_1_rx`, "2.1");
  put(`sensor.${GPS}_1_tx`, "0.4");
  put(`sensor.${GPS}_1_power`, "3.6");
  put(`switch.${GPS}_1_poe`, "on");
  put(`sensor.${GPS}_2_link`, "disconnected");
  put(`sensor.${GPS}_2_rx`, "0");
  put(`sensor.${GPS}_2_tx`, "0");
  put(`sensor.${GPS}_2_power`, "4.4");
  put(`switch.${GPS}_2_poe`, "off");
  put(`sensor.${GPS}_3_link`, "1.0G");
  put(`sensor.${GPS}_3_rx`, "15");
  put(`sensor.${GPS}_3_tx`, "3");
  put(`sensor.${GPS}_3_power`, "7.2");
  put(`switch.${GPS}_3_poe`, "on");
  put(`sensor.${GPS}_4_link`, "10M");
  put(`sensor.${GPS}_4_rx`, "0.2");
  put(`sensor.${GPS}_4_tx`, "0.1");
  put(`sensor.${GPS}_4_power`, "1.1");
  put(`switch.${GPS}_4_poe`, "on");
  put(`sensor.${GPS}_total_power`, "1.1");
  put(`sensor.${GPS}_firmware`, "6.0.250513", "Firmware");

  put(`sensor.${GS}_lan1_link`, "1.0G", "Office GS108 LAN1 Link");
  put(`sensor.${GS}_lan1_rx`, "10");
  put(`sensor.${GS}_lan1_tx`, "2");
  put(`sensor.${GS}_lan2_link`, "1.0G");
  put(`sensor.${GS}_lan2_rx`, "5");
  put(`sensor.${GS}_lan2_tx`, "1");
  put(`sensor.${GS}_lan3_link`, "100M");
  put(`sensor.${GS}_lan3_rx`, "1.5");
  put(`sensor.${GS}_lan3_tx`, "0.25");
  put(`sensor.${GS}_lan4_link`, "disconnected");
  put(`sensor.${GS}_lan4_rx`, "0");
  put(`sensor.${GS}_lan4_tx`, "0");
  put(`sensor.${GS}_lan5_link`, "10M");
  put(`sensor.${GS}_lan5_rx`, "0.1");
  put(`sensor.${GS}_lan5_tx`, "0.05");
  put(`sensor.${GS}_lan6_link`, "1.0G");
  put(`sensor.${GS}_lan6_rx`, "20");
  put(`sensor.${GS}_lan6_tx`, "4");
  put(`sensor.${GS}_lan7_link`, "unavailable");
  put(`sensor.${GS}_lan7_rx`, "unavailable");
  put(`sensor.${GS}_lan7_tx`, "unavailable");
  put(`sensor.${GS}_lan8_link`, "100M half duplex");
  put(`sensor.${GS}_lan8_rx`, "0.4");
  put(`sensor.${GS}_lan8_tx`, "0.2");

  put("sensor.kitchen_temperature", "21");
  put("sensor.other_device_lan1_link", "1.0G");
  put("sensor.cloud_gps204v3yyyyyyyyyyyy_lan1_link", "1.0G", "Cloud Home/Loft GPS204 LAN1 Link");
  put("sensor.cloud_gps204v3yyyyyyyyyyyy_1_link", "100M");
  put("switch.cloud_gps204v3yyyyyyyyyyyy_1_poe", "on");
  return s;
}

assert(api.linkColor("1.0G") === "lightgreen", "1.0G is green");
assert(api.linkColor("1000M") === "lightgreen", "1000M is green");
assert(api.linkColor("100M") === "orange", "100M is orange");
assert(api.linkColor("10M") === "orange", "10M is orange");
assert(api.linkColor("100M half duplex") === "orange", "100M half duplex is orange");
assert(api.linkColor("10M half duplex") === "orange", "10M half duplex is orange");
assert(api.linkColor("disconnected") === "grey", "disconnected is grey");
assert(api.linkColor("unavailable") === "grey", "unavailable is grey");
assert(api.resolveLang({ language: "auto" }, { language: "cs" }) === "cs", "auto uses hass Czech");
assert(api.resolveLang({ language: "en" }, { language: "cs" }) === "en", "explicit English wins");

const hass = { states: states(), language: "en" };
const found = api.detectSwitches(hass.states);
assert(found.some((item) => item.prefix === GPS && item.model === "gps204"), "detects GPS204");
assert(found.some((item) => item.prefix === GS && item.model === "gs108"), "detects GS108");
assert(
  found.some((item) => item.prefix === "cloud_gps204v3yyyyyyyyyyyy" && item.model === "gps204"),
  "detects cloud GPS204 prefix"
);
assert(!found.some((item) => item.prefix.includes("kitchen") || item.prefix === "other_device"), "ignores unrelated entities");
assert(found.find((item) => item.prefix === GPS).name === "Hallway GPS204", "friendly GPS204 name");

const gps = api.buildModel({ model: "gps204", prefix: GPS, title: "Hallway switch" }, hass);
const color = (key) => gps.leds.find((led) => led.key === key).color;
assert(color("sfp") === "lightgreen", "SFP 1.0G green");
assert(color("uplink") === "lightgreen", "uplink 1.0G green");
assert(color("1") === "orange", "port 1 100M orange");
assert(color("2") === "grey", "port 2 disconnected grey");
assert(color("3") === "lightgreen", "port 3 1.0G green");
assert(color("4") === "orange", "port 4 10M orange");
assert(color("vlan") === "grey", "VLAN stays grey");
assert(color("pwr") === "lightgreen", "PWR stays green");
assert(gps.summary.active === "5 / 6", "GPS204 active 5/6");
assert(gps.summary.poe === "11.9", "PoE sum ignores the off port and the buggy total");
assert(gps.summary.voltage === "52.4", "voltage");
assert(gps.summary.rx === "177.90", "GPS204 RX sum");
assert(gps.summary.tx === "100.10", "GPS204 TX sum");
assert(gps.watts.find((watt) => watt.key === "2").text === "PoE off", "PoE off label");
assert(gps.watts.find((watt) => watt.key === "2").off === true, "port 2 is explicitly off");
delete hass.states["switch." + GPS + "_1_poe"];
const protectedPort = api.buildModel({ model: "gps204", prefix: GPS, locked_ports: [1] }, hass);
assert(protectedPort.summary.poe === "11.9", "missing PoE switch still counts wattage, got " + protectedPort.summary.poe);
assert(protectedPort.watts.find((watt) => watt.key === "1").text === "3.6 W", "port 1 wattage stays visible");
assert(protectedPort.rows.find((row) => row.key === "1").locked === true, "missing PoE switch locks the port");
assert(protectedPort.rows.find((row) => row.key === "1").lockedByMissing === true, "lock reason is the missing switch");
assert(protectedPort.rows.find((row) => row.key === "3").locked === false, "other ports stay unlocked");
hass.states["switch." + GPS + "_1_poe"] = sensor("on");
assert(!JSON.stringify(gps).includes("6.0.250513"), "firmware is not shown");
assert(!JSON.stringify(gps).includes("Firmware"), "firmware name is not shown");

const gs = api.buildModel({ model: "gs108", prefix: GS }, hass);
const gsColor = (key) => gs.leds.find((led) => led.key === key).color;
assert(gsColor("pwr") === "lightgreen", "GS108 PWR green");
assert(gsColor("1") === "lightgreen" && gsColor("2") === "lightgreen" && gsColor("6") === "lightgreen", "GS108 gigabit green");
assert(gsColor("3") === "orange" && gsColor("5") === "orange" && gsColor("8") === "orange", "GS108 100M/10M orange");
assert(gsColor("4") === "grey" && gsColor("7") === "grey", "GS108 down ports grey");
assert(gs.summary.active === "6 / 8", "GS108 active 6/8");
assert(gs.summary.poe === "", "GS108 has no PoE total");
assert(gs.summary.voltage === "", "GS108 has no voltage");
assert(gs.summary.rx === "37.00", "GS108 RX sum");
assert(gs.summary.tx === "7.50", "GS108 TX sum");

const labeled = api.buildModel(
  { model: "gps204", prefix: GPS, port_labels: { "1": "Camera", uplink: "Router" } },
  hass
);
assert(labeled.rows.find((row) => row.key === "1").name === "Camera", "port label");
assert(labeled.rows.find((row) => row.key === "uplink").name === "Router", "uplink label");

const czech = api.buildModel({ model: "gps204", prefix: GPS, language: "cs" }, hass);
assert(czech.strings.active === "Aktivní porty", "Czech active label");
assert(czech.strings.poeTotal === "PoE celkem", "Czech PoE label");
assert(czech.rows.find((row) => row.key === "2").speed.includes("Odpojeno"), "Czech disconnected");
assert(czech.watts.find((watt) => watt.key === "2").text === "PoE vypnuto", "Czech PoE off");

const Card = registry.get("steamemo-switch-card");
const layout = Object.create(Card.prototype);
layout._config = { model: "gps204", prefix: "x", show_table: true };
const grid = layout.getGridOptions();
assert(grid.columns === 12 && grid.min_columns === 6 && grid.rows === "auto", "sections grid uses auto rows");
assert(layout.getCardSize() === 7, "gps204 card size");
layout._config.model = "gs108";
assert(layout.getCardSize() === 8, "gs108 card size");
layout._config.show_table = false;
assert(layout.getCardSize() === 4, "card size without the port table");

const Editor = registry.get("steamemo-switch-card-editor");
const editor = Object.create(Editor.prototype);
const fields = {
  model: { value: "gps204" },
  prefix: { value: "gps204v3xxxxxxxxxxxx" },
  title: { value: "" },
  language: { value: "auto" },
  show_table: { checked: true },
  enable_controls: { checked: true },
  confirm_actions: { checked: true },
};
const portInputs = [];
const lockInputs = [];
editor.shadowRoot = {
  getElementById: (id) => fields[id],
  querySelectorAll: (selector) => {
    if (selector === "[data-port]") return portInputs;
    if (selector === "[data-lock]") return lockInputs;
    return [];
  },
};
const frozen = Object.freeze({
  type: "custom:steamemo-switch-card",
  model: "gps204",
  prefix: "gps204v3xxxxxxxxxxxx",
  title: "Hallway",
  language: "cs",
  show_table: false,
  enable_controls: false,
  confirm_actions: false,
  locked_ports: ["1"],
  port_labels: { "1": "Camera" },
  grid_options: Object.freeze({ rows: "auto", columns: 12 }),
  visibility: Object.freeze([{ condition: "user" }]),
});
editor._config = frozen;
let emitted = null;
editor.dispatchEvent = (event) => {
  emitted = event.detail.config;
  return true;
};
editor._emit();
assert(emitted && emitted.type === "custom:steamemo-switch-card", "editor emit keeps card type");
assert(emitted.grid_options && emitted.grid_options.rows === "auto", "editor emit keeps grid_options");
assert(emitted.visibility && emitted.visibility[0].condition === "user", "editor emit keeps visibility");
assert(!("title" in emitted), "editor emit deletes title when cleared");
assert(!("language" in emitted), "editor emit deletes language when automatic");
assert(!("show_table" in emitted), "editor emit deletes show_table when default");
assert(!("enable_controls" in emitted), "editor emit deletes enable_controls when default");
assert(!("confirm_actions" in emitted), "editor emit deletes confirm_actions when default");
assert(!("locked_ports" in emitted), "editor emit deletes locked_ports when none are locked");
assert(!("port_labels" in emitted), "editor emit deletes port_labels when empty");
assert(frozen.title === "Hallway" && frozen.show_table === false, "editor emit does not mutate a frozen config");
assert(emitted !== frozen, "editor emit returns a new config object");

if (failed) {
  console.error(failed + " failed");
  process.exit(1);
}
console.log("all logic tests passed");
