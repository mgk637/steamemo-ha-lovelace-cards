/**
 * Steamemo Switch Card
 * https://github.com/mgk637/steamemo-ha-lovelace-cards
 *
 * Lovelace card for Steamemo GPS204 and GS108 switches exposed by the
 * sscpoe integration. No build step is required to use the file in dist/.
 * Edit this file, then run: python3 tools/build.py
 */
(function () {
  "use strict";

  const VERSION = "1.0.0";

  const STRINGS = {
    en: {
      active: "Active ports",
      poeTotal: "Total PoE",
      voltage: "Voltage",
      rx: "↓ RX",
      tx: "↑ TX",
      disconnected: "Disconnected",
      unavailable: "Unavailable",
      unknown: "Unknown",
      off: "off",
      port: "Port",
      uplink: "Uplink (LAN1)",
      sfp: "SFP (LAN2)",
      pwr: "PWR",
      vlan: "VLAN",
      legendGig: "1.0G",
      legendFast: "100M / 10M",
      legendOff: "Disconnected",
      mbit: "Mbit/s",
      example:
        "Example only — no sscpoe entities were found for this prefix. Choose your switch in the card options.",
      linksDisabled:
        "Port LEDs stay grey until you enable the sscpoe link, RX and TX sensors for this switch.",
      model: "Model",
      switch: "Switch",
      prefix: "Entity prefix",
      prefixHelp: "The lowercase middle of sensor.PREFIX_lan1_link.",
      title: "Title (optional)",
      language: "Language",
      auto: "Automatic",
      showTable: "Show the port table",
      portNames: "Port names (optional)",
      noSwitch: "No sscpoe switch found yet. Type the prefix below.",
      noSwitchOption: "Type the prefix below",
      found: "Found in Home Assistant",
      modelGps: "GPS204 — 4 PoE + uplink + SFP",
      modelGs: "GS108 — 8-port Gigabit",
    },
    cs: {
      active: "Aktivní porty",
      poeTotal: "PoE celkem",
      voltage: "Napětí",
      rx: "↓ RX",
      tx: "↑ TX",
      disconnected: "Odpojeno",
      unavailable: "Nedostupné",
      unknown: "Neznámé",
      off: "vyp.",
      port: "Port",
      uplink: "Uplink (LAN1)",
      sfp: "SFP (LAN2)",
      pwr: "PWR",
      vlan: "VLAN",
      legendGig: "1.0G",
      legendFast: "100M / 10M",
      legendOff: "Odpojeno",
      mbit: "Mbit/s",
      example:
        "Jen ukázka — pro tento prefix nejsou entity sscpoe. Vyberte přepínač v nastavení karty.",
      linksDisabled:
        "LED portů zůstanou šedé, dokud u tohoto přepínače v sscpoe nezapnete senzory link, RX a TX.",
      model: "Model",
      switch: "Přepínač",
      prefix: "Prefix entit",
      prefixHelp: "Prostřední část z sensor.PREFIX_lan1_link, malými písmeny.",
      title: "Název (volitelné)",
      language: "Jazyk",
      auto: "Automaticky",
      showTable: "Zobrazit tabulku portů",
      portNames: "Názvy portů (volitelné)",
      noSwitch: "Zatím nebyl nalezen žádný přepínač sscpoe. Napište prefix níže.",
      noSwitchOption: "Napište prefix níže",
      found: "Nalezeno v Home Assistant",
      modelGps: "GPS204 — 4 PoE + uplink + SFP",
      modelGs: "GS108 — 8portový Gigabit",
    },
  };

  const MODELS = {
    gps204: {
      image: "gps204",
      alt: "Steamemo GPS204",
      ledSize: "2.1%",
      wattTop: "61%",
      total: 6,
      poe: true,
      voltage: true,
      leds: [
        { key: "sfp", kind: "link", left: "18.20%", top: "23.50%" },
        { key: "vlan", kind: "static", color: "grey", left: "25.00%", top: "22.95%" },
        { key: "pwr", kind: "pwr", left: "29.10%", top: "22.95%" },
        { key: "uplink", kind: "link", left: "40.20%", top: "23.36%" },
        { key: "1", kind: "link", watt: true, left: "51.20%", top: "24.59%" },
        { key: "2", kind: "link", watt: true, left: "62.50%", top: "25.00%" },
        { key: "3", kind: "link", watt: true, left: "73.90%", top: "25.00%" },
        { key: "4", kind: "link", watt: true, left: "85.50%", top: "25.00%" },
      ],
      rows: ["sfp", "uplink", "1", "2", "3", "4"],
    },
    gs108: {
      image: "gs108",
      alt: "Steamemo GS108",
      ledSize: "1.5%",
      total: 8,
      poe: false,
      voltage: false,
      leds: [
        { key: "pwr", kind: "pwr", left: "11.11%", top: "48.60%" },
        { key: "1", kind: "link", left: "14.29%", top: "48.67%" },
        { key: "2", kind: "link", left: "21.97%", top: "48.67%" },
        { key: "3", kind: "link", left: "32.71%", top: "48.63%" },
        { key: "4", kind: "link", left: "43.25%", top: "48.48%" },
        { key: "5", kind: "link", left: "53.88%", top: "48.49%" },
        { key: "6", kind: "link", left: "64.29%", top: "48.80%" },
        { key: "7", kind: "link", left: "74.93%", top: "49.00%" },
        { key: "8", kind: "link", left: "85.34%", top: "48.56%" },
      ],
      rows: ["1", "2", "3", "4", "5", "6", "7", "8"],
    },
  };

  function strings(lang) {
    return STRINGS[lang] || STRINGS.en;
  }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function isMissing(state) {
    if (state == null) return true;
    const text = String(state).trim().toLowerCase();
    return !text || text === "unavailable" || text === "unknown" || text === "none";
  }

  function parseNum(state) {
    if (isMissing(state)) return 0;
    const n = Number(String(state).trim().replace(",", "."));
    return Number.isFinite(n) ? n : 0;
  }

  function fixed(n, digits) {
    const p = 10 ** digits;
    return (Math.round((n + Number.EPSILON) * p) / p).toFixed(digits);
  }

  // Owner's colours: lightgreen = 1.0G (1000 Mbit), orange = 100M and 10M,
  // grey = disconnected. PWR is always lightgreen and is decided separately.
  function linkColor(state) {
    if (isMissing(state)) return "grey";
    const text = String(state).trim().toLowerCase();
    if (!text || text === "disconnected") return "grey";
    if (text.includes("1.0g") || text.includes("1000") || text === "1g") return "lightgreen";
    if (text.includes("100m") || text.includes("10m")) return "orange";
    return "lightgreen";
  }

  function isUp(state) {
    if (isMissing(state)) return false;
    return String(state).trim().toLowerCase() !== "disconnected";
  }

  function formatLink(state, s) {
    if (state == null || String(state).trim() === "") return s.unavailable;
    const text = String(state).trim();
    const low = text.toLowerCase();
    if (low === "unavailable" || low === "none") return s.unavailable;
    if (low === "unknown") return s.unknown;
    if (low === "disconnected") return s.disconnected;
    return text.replace(/ half duplex/gi, " HD");
  }

  function resolveLang(config, hass) {
    const requested = String((config && config.language) || "auto").toLowerCase();
    if (requested.startsWith("cs")) return "cs";
    if (requested.startsWith("en")) return "en";
    const locale = hass && hass.locale;
    const hassLang =
      (hass && (hass.language || hass.selectedLanguage)) ||
      (locale && locale.language) ||
      "";
    if (String(hassLang).toLowerCase().startsWith("cs")) return "cs";
    return "en";
  }

  function suffixFor(model, key) {
    if (model === "gps204" && key === "sfp") return "lan2";
    if (model === "gps204" && key === "uplink") return "lan1";
    if (model === "gs108") return "lan" + key;
    return String(key);
  }

  function sensorId(prefix, suffix, kind) {
    return "sensor." + prefix + "_" + suffix + "_" + kind;
  }

  function stateOf(states, id) {
    const entity = states && states[id];
    if (!entity || entity.state == null) return undefined;
    return entity.state;
  }

  function defaultName(model, key, s) {
    if (key === "sfp") return s.sfp;
    if (key === "uplink") return s.uplink;
    if (key === "pwr") return s.pwr;
    if (key === "vlan") return s.vlan;
    return s.port + " " + key;
  }

  function portName(config, model, key, s) {
    const labels = (config && config.port_labels) || {};
    const custom = labels[key] != null ? labels[key] : labels[Number(key)];
    if (custom != null && String(custom).trim()) return String(custom).trim();
    return defaultName(model, key, s);
  }

  function normalizeConfig(config) {
    if (!config || typeof config !== "object") {
      throw new Error("Steamemo Switch Card: configuration is missing.");
    }
    const model = String(config.model || "").trim().toLowerCase();
    if (model !== "gps204" && model !== "gs108") {
      throw new Error("Steamemo Switch Card: set model to gps204 or gs108.");
    }
    const prefix = String(config.prefix || "").trim().toLowerCase();
    if (!/^[a-z0-9_-]+$/.test(prefix)) {
      throw new Error(
        "Steamemo Switch Card: set prefix to the lowercase sscpoe serial, for example gps204v3xxxxxxxxxxxx."
      );
    }
    const port_labels = {};
    if (config.port_labels && typeof config.port_labels === "object") {
      Object.keys(config.port_labels).forEach((key) => {
        const text = config.port_labels[key];
        if (text == null) return;
        const trimmed = String(text).trim();
        if (trimmed) port_labels[String(key)] = trimmed;
      });
    }
    const showRaw = config.show_table;
    const show_table = !(
      showRaw === false ||
      showRaw === 0 ||
      showRaw === "0" ||
      String(showRaw).toLowerCase() === "false"
    );
    return {
      model: model,
      prefix: prefix,
      title: config.title ? String(config.title).trim() : "",
      language: config.language ? String(config.language).trim() : "auto",
      show_table: show_table,
      port_labels: port_labels,
    };
  }

  function rowKeys(model) {
    return MODELS[model].rows.slice();
  }

  function readPort(states, model, prefix, key) {
    const suffix = suffixFor(model, key);
    const link = stateOf(states, sensorId(prefix, suffix, "link"));
    const rx = stateOf(states, sensorId(prefix, suffix, "rx"));
    const tx = stateOf(states, sensorId(prefix, suffix, "tx"));
    const numeric = model === "gps204" && /^[0-9]+$/.test(String(key));
    const power = numeric ? stateOf(states, sensorId(prefix, suffix, "power")) : undefined;
    const poe = numeric ? stateOf(states, "switch." + prefix + "_" + suffix + "_poe") : undefined;
    return {
      key: key,
      suffix: suffix,
      link: link,
      rx: rx,
      tx: tx,
      power: power,
      poe: poe,
      linkId: sensorId(prefix, suffix, "link"),
      powerId: numeric ? sensorId(prefix, suffix, "power") : "",
    };
  }

  function hasAnyEntity(states, model, prefix) {
    if (!states) return false;
    const keys = rowKeys(model);
    for (let i = 0; i < keys.length; i++) {
      const port = readPort(states, model, prefix, keys[i]);
      if (port.link !== undefined || port.rx !== undefined || port.tx !== undefined) return true;
      if (port.power !== undefined || port.poe !== undefined) return true;
    }
    if (stateOf(states, "sensor." + prefix + "_voltage") !== undefined) return true;
    return false;
  }

  function hasLinkEntity(states, model, prefix) {
    const keys = rowKeys(model);
    for (let i = 0; i < keys.length; i++) {
      if (readPort(states, model, prefix, keys[i]).link !== undefined) return true;
    }
    return false;
  }

  function sampleStates(model, prefix) {
    const states = {};
    const put = (id, value) => {
      states[id] = { state: String(value), attributes: {} };
    };
    if (model === "gps204") {
      put(sensorId(prefix, "lan2", "link"), "1.0G");
      put(sensorId(prefix, "lan2", "rx"), "80");
      put(sensorId(prefix, "lan2", "tx"), "12");
      put(sensorId(prefix, "lan1", "link"), "1.0G");
      put(sensorId(prefix, "lan1", "rx"), "40");
      put(sensorId(prefix, "lan1", "tx"), "22");
      const ports = [
        ["1", "100M", "2.5", "0.4", "3.2", "on"],
        ["2", "disconnected", "0", "0", "0", "off"],
        ["3", "1.0G", "14", "3", "6.5", "on"],
        ["4", "10M", "0.2", "0.1", "1.4", "on"],
      ];
      ports.forEach((row) => {
        put(sensorId(prefix, row[0], "link"), row[1]);
        put(sensorId(prefix, row[0], "rx"), row[2]);
        put(sensorId(prefix, row[0], "tx"), row[3]);
        put(sensorId(prefix, row[0], "power"), row[4]);
        put("switch." + prefix + "_" + row[0] + "_poe", row[5]);
      });
      put("sensor." + prefix + "_voltage", "52.0");
      put("sensor." + prefix + "_total_power", "1.4");
    } else {
      const ports = [
        ["1", "1.0G", "10", "2"],
        ["2", "1.0G", "8", "1"],
        ["3", "100M", "1.2", "0.3"],
        ["4", "disconnected", "0", "0"],
        ["5", "1.0G", "6", "4"],
        ["6", "100M", "0.5", "0.2"],
        ["7", "disconnected", "0", "0"],
        ["8", "10M", "0.1", "0.1"],
      ];
      ports.forEach((row) => {
        put(sensorId(prefix, "lan" + row[0], "link"), row[1]);
        put(sensorId(prefix, "lan" + row[0], "rx"), row[2]);
        put(sensorId(prefix, "lan" + row[0], "tx"), row[3]);
      });
    }
    return states;
  }

  function powerText(port, s) {
    if (!port.powerId) return "";
    if (isMissing(port.power)) return "—";
    if (String(port.poe).toLowerCase() === "off") return s.off;
    return fixed(parseNum(port.power), 1) + " W";
  }

  function buildModel(config, hass) {
    const cfg = normalizeConfig(config);
    const spec = MODELS[cfg.model];
    const lang = resolveLang(cfg, hass);
    const s = strings(lang);
    const realStates = (hass && hass.states) || {};
    const live = hasAnyEntity(realStates, cfg.model, cfg.prefix);
    const states = live ? realStates : sampleStates(cfg.model, cfg.prefix);
    const ports = {};
    spec.rows.forEach((key) => {
      ports[key] = readPort(states, cfg.model, cfg.prefix, key);
    });

    let rx = 0;
    let tx = 0;
    let active = 0;
    spec.rows.forEach((key) => {
      const port = ports[key];
      rx += parseNum(port.rx);
      tx += parseNum(port.tx);
      if (isUp(port.link)) active += 1;
    });

    let poe = 0;
    if (spec.poe) {
      spec.rows.forEach((key) => {
        const port = ports[key];
        if (!port.powerId) return;
        if (String(port.poe).toLowerCase() === "on") poe += parseNum(port.power);
      });
    }

    let pwr = "grey";
    if (spec.voltage) {
      const voltage = stateOf(states, "sensor." + cfg.prefix + "_voltage");
      pwr = isMissing(voltage) ? "grey" : "lightgreen";
    } else {
      const online = spec.rows.some((key) => !isMissing(ports[key].link));
      pwr = online ? "lightgreen" : "grey";
    }

    const leds = spec.leds.map((led) => {
      let color = "grey";
      let entity = "";
      if (led.kind === "static") color = led.color || "grey";
      else if (led.kind === "pwr") {
        color = pwr;
        entity = spec.voltage ? "sensor." + cfg.prefix + "_voltage" : ports[spec.rows[0]].linkId;
      } else {
        color = linkColor(ports[led.key].link);
        entity = ports[led.key].linkId;
      }
      const name = portName(cfg, cfg.model, led.key, s);
      return {
        key: led.key,
        left: led.left,
        top: led.top,
        color: color,
        entity: entity,
        title: name,
        watt: !!led.watt,
      };
    });

    const watts = spec.leds
      .filter((led) => led.watt)
      .map((led) => {
        return {
          key: led.key,
          left: led.left,
          text: powerText(ports[led.key], s),
          entity: ports[led.key].powerId,
        };
      });

    const rows = spec.rows.map((key) => {
      const port = ports[key];
      const name = portName(cfg, cfg.model, key, s);
      const speed = formatLink(port.link, s);
      const extra = port.powerId ? " · " + powerText(port, s) : "";
      return {
        key: key,
        name: name,
        speed: speed + extra,
        rate: "↓ " + fixed(parseNum(port.rx), 2) + " ↑ " + fixed(parseNum(port.tx), 2),
        color: linkColor(port.link),
        entity: port.linkId,
      };
    });

    const voltageState = spec.voltage ? stateOf(states, "sensor." + cfg.prefix + "_voltage") : undefined;
    let voltage = "";
    if (spec.voltage) {
      voltage = isMissing(voltageState) ? "—" : String(voltageState).trim().replace(/\s*v$/i, "");
    }

    let banner = "";
    if (!live) banner = s.example;
    else if (!hasLinkEntity(realStates, cfg.model, cfg.prefix)) banner = s.linksDisabled;

    return {
      model: cfg.model,
      prefix: cfg.prefix,
      title: cfg.title,
      lang: lang,
      banner: banner,
      showTable: cfg.show_table,
      image: IMAGES[spec.image],
      alt: spec.alt,
      ledSize: spec.ledSize,
      wattTop: spec.wattTop || "",
      strings: s,
      leds: leds,
      watts: watts,
      rows: rows,
      summary: {
        active: active + " / " + spec.total,
        poe: spec.poe ? fixed(poe, 1) : "",
        voltage: voltage,
        rx: fixed(rx, 2),
        tx: fixed(tx, 2),
        mbit: s.mbit,
      },
    };
  }

  function relevantIds(model, prefix) {
    const ids = [];
    MODELS[model].rows.forEach((key) => {
      const suffix = suffixFor(model, key);
      ids.push(sensorId(prefix, suffix, "link"));
      ids.push(sensorId(prefix, suffix, "rx"));
      ids.push(sensorId(prefix, suffix, "tx"));
      if (model === "gps204" && /^[0-9]+$/.test(String(key))) {
        ids.push(sensorId(prefix, suffix, "power"));
        ids.push("switch." + prefix + "_" + suffix + "_poe");
      }
    });
    if (model === "gps204") ids.push("sensor." + prefix + "_voltage");
    return ids;
  }

  function detectSwitches(states) {
    if (!states) return [];
    const map = new Map();
    const touch = (prefix) => {
      if (!map.has(prefix)) {
        map.set(prefix, { prefix: prefix, lans: new Set(), ports: new Set(), poe: new Set() });
      }
      return map.get(prefix);
    };
    Object.keys(states).forEach((id) => {
      let match;
      if ((match = id.match(/^sensor\.(.+)_lan(\d+)_link$/))) {
        touch(match[1]).lans.add(Number(match[2]));
      } else if ((match = id.match(/^sensor\.(.+)_(\d+)_link$/))) {
        touch(match[1]).ports.add(Number(match[2]));
      } else if ((match = id.match(/^switch\.(.+)_(\d+)_poe$/))) {
        touch(match[1]).poe.add(Number(match[2]));
      } else if ((match = id.match(/^sensor\.(.+)_(\d+)_power$/))) {
        touch(match[1]).ports.add(Number(match[2]));
      } else if ((match = id.match(/^sensor\.(.+)_voltage$/))) {
        touch(match[1]).voltage = true;
      }
    });

    const found = [];
    map.forEach((info) => {
      if (!info.prefix || info.prefix.length < 3) return;
      const name = info.prefix.toLowerCase();
      let model = "";
      if (name.includes("gps204")) model = "gps204";
      else if (name.includes("gs108")) model = "gs108";
      else if (info.poe.size && (info.ports.size || info.lans.size)) model = "gps204";
      else if ((info.ports.size && info.lans.size) || (info.voltage && info.poe.size)) model = "gps204";
      else if (info.lans.size >= 8 && !info.poe.size && !info.ports.size) model = "gs108";
      if (!model) return;
      found.push({
        prefix: info.prefix,
        model: model,
        name: deviceName(states, info.prefix),
      });
    });
    found.sort((a, b) => a.name.localeCompare(b.name) || a.prefix.localeCompare(b.prefix));
    return found;
  }

  function deviceName(states, prefix) {
    const ids = [
      "sensor." + prefix + "_voltage",
      "sensor." + prefix + "_lan1_link",
      "sensor." + prefix + "_1_link",
      "switch." + prefix + "_1_poe",
    ];
    for (let i = 0; i < ids.length; i++) {
      const entity = states[ids[i]];
      const raw = entity && entity.attributes && entity.attributes.friendly_name;
      if (!raw) continue;
      let name = String(raw).trim();
      name = name.replace(/\s+(voltage|link|power|rx|tx|poe|extend)$/i, "").trim();
      name = name.replace(/\s+lan\s*\d+$/i, "").trim();
      name = name.replace(/\s+port\s+\d+$/i, "").trim();
      if (name && !/^lan\s*\d+$/i.test(name) && !/^port\s*\d+$/i.test(name)) return name;
    }
    return prefix;
  }

  const CARD_CSS = `
    :host { display: block; }
    ha-card {
      display: block;
      background: var(--ha-card-background, var(--card-background-color, #fff));
      color: var(--primary-text-color, inherit);
      border-radius: var(--ha-card-border-radius, 12px);
      box-shadow: var(--ha-card-box-shadow, none);
      border: 1px solid var(--ha-card-border-color, transparent);
      padding: 12px;
      overflow: hidden;
      container-type: inline-size;
    }
    .title {
      margin: 0 0 8px;
      font-size: 15px;
      font-weight: 600;
      line-height: 1.3;
    }
    .banner {
      margin: 0 0 8px;
      padding: 7px 9px;
      border-radius: 8px;
      background: color-mix(in srgb, var(--warning-color, #ff9800) 20%, transparent);
      font-size: 12px;
      line-height: 1.35;
    }
    .panel {
      position: relative;
      width: 100%;
      line-height: 0;
      border-radius: 8px;
      overflow: hidden;
      background: #111;
      container-type: inline-size;
    }
    .panel img { width: 100%; height: auto; display: block; }
    .led {
      position: absolute;
      width: var(--led-size);
      min-width: 6px;
      min-height: 6px;
      aspect-ratio: 1;
      border-radius: 50%;
      transform: translate(-50%, -50%);
      border: 1px solid rgba(0, 0, 0, 0.75);
      box-sizing: border-box;
    }
    .led[data-color="orange"] { box-shadow: 0 0 4px rgba(0,0,0,.65), 0 0 6px orange; }
    .led[data-color="lightgreen"] { box-shadow: 0 0 4px rgba(0,0,0,.65), 0 0 6px lightgreen; }
    .led[data-color="grey"] { box-shadow: 0 0 3px rgba(0,0,0,.55); }
    .led[data-entity] { cursor: pointer; }
    .watt {
      position: absolute;
      top: var(--watt-top, 61%);
      transform: translate(-50%, -50%);
      font-size: clamp(8px, 2.5cqw, 11px);
      font-weight: 650;
      line-height: 1;
      color: #fff;
      text-shadow: 0 1px 2px #000, 0 0 2px #000;
      white-space: nowrap;
      cursor: pointer;
    }
    .summary {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
      margin-top: 12px;
    }
    .stat {
      min-width: 0;
      min-height: 62px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 3px;
      padding: 9px 12px 10px;
      border-radius: 12px;
      box-sizing: border-box;
      background: color-mix(in srgb, var(--primary-text-color, #000) 7%, transparent);
      border: 1px solid color-mix(in srgb, var(--primary-text-color, #000) 12%, transparent);
    }
    .stat-label {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: flex-start;
      gap: 2px 6px;
      font-size: 11px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--secondary-text-color, #727272);
    }
    .stat-unit {
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.01em;
      opacity: 0.8;
      white-space: nowrap;
    }
    .stat-value {
      font-size: 16px;
      font-weight: 700;
      line-height: 1.15;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.02em;
      white-space: nowrap;
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 4px;
      margin-top: 8px;
    }
    button.row {
      display: flex;
      align-items: center;
      gap: 6px;
      width: 100%;
      min-height: 30px;
      margin: 0;
      padding: 4px 8px;
      border-radius: 6px;
      border: 1px solid transparent;
      background: color-mix(in srgb, var(--primary-text-color, #000) 6%, transparent);
      color: inherit;
      font: inherit;
      font-size: 12.5px;
      text-align: left;
      cursor: pointer;
      box-sizing: border-box;
    }
    button.row:hover { filter: brightness(1.08); }
    button.row:focus-visible {
      outline: 2px solid var(--primary-color, #03a9f4);
      outline-offset: 1px;
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex: 0 0 auto;
      border: 1px solid rgba(0, 0, 0, 0.35);
    }
    .name {
      font-weight: 650;
      flex: 0 0 auto;
      white-space: nowrap;
    }
    .spd {
      opacity: 0.85;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      min-width: 0;
    }
    .tr {
      margin-left: auto;
      font-variant-numeric: tabular-nums;
      opacity: 0.8;
      font-size: 12px;
      white-space: nowrap;
    }
    .legend {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px 14px;
      margin-top: 8px;
      font-size: 11px;
      color: var(--secondary-text-color, inherit);
    }
    .legend span { display: inline-flex; align-items: center; gap: 5px; }
    .legend i {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      border: 1px solid rgba(0, 0, 0, 0.35);
    }
    @container (min-width: 760px) {
      .grid { grid-template-columns: 1fr 1fr; gap: 4px 10px; }
    }
    @container (max-width: 420px) {
      .stat { padding: 8px 10px; min-height: 58px; }
      .stat-value { font-size: 15px; }
    }
    @container (max-width: 280px) {
      .summary { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
  `;

  function statTile(field, label, value, unit) {
    const unitHtml = unit ? `<span class="stat-unit">${esc(unit)}</span>` : "";
    return `<div class="stat" data-field="${field}"><span class="stat-label">${esc(label)}${unitHtml}</span><span class="stat-value">${esc(value)}</span></div>`;
  }

  function renderCard(view) {
    const s = view.strings;
    const title = view.title ? `<div class="title">${esc(view.title)}</div>` : "";
    const banner = view.banner ? `<div class="banner" role="status">${esc(view.banner)}</div>` : "";
    const leds = view.leds
      .map((led) => {
        const entity = led.entity ? ` data-entity="${esc(led.entity)}"` : "";
        return `<span class="led" data-key="${esc(led.key)}" data-color="${esc(led.color)}" title="${esc(led.title)}" style="left:${led.left};top:${led.top};background:${led.color};color:${led.color}"${entity}></span>`;
      })
      .join("");
    const watts = view.watts
      .map((watt) => {
        return `<span class="watt" data-watt="${esc(watt.key)}" data-entity="${esc(watt.entity)}" style="left:${watt.left}">${esc(watt.text)}</span>`;
      })
      .join("");
    const poe = view.summary.poe ? statTile("poe", s.poeTotal, view.summary.poe, "W") : "";
    const voltage = view.summary.voltage
      ? statTile("voltage", s.voltage, view.summary.voltage, view.summary.voltage === "—" ? "" : "V")
      : "";
    const rows = view.showTable
      ? `<div class="grid">${view.rows
          .map((row) => {
            return `<button class="row" type="button" data-port="${esc(row.key)}" data-entity="${esc(row.entity)}" title="${esc(row.name)}"><span class="dot" data-color="${esc(row.color)}" style="background:${row.color}"></span><span class="name">${esc(row.name)}</span><span class="spd">${esc(row.speed)}</span><span class="tr">${esc(row.rate)}</span></button>`;
          })
          .join("")}</div>`
      : "";
    return `
      ${title}
      ${banner}
      <div class="panel" style="--led-size:${view.ledSize};--watt-top:${view.wattTop}">
        <img src="${view.image}" alt="${esc(view.alt)}" draggable="false" width="${view.model === "gps204" ? 500 : 800}" height="${view.model === "gps204" ? 122 : 237}">
        ${leds}
        ${watts}
      </div>
      <div class="summary">
        ${statTile("active", s.active, view.summary.active, "")}
        ${poe}
        ${voltage}
        ${statTile("rx", s.rx, view.summary.rx, s.mbit)}
        ${statTile("tx", s.tx, view.summary.tx, s.mbit)}
      </div>
      ${rows}
      <div class="legend">
        <span><i style="background:lightgreen"></i>${esc(s.legendGig)}</span>
        <span><i style="background:orange"></i>${esc(s.legendFast)}</span>
        <span><i style="background:lightgreen"></i>${esc(s.pwr)}</span>
        <span><i style="background:grey"></i>${esc(s.legendOff)}</span>
      </div>
    `;
  }

  class SteamemoSwitchCard extends HTMLElement {
    static getConfigElement() {
      return document.createElement("steamemo-switch-card-editor");
    }

    static getStubConfig(hass) {
      const found = detectSwitches(hass && hass.states);
      const preferred = found.find((item) => item.model === "gps204") || found[0];
      if (preferred) {
        return { model: preferred.model, prefix: preferred.prefix };
      }
      return { model: "gps204", prefix: "gps204v3xxxxxxxxxxxx" };
    }

    setConfig(config) {
      this._config = normalizeConfig(config);
      this._render();
    }

    set hass(hass) {
      this._hass = hass;
      this._render();
    }

    getCardSize() {
      if (!this._config) return 4;
      return this._config.show_table ? (this._config.model === "gs108" ? 7 : 6) : 3;
    }

    getGridOptions() {
      const table = !this._config || this._config.show_table;
      return {
        columns: 12,
        min_columns: 6,
        rows: table ? 6 : 3,
      };
    }

    connectedCallback() {
      this._render();
    }

    _signature() {
      if (!this._config || !this._hass) return "";
      const lang = resolveLang(this._config, this._hass);
      const ids = relevantIds(this._config.model, this._config.prefix);
      const states = ids
        .map((id) => {
          const entity = this._hass.states && this._hass.states[id];
          return id + "=" + (entity ? entity.state : "");
        })
        .join("|");
      return lang + "|" + JSON.stringify(this._config) + "|" + states;
    }

    _render() {
      if (!this._config || !this.isConnected) return;
      const signature = this._signature();
      if (signature && signature === this._signatureValue && this.shadowRoot) return;
      this._signatureValue = signature;
      if (!this.shadowRoot) {
        this.attachShadow({ mode: "open" });
        this.shadowRoot.innerHTML = `<style>${CARD_CSS}</style><div id="root"></div>`;
        this.shadowRoot.getElementById("root").addEventListener("click", (event) => {
          const target = event.target && event.target.closest("[data-entity]");
          if (!target || !this._hass || !this._hass.states) return;
          const entityId = target.getAttribute("data-entity");
          if (!entityId || !this._hass.states[entityId]) return;
          event.preventDefault();
          this.dispatchEvent(
            new CustomEvent("hass-more-info", {
              bubbles: true,
              composed: true,
              detail: { entityId: entityId },
            })
          );
        });
      }
      try {
        const view = buildModel(this._config, this._hass);
        this.shadowRoot.getElementById("root").innerHTML = `<ha-card>${renderCard(view)}</ha-card>`;
      } catch (error) {
        const message = error && error.message ? error.message : String(error);
        this.shadowRoot.getElementById("root").innerHTML =
          `<ha-card><div class="banner">${esc(message)}</div></ha-card>`;
      }
    }
  }

  const EDITOR_CSS = `
    :host { display: block; }
    .editor { display: flex; flex-direction: column; gap: 4px; }
    label.field, .ports-title {
      display: block;
      margin: 10px 0 4px;
      font-size: 12px;
      font-weight: 600;
      color: var(--secondary-text-color, inherit);
    }
    label.field:first-child { margin-top: 0; }
    input[type="text"], select {
      width: 100%;
      box-sizing: border-box;
      min-height: 40px;
      margin: 0;
      padding: 8px 10px;
      border-radius: 8px;
      border: 1px solid var(--divider-color, rgba(127,127,127,.45));
      background: var(--input-fill-color, var(--card-background-color, transparent));
      color: var(--primary-text-color, inherit);
      font: inherit;
      font-size: 14px;
    }
    input:focus, select:focus {
      outline: 2px solid var(--primary-color, #03a9f4);
      outline-offset: 1px;
    }
    .hint { margin: 4px 0 0; font-size: 12px; opacity: 0.75; line-height: 1.35; }
    label.check {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 12px;
      font-size: 14px;
    }
    label.check input { width: 18px; height: 18px; }
    #ports {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px 12px;
    }
    #ports label { font-size: 12px; font-weight: 600; color: var(--secondary-text-color, inherit); }
    #ports .port { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
    @container (max-width: 420px) {
      #ports { grid-template-columns: 1fr; }
    }
  `;

  class SteamemoSwitchCardEditor extends HTMLElement {
    setConfig(config) {
      this._config = config && typeof config === "object" ? Object.assign({}, config) : {};
      if (!this._config.model) this._config.model = "gps204";
      this._ensure();
      this._sync();
    }

    set hass(hass) {
      this._hass = hass;
      this._switches = detectSwitches(hass && hass.states);
      this._ensure();
      this._sync();
    }

    _ensure() {
      if (this._ready) return;
      this.attachShadow({ mode: "open" });
      this.shadowRoot.innerHTML = `<style>${EDITOR_CSS}</style><div class="editor" id="form"></div>`;
      this.shadowRoot.addEventListener("change", (event) => this._onChange(event));
      this.shadowRoot.addEventListener("input", (event) => this._onInput(event));
      this._ready = true;
    }

    _uiLang() {
      return resolveLang(
        { language: (this._config && this._config.language) || "auto" },
        this._hass
      );
    }

    _structureKey() {
      const model = (this._config && this._config.model) || "gps204";
      const switches = (this._switches || []).map((item) => item.model + ":" + item.prefix).join(",");
      return this._uiLang() + "|" + model + "|" + switches;
    }

    _sync() {
      if (!this._ready || !this._config) return;
      const key = this._structureKey();
      if (key !== this._key) {
        this._key = key;
        this._build();
      }
      this._fill();
    }

    _build() {
      const s = strings(this._uiLang());
      const model = this._config.model === "gs108" ? "gs108" : "gps204";
      const spec = MODELS[model];
      const ports = spec.rows
        .map((key) => {
          const name = defaultName(model, key, s);
          return `<div class="port"><label for="port-${esc(key)}">${esc(name)}</label><input id="port-${esc(key)}" data-port="${esc(key)}" type="text" placeholder="${esc(name)}"></div>`;
        })
        .join("");
      this.shadowRoot.getElementById("form").innerHTML = `
        <label class="field" for="model">${esc(s.model)}</label>
        <select id="model">
          <option value="gps204">${esc(s.modelGps)}</option>
          <option value="gs108">${esc(s.modelGs)}</option>
        </select>
        <label class="field" for="switch">${esc(s.switch)}</label>
        <select id="switch"></select>
        <p class="hint" id="switch-hint"></p>
        <label class="field" for="prefix">${esc(s.prefix)}</label>
        <input id="prefix" type="text" spellcheck="false" autocapitalize="off" autocomplete="off">
        <p class="hint">${esc(s.prefixHelp)}</p>
        <label class="field" for="title">${esc(s.title)}</label>
        <input id="title" type="text">
        <label class="field" for="language">${esc(s.language)}</label>
        <select id="language">
          <option value="auto">${esc(s.auto)}</option>
          <option value="en">English</option>
          <option value="cs">Čeština</option>
        </select>
        <label class="check"><input id="show_table" type="checkbox"> ${esc(s.showTable)}</label>
        <div class="ports-title">${esc(s.portNames)}</div>
        <div id="ports">${ports}</div>
      `;
    }

    _fill() {
      const root = this.shadowRoot;
      const active = root.activeElement;
      const model = this._config.model === "gs108" ? "gs108" : "gps204";
      const modelEl = root.getElementById("model");
      if (modelEl && active !== modelEl) modelEl.value = model;
      this._fillSwitches();
      const prefix = this._config.prefix ? String(this._config.prefix) : "";
      const prefixEl = root.getElementById("prefix");
      if (prefixEl && active !== prefixEl && prefixEl.value !== prefix) prefixEl.value = prefix;
      const switchEl = root.getElementById("switch");
      if (switchEl && active !== switchEl) {
        const has = Array.from(switchEl.options).some((option) => option.value === prefix);
        if (has) switchEl.value = prefix;
      }
      const title = this._config.title ? String(this._config.title) : "";
      const titleEl = root.getElementById("title");
      if (titleEl && active !== titleEl && titleEl.value !== title) titleEl.value = title;
      const language = this._config.language ? String(this._config.language) : "auto";
      const langEl = root.getElementById("language");
      if (langEl && active !== langEl) {
        langEl.value = language === "en" || language === "cs" || language === "auto" ? language : "auto";
      }
      const tableEl = root.getElementById("show_table");
      if (tableEl && active !== tableEl) tableEl.checked = this._config.show_table !== false;
      const labels = this._config.port_labels || {};
      root.querySelectorAll("[data-port]").forEach((input) => {
        if (input === active) return;
        const value = labels[input.dataset.port] || "";
        if (input.value !== value) input.value = value;
      });
    }

    _fillSwitches() {
      const root = this.shadowRoot;
      const select = root.getElementById("switch");
      const hint = root.getElementById("switch-hint");
      if (!select) return;
      const s = strings(this._uiLang());
      const model = (root.getElementById("model") || {}).value || this._config.model || "gps204";
      const switches = (this._switches || []).filter((item) => item.model === model);
      const previous = select.value;
      select.replaceChildren();
      if (!switches.length) {
        const empty = document.createElement("option");
        empty.value = "";
        empty.textContent = s.noSwitchOption;
        select.appendChild(empty);
      }
      switches.forEach((item) => {
        const option = document.createElement("option");
        option.value = item.prefix;
        option.textContent = item.name && item.name !== item.prefix ? item.name + " · " + item.prefix : item.prefix;
        select.appendChild(option);
      });
      const prefix = this._config.prefix ? String(this._config.prefix) : previous;
      if (prefix && !Array.from(select.options).some((option) => option.value === prefix)) {
        const custom = document.createElement("option");
        custom.value = prefix;
        custom.textContent = prefix;
        select.appendChild(custom);
      }
      if (prefix && Array.from(select.options).some((option) => option.value === prefix)) {
        select.value = prefix;
      }
      if (hint) hint.textContent = switches.length ? s.found : s.noSwitch;
    }

    _onChange(event) {
      const target = event.target;
      if (!target) return;
      if (target.id === "model") {
        const model = target.value;
        const switches = (this._switches || []).filter((item) => item.model === model);
        const prefixEl = this.shadowRoot.getElementById("prefix");
        const current = prefixEl.value.trim().toLowerCase();
        const keep = switches.some((item) => item.prefix === current);
        if (!keep && switches[0] && prefixEl) prefixEl.value = switches[0].prefix;
        if (!keep) {
          this.shadowRoot.querySelectorAll("[data-port]").forEach((input) => {
            input.value = "";
          });
        }
      }
      if (target.id === "switch" && target.value) {
        const prefixEl = this.shadowRoot.getElementById("prefix");
        if (prefixEl) prefixEl.value = target.value;
      }
      this._emit();
    }

    _onInput(event) {
      const target = event.target;
      if (!target) return;
      if (target.id === "prefix") {
        const select = this.shadowRoot.getElementById("switch");
        const value = target.value.trim().toLowerCase();
        if (select && Array.from(select.options).some((option) => option.value === value)) {
          select.value = value;
        }
      }
      if (target.id === "prefix" || target.id === "title" || target.dataset.port) this._emit();
    }

    _emit() {
      if (this._emitting) return;
      this._emitting = true;
      try {
        const root = this.shadowRoot;
        const model = root.getElementById("model").value === "gs108" ? "gs108" : "gps204";
        const prefix = root.getElementById("prefix").value.trim().toLowerCase();
        const title = root.getElementById("title").value.trim();
        const language = root.getElementById("language").value || "auto";
        const show_table = root.getElementById("show_table").checked;
        const port_labels = {};
        root.querySelectorAll("[data-port]").forEach((input) => {
          const value = input.value.trim();
          if (value) port_labels[input.dataset.port] = value;
        });
        const config = { model: model, prefix: prefix };
        if (title) config.title = title;
        if (language && language !== "auto") config.language = language;
        if (!show_table) config.show_table = false;
        if (Object.keys(port_labels).length) config.port_labels = port_labels;
        this._config = Object.assign({}, config);
        this.dispatchEvent(
          new CustomEvent("config-changed", {
            detail: { config: config },
            bubbles: true,
            composed: true,
          })
        );
      } finally {
        this._emitting = false;
      }
    }
  }

  const IMAGES = {
    gps204: "data:image/png;base64,__IMG_GPS204__",
    gs108: "data:image/png;base64,__IMG_GS108__",
  };

  if (!customElements.get("steamemo-switch-card-editor")) {
    customElements.define("steamemo-switch-card-editor", SteamemoSwitchCardEditor);
  }
  if (!customElements.get("steamemo-switch-card")) {
    customElements.define("steamemo-switch-card", SteamemoSwitchCard);
  }

  window.customCards = window.customCards || [];
  if (!window.customCards.some((card) => card.type === "steamemo-switch-card")) {
    window.customCards.push({
      type: "steamemo-switch-card",
      name: "Steamemo Switch Card",
      description: "Front panel for a Steamemo GPS204 or GS108 switch",
      preview: true,
      documentationURL: "https://github.com/mgk637/steamemo-ha-lovelace-cards",
    });
  }

  window.SteamemoSwitchCardApi = {
    version: VERSION,
    linkColor: linkColor,
    detectSwitches: detectSwitches,
    buildModel: buildModel,
    resolveLang: resolveLang,
    normalizeConfig: normalizeConfig,
  };

  console.info(
    "%c STEAMEMO-SWITCH-CARD %c v" + VERSION + " ",
    "color:#fff;background:#c45c26;padding:2px 6px;border-radius:4px 0 0 4px;font-weight:700",
    "color:#fff;background:#444;padding:2px 6px;border-radius:0 4px 4px 0"
  );
})();
