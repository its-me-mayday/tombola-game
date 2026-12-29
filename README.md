# Tombola napoletana

Tombola da giocare nel browser contro avversari guidati dal computer, con le novanta figure della smorfia dipinte una per una.

**Gioca:** https://its-me-mayday.github.io/tombola-game/

![Copertina, estrazione e cartellone](docs/screenshot.jpg)

## Come si gioca

- Da 1 a 60 cartelle, oppure il cartellone: chi lo tiene fa il banco e non ha cartelle.
- Premi: ambo, terno, quaterna, cinquina, tombola e, se vuoi, tombolino.
- I numeri si segnano da soli o a mano. A mano, se ti distrai, perdi il premio.
- La partita si salva nel browser e si riprende da dove era rimasta.

## Struttura

| Percorso | Contenuto |
| --- | --- |
| `docs/` | Il gioco, pubblicato con GitHub Pages. Nessuna build. |
| `docs/rules.js` | Regole e cartelle, senza accesso alla pagina |
| `docs/smorfia.js` | Nomi e battute dei 90 numeri |
| `docs/voce/` | Voce del banditore registrata, un file per numero e per premio |
| `tools/art/` | Sorgenti delle illustrazioni (SVG e resa pittorica) |
| `tools/voice/` | Pronuncia napoletana dei 90 nomi (IPA) e script che registra la voce con [Piper](https://github.com/OHF-Voice/piper1-gpl), voce italiana `riccardo` (corpus M-AILABS) |
| `test/` | Test delle regole |

## Sviluppo

```bash
npm start   # http://localhost:8080
npm test
npm run art # rigenera le figure: serve Playwright, più Python con opencv e numpy
```
