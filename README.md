# DartArena für Cloudflare Pages

Für einen privaten Dartclub. Zum Ausprobieren public/index.html direkt vom Rechner öffnen. Die lokale Demo speichert ausschließlich im Browser. Online startet die Datenbank leer.

## Veröffentlichung

1. ZIP entpacken und den Inhalt ins Stammverzeichnis eines GitHub-Repositories schieben. Dort müssen public/, functions/, engine.js und schema.sql nebeneinander liegen.
2. In Cloudflare eine D1-Datenbank erstellen und den Inhalt von schema.sql in ihrer SQL-Konsole ausführen.
3. Unter Workers & Pages ein Pages-Projekt mit GitHub verbinden. Framework None, Build-Befehl leer, Ausgabeordner public, Stammverzeichnis des Repos beibehalten. Die Git-Integration kompiliert functions/api.js. Ein reiner Upload des public-Ordners reicht nicht.
4. In den Projekteinstellungen die D1-Datenbank als DB binden. Unter Variablen und Secrets ACCOUNTS als verschlüsseltes Secret mit einem JSON-Objekt anlegen. Beispielstruktur mit Platzhaltern, die du alle ersetzen musst.

       {"@":"ADMINCODE","Marvin.Simmi":"CODE1","Chriss":"CODE2"}

   Für jeden Zugang einen anderen zufälligen Code aus einem Passwortmanager verwenden (mindestens 20 Zeichen, empfohlen 32). @ ist der Admin. Codes einzeln privat verteilen. Keine echten Codes ins Repository schreiben. Zum Sperren den Eintrag entfernen und neu deployen. Alle angemeldeten Personen sehen alle Wettbewerbe dieses Clubs.
5. Optional OPENAI_API_KEY als Secret setzen. Der Import sendet das Bild an OpenAI, kann Kosten verursachen und ist für alle Spieler verfügbar. Vor Freigabe Kosten und Anfragelimits einrichten. Bilder nur mit Einwilligung senden. Sie werden nicht in D1 archiviert.
6. Nach Änderungen neu deployen. Mit Admincode anmelden, Wettbewerb erstellen und Namen exakt wie im Secret verwenden. Mit zwei Spielerzugängen in getrennten Browsern Eingabe und Bestätigung prüfen. Keine Produktionsdatenbank an fremde Preview-Branches binden.

## Spielbetrieb

Unter Spiele die Begegnung auswählen. Ergebnisse manuell eintragen oder per Screenshot vorbefüllen, Reihenfolge und Highlights prüfen. Für jeden einzelnen High Score einen Wert eingeben. Die Statistik summiert Wiederholungen. Bei aktivierter Freigabe bestätigt der Gegner oder lehnt ab. Adminänderungen zählen sofort. Andere Geräte fragen alle 20 Sekunden den Stand ab. Bei Konflikten neu laden und erneut eintragen.

Wertung nach Siegen (3 Punkte), Legdifferenz, gewonnenen Legs und zuletzt Startreihenfolge. Kein Remis. Gruppen A und B spielen über Kreuz im Halbfinale. Folgerunden entstehen nach Abschluss der Vorrunde. Bereits begonnene Folgerunden sperren Änderungen. Der AVG gewichtet gerundete Matchwerte mit Dartanzahl. Spielvarianten sind Bezeichnungen, alle Modi verwenden Gewinnlegs.

## Grenzen dieser Version

Persönliche Codes statt Registrierung. Keine Live-Wurfeingabe, freie Regel-Engine, automatische Screenshot-Spielsuche, öffentliche Zuschaueransicht oder Karriereprofile. Die Daten liegen als ein versioniertes JSON in D1 für kleine private Wettbewerbe. Vor größerem Betrieb Datenmodell aufteilen, Backups, Zugriffsschutz und Limits prüfen. Kein Änderungsverlauf.

Tests mit node test.js und node smoke.cjs (simulierte Browseroberfläche). Bei Änderungen an engine.js den eingebetteten Abschnitt in public/index.html bis vor const $ ebenfalls aktualisieren, dabei export entfernen.

Bereit für Cloudflare
