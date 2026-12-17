# Steamemo Switch Card

A Home Assistant dashboard card for **Steamemo** cloud-managed switches. It draws the front of the switch, lights the LEDs from your [sscpoe](https://github.com/slydiman/sscpoe) entities, and shows a short summary plus a port list.

It supports the two models in this repository:

- **GPS204** — 4 PoE ports, RJ45 up-link, and an SFP port
- **GS108** — 8-port Gigabit switch

No template sensors. No extra images to copy. The pictures are inside the card.

| GPS204 | GS108 |
| --- | --- |
| ![GPS204 in the light theme](images/card_gps204_light.png) | ![GS108 in the light theme](images/card_gs108_light.png) |
| ![GPS204 in the dark theme](images/card_gps204_dark.png) | ![GS108 in the dark theme](images/card_gs108_dark.png) |

The same GPS204 card on a phone:

![GPS204 on a narrow screen](images/card_gps204_mobile.png)

Pick the switch from a list. You do not have to type the serial if Home Assistant already has the device:

![Card editor](images/card_editor.png)

## What it shows

- The switch photo, with a live LED on each port
- A row of large stats: active ports, and for the GPS204 also total PoE watts and voltage, plus total download and upload
- A port table with speed and current rate (you can hide it)
- A colour legend on **both** models

### LED colours

| Colour | Meaning |
| --- | --- |
| Green (`1.0G / PWR`) | Link is up at **1.0G** (1000 Mbit). The power LED uses the same green while the switch is online. |
| Orange | Link is up at **100 Mbit** or **10 Mbit** |
| Grey | Disconnected, or the switch is offline |

On the GPS204, the SFP port is **LAN2** and the RJ45 up-link is **LAN1**.

Total PoE is the sum of ports 1–4. A port counts as 0 W while its PoE switch is off. The card does not use the sscpoe “total power” sensor for this.

## Install with HACS

You need [HACS](https://hacs.xyz/) and the **sscpoe** integration, with the switch already added in Home Assistant.

1. Click the button. It opens this repository in HACS for you.

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=mgk637&repository=steamemo-ha-lovelace-cards&category=plugin)

2. Click **Download**.
3. Refresh the Home Assistant page in your browser.

### Add the card

1. Edit the dashboard and choose **Add card**.
2. Search for **Steamemo Switch Card**.
3. Pick the model and the switch. The list is filled from the switches sscpoe has already created.
4. Save.

If the list is empty, the link / RX / TX sensors may still be disabled. In **Settings → Devices & services → sscpoe**, enable the link, RX and TX entities for the switch, then reload the page.

You can also type the prefix yourself. Open any entity for the switch. The id looks like `sensor.gps204v3xxxxxxxxxxxx_lan1_link`. The prefix is the middle part, `gps204v3xxxxxxxxxxxx`, in lowercase. Cloud devices start with `cloud_`.

## Install without HACS

1. Download `steamemo-switch-card.js` from the [latest release](https://github.com/mgk637/steamemo-ha-lovelace-cards/releases/latest).
2. Copy it to `/config/www/steamemo-switch-card.js`.
3. Go to **Settings → Dashboards → Resources → Add resource**.
4. URL: `/local/steamemo-switch-card.js`. Type: **JavaScript module**.
5. Refresh the browser, then add the card as above.

## Options

| Option | Required | Default | What it does |
| --- | --- | --- | --- |
| `model` | yes | | `gps204` or `gs108` |
| `prefix` | yes | | Lowercase sscpoe serial, for example `gps204v3xxxxxxxxxxxx` |
| `title` | no | | Name shown above the switch |
| `port_labels` | no | | Your own port names. GPS204 keys: `sfp`, `uplink`, `1`–`4`. GS108 keys: `1`–`8` |
| `show_table` | no | `true` | Show or hide the port list |
| `language` | no | `auto` | `auto` follows Home Assistant. `en` or `cs` forces English or Czech |
| `enable_controls` | no | `true` | Turn this off to make the card read-only |
| `confirm_actions` | no | `true` | Ask before turning PoE off |
| `locked_ports` | no | | Ports that cannot be turned off from the card, for example `[1]` |

## Turning a port on or off

Tap a port on the picture or in the list.

![Confirm before turning PoE off](images/card_poe_dialog.png)

![A locked port stays powered](images/card_locked_dialog.png)

- On a **GPS204**, ports 1–4 can switch PoE. Turning PoE off asks you first: devices powered from that port will lose power.
- **Extend (250 m)** can be switched where sscpoe provides it: GPS204 ports 1–4, the up-link and the SFP, and every GS108 port.
- The card cannot enable or disable a port’s data link. sscpoe does not expose that.

A port with a small lock cannot be turned off from the card. Two things lock it:

1. You list it under `locked_ports`, for example the port that powers Home Assistant.
2. Its PoE switch entity is disabled or missing in Home Assistant (`switch.<prefix>_1_poe` and so on).

If that switch entity is missing, the card still shows the port’s live wattage and still adds it to **Total PoE**. A port counts as 0 W only when its PoE switch exists and is **off**.

```yaml
type: custom:steamemo-switch-card
model: gps204
prefix: gps204v3xxxxxxxxxxxx
locked_ports:
  - 1
```

### GPS204

```yaml
type: custom:steamemo-switch-card
model: gps204
prefix: gps204v3xxxxxxxxxxxx
title: Hallway switch
port_labels:
  sfp: Fibre
  uplink: Router
  "1": Camera
show_table: true
language: auto
locked_ports:
  - 1
```

The summary is active ports (out of 6), total PoE watts, voltage, and the download / upload total of all 6 ports.

### GS108

```yaml
type: custom:steamemo-switch-card
model: gs108
prefix: gs108v2xxxxxxxxxxxx
title: Office
```

The summary is active ports (out of 8) and the download / upload total of all 8 ports.

## Old YAML cards

The previous version used `html-card` and template sensors. Those files are still in [`legacy/`](legacy/README.md) and still work if you want them. New installs should use this card instead.

## Credits

The GPS204 front picture comes from [samoswall/Steamemo-POE-switch-lovelace-card](https://github.com/samoswall/Steamemo-POE-switch-lovelace-card).

Switch data comes from [slydiman/sscpoe](https://github.com/slydiman/sscpoe).

## License

[MIT](LICENSE)
