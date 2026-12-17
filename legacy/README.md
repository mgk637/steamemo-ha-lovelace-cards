# Older YAML cards

This folder is the previous way to draw the Steamemo switches. It needs the [lovelace-html-card](https://github.com/PiotrMachowski/lovelace-html-card) custom card, template sensors, and a copy of the pictures in Home Assistant.

The supported card is **Steamemo Switch Card** (`custom:steamemo-switch-card`). Install that from HACS instead, unless you already use these YAML files and want to keep them.

## Pictures

Copy the images from the `images/` folder in this repository:

```
/config/www/steamemo/steamemo_gps204_4.png
/config/www/steamemo/steamemo_gs108.png
```

Home Assistant then serves them at `/local/steamemo/steamemo_gps204_4.png` and `/local/steamemo/steamemo_gs108.png`.

## Prefix

In **Settings → Devices & services → Entities**, find an entity such as `sensor.gps204v3xxxxxxxxxxxx_lan1_link`. Replace `gps204_YOUR_SERIAL` or `gs108_YOUR_SERIAL` in the files below with that prefix (lowercase).

## Template sensors

Copy `legacy/gps204/template_sensors.yaml` and/or `legacy/gs108/template_sensors.yaml` into `configuration.yaml` under your existing `template:` key, then reload template entities.

If you create the helpers in the UI and attach them to the switch device, Home Assistant may rename them. The cards expect exactly `sensor.poe_*` and `sensor.gs108_*`, so rename the entity ids if needed.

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

## Cards

Edit the dashboard → **Add card → Manual**, and paste `legacy/gps204/card.yaml` or `legacy/gs108/card.yaml`. Replace the `YOUR_SERIAL` placeholders in the pasted card as well.

## LED colours

| Colour | Meaning |
| --- | --- |
| Green (`lightgreen`) | 1.0G / PWR — 1000 Mbit, and the power LED |
| Orange | 100 Mbit or 10 Mbit |
| Grey | Disconnected |

On the GPS204, SFP is LAN2 and the RJ45 up-link is LAN1. Total PoE is the sum of ports 1–4, and a port that is switched off counts as 0 W.

Labels in these YAML files are in Czech.
