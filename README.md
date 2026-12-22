# DartArena 2.0 für Cloudflare Pages

Für einen privaten Dartclub. Zum Ausprobieren public/index.html direkt vom Rechner öffnen. Die lokale Demo speichert ausschließlich im Browser. Online startet die Datenbank leer.

## Veröffentlichung

1. ZIP entpacken und den Inhalt ins Stammverzeichnis eines GitHub-Repositories schieben. Dort müssen public/, functions/, engine.js und schema.sql nebeneinander liegen.
2. In Cloudflare eine D1-Datenbank erstellen und den Inhalt von schema.sql in ihrer SQL-Konsole ausführen.
3. Unter Workers & Pages ein Pages-Projekt mit GitHub verbinden. Framework None, Build-Befehl leer, Ausgabeordner public, Stammverzeichnis des Repos beibehalten. Die Git-Integration kompiliert functions/api.js. Ein reiner Upload des public-Ordners reicht nicht.
4. In den Projekteinstellungen die D1-Datenbank als DB binden. Unter Variablen und Secrets ACCOUNTS als verschlüsseltes Secret mit einem JSON-Objekt anlegen. Beispielstruktur mit Platzhaltern, die du alle ersetzen musst.

       {"@":"ADMINCODE","Marvin.Simmi":"CODE1","Chriss":"CODE2"}

   Für jeden Zugang einen anderen zufälligen Code aus einem Passwortmanager verwenden (keine feste Mindestlänge, empfohlen 32 Zeichen). @ ist der Admin. Codes einzeln privat verteilen. Keine echten Codes ins Repository schreiben. Zum Sperren den Eintrag entfernen und neu deployen. Alle angemeldeten Personen sehen alle Wettbewerbe dieses Clubs.
5. Die Scolia-Texterkennung läuft im Browser über Tesseract.js. Für die Bibliothek und die Sprachdaten wird jsDelivr benötigt. Kein API-Schlüssel erforderlich. Nur bestätigte Formularwerte werden gespeichert.
6. Nach Änderungen neu deployen. Mit Admincode anmelden, Wettbewerb erstellen und Namen exakt wie im Secret verwenden. Mit zwei Spielerzugängen in getrennten Browsern Eingabe und Bestätigung prüfen. Keine Produktionsdatenbank an fremde Preview-Branches binden.

## Spielbetrieb

Unter Spiele die Begegnung auswählen. Ergebnisse manuell eintragen oder per Screenshot vorbefüllen, Reihenfolge und Highlights prüfen. Für jeden einzelnen High Score einen Wert eingeben. Die Statistik summiert Wiederholungen. Bei aktivierter Freigabe bestätigt der Gegner oder lehnt ab. Adminänderungen zählen sofort. Andere Geräte fragen alle 20 Sekunden den Stand ab. Bei Konflikten neu laden und erneut eintragen.

Wertung nach Siegen (Punkte einstellbar), Legdifferenz, gewonnenen Legs und zuletzt Startreihenfolge. Optionales Remis nach zwei Legs weniger als der doppelten Gewinnlegzahl. Die Sortierung beginnt mit den Tabellenpunkten. Gruppen A und B spielen über Kreuz im Halbfinale. Folgerunden entstehen nach Abschluss der Vorrunde. Bereits begonnene Folgerunden sperren Änderungen. Der AVG gewichtet gerundete Matchwerte mit Dartanzahl. Spielvarianten sind Bezeichnungen, alle Modi verwenden Gewinnlegs.

## Grenzen dieser Version

Persönliche Codes statt Registrierung. Keine Live-Wurfeingabe, freie Regel-Engine, automatische Screenshot-Spielsuche, öffentliche Zuschaueransicht oder Karriereprofile. Die Daten liegen als ein versioniertes JSON in D1 für kleine private Wettbewerbe. Vor größerem Betrieb Datenmodell aufteilen, Backups, Zugriffsschutz und Limits prüfen. Kein Änderungsverlauf.

Tests mit node test.js und node smoke.cjs (simulierte Browseroberfläche). Bei Änderungen an engine.js den eingebetteten Abschnitt in public/index.html bis vor const $ ebenfalls aktualisieren, dabei export entfernen.

## Aktualisierung von 1.0

Vorhandene Pages-Konfiguration mit public, DB und ACCOUNTS beibehalten. Die API initialisiert fehlende Tabellen selbst. Der Eintrag 1 bleibt für Wettbewerbe reserviert, 2 enthält Spieler und Zugangsdaten. Vor einer produktiven Aktualisierung D1 sichern. Das Browser-Backup enthält ausschließlich Wettbewerbe und Spielernamen.

Admin über @ anmelden. Unter Spieler Teilnehmer anlegen, Code vergeben oder sperren. Gesperrte Spieler bleiben in bisherigen Wettbewerben. Ein direkt im Turnier angelegter Spieler erhält erst über die Spielerverwaltung einen Zugang. Codes werden an den Admin-Code gebunden, außer wenn ACCOUNTS_ADMIN_SECRET vorab als separates stabiles Secret gesetzt wurde. Ein Wechsel dieses Schlüssels erfordert die Neuvergabe der in der App erstellten Codes. Der ursprüngliche Admin bleibt über Cloudflare verwaltet. Kein integrierter Brute-Force-Schutz. Lange zufällige Codes verwenden.

Die Boardnummern sind zyklische Vorschläge. Finale und Vorrunde können unterschiedliche Gewinnlegzahlen haben. Best of 5 entspricht First to 3. In der lokalen Demo gibt es keine Zugänge oder Bildanalyse. Zusätzlicher Test mit Node 24 über node verify.js.

## Liga und Turniersystem

1–12 Durchgänge pro Paar, wechselndes Heimrecht. Unter Ligaregeln ändern lassen sich die Punkte und Durchgänge auch später anpassen. Remis bei drei Gewinnlegs ergibt 2:2, maximal vier Legs. Im K.-o. wird immer bis zum Sieg gespielt.

Gruppen mit 2, 4 oder 8 Gruppen und 1, 2 oder 4 Qualifikanten je Gruppe. Freilose zählen als spielfrei. Doppel-K.-o. startet nach den Gruppen für alle Qualifizierten bei null Niederlagen. Die zweite Niederlage beendet den Wettbewerb. Ein Sieg aus der Verliererrunde im Grand Final löst das Entscheidungsfinale aus. Im einfachen K.-o. optionales Bronzespiel. Tests über node formats.js.

## Spieltage

In Ligen den Reiter Spieltage öffnen. Monat und Format gelten pro Spieltag. Unter Begegnungen sind individuelle Ausnahmen möglich. Bereits eingereichte Spiele behalten ihre Regeln. In Satzpartien werden die Legstände je Satz eingetragen. Die Tabelle wertet das Spiel nach Sätzen und führt die Legdifferenz als bisherigen Tie-Breaker weiter. Bei aktiviertem Remis endet Best of 5 Sets bei 2:2. Die Sätze selbst werden immer ausgespielt. Scolia ergänzt Statistiken, die Satzstände sind separat einzutragen.
