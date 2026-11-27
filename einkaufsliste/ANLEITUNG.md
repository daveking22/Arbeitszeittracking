# Einkaufsliste – Einrichtung

Eine gemeinsame Einkaufsliste für zwei iPhones. Was eine Person einträgt, abhakt oder löscht, sieht die andere nach ein bis zwei Sekunden.

Die App ist eine Web-App wie das Stundenkonto: Sie wird über Safari auf den Home-Bildschirm gelegt und startet dann wie eine normale App, auch ohne Netz. Für den Abgleich zwischen den Handys nutzt sie **Firebase** von Google (kostenloser Tarif, kein Zahlungsmittel nötig).

Einmalig einrichten dauert etwa 10 Minuten. Am besten am Computer.

---

## 1. Firebase-Projekt anlegen

1. <https://console.firebase.google.com> öffnen und mit einem Google-Konto anmelden.
2. **Projekt erstellen** (bzw. „Create a project“) → Name z. B. `einkaufsliste` → weiter.
3. **Google Analytics** ausschalten (wird nicht gebraucht) → **Projekt erstellen**.

## 2. Web-App registrieren und Konfiguration kopieren

1. Auf der Projektübersicht das Symbol **`</>`** („Web“) anklicken.
2. Spitzname z. B. `einkauf` eintragen. Den Haken bei *Firebase Hosting* **nicht** setzen. → **App registrieren**.
3. Firebase zeigt jetzt einen Codeblock. Davon nur diesen Teil kopieren:

   ```js
   const firebaseConfig = {
     apiKey: "…",
     authDomain: "…",
     projectId: "…",
     storageBucket: "…",
     messagingSenderId: "…",
     appId: "…"
   };
   ```

4. Diesen Block entweder an Claude schicken (die Werte sind nicht geheim) **oder** selbst eintragen: auf GitHub die Datei `einkaufsliste/config.js` öffnen → Stift-Symbol → den ganzen Inhalt durch den kopierten Block ersetzen → **Commit changes**.

## 3. Datenbank anlegen

1. Links im Menü **Build → Firestore Database** (bzw. „Erstellen → Firestore-Datenbank“) → **Datenbank erstellen**.
2. Edition: **Standard** lassen.
3. Standort: **`europe-west3 (Frankfurt)`** wählen. (Lässt sich später nicht ändern.)
4. **Im Produktionsmodus starten** wählen → **Erstellen**.

## 4. Regeln eintragen

1. In der Firestore-Datenbank den Reiter **Regeln** öffnen.
2. Alles im Editor löschen und den kompletten Inhalt der Datei [`firestore.rules`](firestore.rules) einfügen.
3. **Veröffentlichen**.

Ohne diesen Schritt zeigt die App „Sync-Fehler“ bzw. „Speichern abgelehnt“.

## 5. Online stellen

Die App liegt im Ordner `einkaufsliste/` dieses Repos und wird über GitHub Pages ausgeliefert, genauso wie das Stundenkonto. Sobald die Änderungen im Branch `main` sind, ist sie erreichbar unter:

**<https://daveking22.github.io/Arbeitszeittracking/einkaufsliste/>**

## 6. Auf beide iPhones holen

Auf **jedem** der beiden iPhones:

1. Die Adresse oben in **Safari** öffnen.
2. **Teilen**-Symbol → **Zum Home-Bildschirm** → **Hinzufügen**.
3. Die App **„Einkauf“** vom Home-Bildschirm starten (nicht in Safari weiter benutzen – die Home-Bildschirm-App hat ihren eigenen Speicher).

Dann verbinden:

- **Erstes iPhone:** Namen eintragen, **Neuen Code erzeugen** antippen, **Liste öffnen**. Danach unter ⚙︎ → **Code teilen** den Code per iMessage/WhatsApp an die andere Person schicken.
- **Zweites iPhone:** Namen eintragen, denselben Code eintippen, **Liste öffnen**.

Fertig. Groß-/Kleinschreibung, Leerzeichen und Bindestriche im Code sind egal.

---

## Bedienung

| Was | Wie |
| --- | --- |
| Eintragen | Oben bei „Was fehlt?“ tippen, Eingabetaste. Mengen gleich mit eintippen: `2x Milch`, `500 g Hack`, `Eier 10`. |
| Kategorie | Wird automatisch erkannt (Kühlregal, Haushalt, Drogerie …). Beim Tippen über den Knopf unter dem Feld änderbar – die App merkt sich die Wahl für das nächste Mal. |
| Nachkaufen | Feld antippen: „Häufig gekauft“ zeigt, was ihr sonst oft braucht. Antippen setzt es wieder auf die Liste. |
| Abhaken | Eintrag antippen. Er rutscht nach unten in „Im Wagen“. Nochmal antippen holt ihn zurück. |
| Bearbeiten / Löschen | `…` rechts am Eintrag: Name, Menge, Kategorie, Notiz („die laktosefreie“), Löschen. |
| Aufräumen | „Leeren“ bei „Im Wagen“. Abgehaktes verschwindet sonst nach 24 Stunden von selbst. |
| Versehen? | Nach dem Löschen erscheint unten kurz **Rückgängig**. |
| Ohne Netz | Funktioniert. Änderungen werden übertragen, sobald wieder Empfang da ist (Status oben: „Offline – wird später übertragen“). |

Bei jedem Eintrag steht klein „von …“, wenn ihn die andere Person eingetragen hat.

## Sicherheit und Kosten

- Die Liste liegt in eurem eigenen Firebase-Projekt (Rechenzentrum Frankfurt).
- Zugriff hat nur, wer den Listen-Code kennt. Die App speichert die Liste unter einem Hash dieses Codes; Listen lassen sich nicht durchsuchen oder auflisten. Der Code sollte daher nicht leicht zu erraten sein – der erzeugte Code ist es nicht.
- Der kostenlose Firebase-Tarif („Spark“) erlaubt 50 000 Lesezugriffe und 20 000 Schreibzugriffe pro Tag. Zwei Personen mit einer Einkaufsliste brauchen davon nur einen kleinen Bruchteil. Ohne hinterlegte Zahlungsdaten kann nichts kosten.

## Häufige Fragen

**Status zeigt „Nur auf diesem Gerät“.** In `config.js` steht noch `null` (Schritt 2) – oder das iPhone hat noch die alte Version im Cache: App einmal komplett schließen und neu öffnen.

**Status zeigt „Sync-Fehler“.** Meist fehlen die Regeln (Schritt 4) oder die Datenbank wurde nicht angelegt (Schritt 3). Details stehen unter ⚙︎.

**Wir sehen nicht dieselbe Liste.** Unter ⚙︎ auf beiden Geräten den Code vergleichen. Mit **Liste verlassen** und erneuter Eingabe lässt er sich korrigieren – die Einträge bleiben erhalten.
