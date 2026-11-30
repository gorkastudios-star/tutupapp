# Sonidos de batería

Golpes sueltos de **Virtuosity Drums**, de Versilian Studios y Karoryfer Samples, con licencia **CC0 1.0** (dominio público: se pueden usar, cambiar y vender sin pedir permiso ni citar).
Origen: https://github.com/sfzinstruments/virtuosity_drums (carpeta `Samples/mid`).

Recortados, pasados a mono, normalizados y comprimidos a MP3 para la app:

| Archivo | Original |
|---|---|
| bombo.mp3 | mid_kick_snon_vl3_rr1.flac |
| caja.mp3 | mid_snare_center_vl19.flac |
| aro.mp3 | mid_snare_rimshot_vl8.flac |
| charles.mp3 | mid_hh_closed_vl3_rr1.flac |
| charles-abierto.mp3 | mid_hh_open_vl2_rr1.flac |
| tom.mp3 | mid_htom_center_vl12.flac |
| goliat.mp3 | mid_ltom_center_vl12.flac |
| crash.mp3 | mid_crash_crash_vl3_rr1.flac |
| ride.mp3 | mid_ride_ride_vl2_rr1.flac |

# Bajo y guitarra de la banda

Notas sueltas con licencia **CC0 1.0** de Karoryfer Samples:
- `bajo-<nota MIDI>.mp3`: **Growlybass** (Squier Jazz Bass), https://github.com/sfzinstruments/karoryfer.growlybass (carpeta `sustain`, `*_f_rr1.wav`).
- `gtr-<nota MIDI>.mp3`: **Black And Green Guitars** (la negra, sonido «twang»), https://github.com/sfzinstruments/karoryfer.black-and-green-guitars (`Samples/black/ord/twang_*_f_rr1.wav`).

Ojo: en esas librerías el número de octava va uno por encima del estándar (su `e2` es el Mi grave del bajo, MIDI 28).
Recortadas (1,8 s el bajo y 2,4 s la guitarra, con fundido), normalizadas a −1 dB y pasadas a MP3 mono de 96 kbps.
Una grabación cada 3 semitonos; las notas de en medio se afinan en la app.

## Voces (sonidos/voz)
Frases de la escena del local y del menú, generadas en Google AI Studio (Gemini TTS) con la cuenta de Tutupa:
narrador Neno, Ane Zali, Iker Zeno, Leire Laomedeia. Nombre: `<quién>-<huella del texto>.mp3` (la huella la calcula `js/views/cine-voz.js`);
si se cambia una frase hay que volver a grabarla o suena con bips. Se generan por tandas separadas por `<long pause>` y se cortan con el script `partir.py` (en el historial de la sesión).
