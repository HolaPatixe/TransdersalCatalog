# Launcher UI updates

The launcher downloads `launcher-theme.css` from this repository when it starts and stores a local copy for offline use. Change that file and push it to `main` to publish future color, spacing, responsive, card, and account-panel styling without replacing the installer. The launcher refreshes the theme on each start.

The game catalog (`catalogo.json`) remains the source for games, genres, developers, screenshots, and release data. Add a top-level `news` array for studio announcements, or add entries under a game's `updates` array; the launcher builds the home news cards from those records.

`interfaz.json` provides translated labels and copy for the 13 supported languages. Changes to HTML structure, interaction logic, or new launcher features still require a launcher build. The CSS file is applied as text only and cannot execute JavaScript.

Example studio news item:

```json
{
  "title": "Pip & Bite ya está disponible",
  "description": "La versión 1.0 ya se puede descargar.",
  "date": "2026-12-06",
  "type": "Lanzamiento",
  "game_id": "pip-bite-daycare-shift",
  "image": "assets/images/PAndB/PBm4rb.png"
}
```
