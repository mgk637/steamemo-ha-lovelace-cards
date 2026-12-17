# Steamemo HA Lovelace Cards

Visual Home Assistant Lovelace cards for **Steamemo cloud-managed switches**:

- **Steamemo GPS204** – Gigabit PoE switch with an **SFP** port, RJ45 up-link and 4 PoE ports
- **Steamemo GS108** – 8-port Cloud Managed Gigabit Switch

Both cards are built on top of the **sscpoe** integration (which exposes the switch ports as Home Assistant entities) and the [`lovelace-html-card`](https://github.com/PiotrMachowski/lovelace-html-card) custom card. They render the front panel of the switch with live LED indicators and a compact per-port status section below it.

| GPS204 | GS108 |
| --- | --- |
| ![GPS204 preview](images/preview_gps204.png) | ![GS108 preview](images/preview_gs108.png) |

## Features

### GPS204 card (`gps204/card.yaml`)
- Front-panel image with live LEDs for **SFP**, VLAN (static), **PWR**, **UP-LINK (LAN1)** and **PoE ports 1–4**
- Per-port PoE power (W) shown under ports 1–4 (`off` when the port's PoE is switched off)
- Summary bar: number of active links, total PoE power (sum of ports 1–4), supply voltage, total RX/TX rate
- Per-port rows for SFP (LAN2), up-link (LAN1) and ports 1–4 with link speed and live RX/TX rate (Mbit/s)

### GS108 card (`gs108/card.yaml`)
- Front-panel image with live LEDs for **PWR** and **ports 1–8**
- Summary bar: number of active ports, total RX/TX rate
- Per-port rows for ports 1–8 with link speed and live RX/TX rate (Mbit/s)
- LED colour legend

### LED colour legend

| Colour | Meaning |
| --- | --- |
| 🟠 `orange` | Link up at 1.0G (1000M) |
| 🟢 `lightgreen` | Link up at 100M / 10M (PWR LED: switch online) |
| ⚪ `grey` | Disconnected / unavailable |

## Prerequisites

1. **sscpoe** integration installed and configured, so the switch entities exist, e.g.
   `sensor.<prefix>_lan1_link`, `sensor.<prefix>_1_link`, `sensor.<prefix>_1_power`, `switch.<prefix>_1_poe`, …
2. **lovelace-html-card** (PiotrMachowski) installed, e.g. via HACS, and registered as a Lovelace resource.

## Installation

### 1. Copy the images

Copy the switch images into Home Assistant's `www` folder:

```
/config/www/steamemo/steamemo_gps204_4.png
/config/www/steamemo/steamemo_gs108.png
```

They are then served at `/local/steamemo/steamemo_gps204_4.png` and `/local/steamemo/steamemo_gs108.png`.

### 2. Find your entity prefix

Open **Settings → Devices & services → Entities**, filter by your switch and look at an entity id, e.g. `sensor.<prefix>_lan1_link`. The `<prefix>` is the lowercase device id and starts with `gps204` or `gs108`.

### 3. Add the template sensors

The cards use small helper sensors that translate link states into LED colours.

- **YAML:** copy `gps204/template_sensors.yaml` and/or `gs108/template_sensors.yaml` into your `configuration.yaml` (under the existing `template:` key, if you already have one), then reload *Template entities* (or restart Home Assistant).
- **UI helpers:** alternatively create each sensor via **Settings → Devices & services → Helpers → Create helper → Template → Sensor**, using the `name` and `state` template from the YAML files.

In both cases replace:

- `gps204_YOUR_SERIAL` with your GPS204 prefix
- `gs108_YOUR_SERIAL` with your GS108 prefix

> If you attach the helpers to the switch device, Home Assistant may prefix the generated entity ids (e.g. `sensor.<device_name>_poe_power`). The cards expect exactly `sensor.poe_*` / `sensor.gs108_*`, so rename the entity ids if needed.

Created helpers:

| GPS204 | GS108 |
| --- | --- |
| `sensor.poe_power` | `sensor.gs108_power` |
| `sensor.poe_lan_speed` | `sensor.gs108_port1_speed` … `sensor.gs108_port8_speed` |
| `sensor.poe_sfp_speed` | `sensor.gs108_active_ports` |
| `sensor.poe_port1_speed` … `sensor.poe_port4_speed` | `sensor.gs108_total_rx` |
| `sensor.poe_port1_power` … `sensor.poe_port4_power` | `sensor.gs108_total_tx` |
| `sensor.poe_active_ports` | |
| `sensor.poe_total_rx` | |
| `sensor.poe_total_tx` | |
| `sensor.poe_total_power` | |

### 4. Add the cards

Edit your dashboard → **Add card → Manual**, and paste the contents of `gps204/card.yaml` or `gs108/card.yaml`.

Then, inside the pasted card, replace `gps204_YOUR_SERIAL` / `gs108_YOUR_SERIAL` with your own prefix (these appear in the per-port rows that read link speed and RX/TX directly from the sscpoe entities).

## Notes

- On the GPS204V3, sscpoe exposes the **SFP** port as **LAN2**; **LAN1** is the RJ45 up-link.
- The cards are display-only; port controls (PoE on/off, extend mode) are not included.
- The card labels are in Czech (`Aktivní`, `PoE celkem`, `Napětí`, `Odpojeno`); feel free to translate them in the card YAML.

## Credits

- GPS204 card inspired by [samoswall/Steamemo-POE-switch-lovelace-card](https://github.com/samoswall/Steamemo-POE-switch-lovelace-card), whose GPS204 front-panel image (`steamemo_gps204_4.png`) is reused here.
- Rendering relies on [PiotrMachowski/lovelace-html-card](https://github.com/PiotrMachowski/lovelace-html-card).

## License

[MIT](LICENSE)
