# Übergabe zum Fachdatenschema aus Sicht von Bib-Pods

> Erstellt mit Hilfe von Claude Code auf Grundlage von `shared.js`, `derived-genre.js`, `field-notes.md`, dem Plugin-Code in `bib-src/`, dem OAI-Abruf und Abfragen vom 29. und 30. Dezember 2026.

Dieses Dokument fasst zusammen, was sich beim Bau des Übergangsindex für Bib-Pods über
die Katalogdaten der Münchner Stadtbibliothek gezeigt hat. Es ist für alle gedacht, die
das Fachdatenschema des MSB Datenindex spezifizieren und umsetzen.

Das Dokument beschreibt die Sicht von Bib-Pods, also die Sicht einer einzelnen Anwendung
auf den Katalog. Es ist keine bibliothekarische Bewertung der Daten und auch kein
vollständiges Bild dessen, was im Katalog steckt. Was hier über die Bedeutung einzelner
MARC-Felder steht, ist aus den Daten und aus der Arbeit an den Features erschlossen. An
einigen Stellen sind das Annahmen, die im Fachkonzept geprüft werden sollten. Andere
Anwendungen werden andere Anforderungen an das Schema haben, und für manches gibt es
vermutlich bessere Lösungen als die hier gewählten.

Zwei Indizes kommen darin vor:

- **Übergangsindex (MacMini).** Der Solr-Index, mit dem Bib-Pods seit April 2026
  arbeitet. Er läuft auf einem MacMini und war von Anfang an als Übergang gedacht. Er
  enthält den Vollimport vom 30. Dezember 2026.
- **MSB Datenindex, kurz Datenindex.** Der Solr-Index mit dem Schema von VuFind, den
  it@M für die Stadtbibliothek aufbaut und der den Übergangsindex ablösen soll. Die
  Angaben zum Datenindex beruhen auf Abfragen des Testsystems vom 29. und 30.
  Dezember 2026. Das Testsystem enthält seit dem 21. Dezember 2026 Produktivdaten.

Die Links zu einzelnen Datensätzen funktionieren nur, solange der Dienst dahinter online
ist. Das gilt vor allem für die Links zum Übergangsindex.

Der Übergangsindex verwendet die Feldnamen von VuFind. An neun Stellen mappt der Import
eine Angabe zusätzlich oder anders als VuFind. Auf diesen Entscheidungen bauen die
Filter und Empfehlungen von Bib-Pods in ihrer heutigen Form auf. Keine davon ist
zwingend, die Features ließen sich auch auf anderen Angaben aufbauen. Das Plugin lässt
sich außerdem anpassen, wenn das Fachdatenschema eine Angabe anders oder gar nicht
führt.

Ziel ist dabei, die Angaben auf Normdaten zu beziehen, die über eine einzelne Bibliothek
hinaus gepflegt werden, vor allem auf die Gemeinsame Normdatei (GND). Der Katalog der
Stadtbibliothek bringt dafür viel mit. Themen und Orte tragen dort fast immer eine
GND-Nummer, Personen in den meisten Fällen. Bib-Pods arbeitet deshalb bei Personen,
Themen und Orten mit der GND-Nummer, wenn der Katalog eine führt (W4). Wo das nicht
geht, behilft sich Bib-Pods mit Regeln und Auszählungen, beim Schlüssel für die Ausgaben
eines Werks (W5), beim Genre der Belletristik (W6) und bei den
[Wertelisten](#wertelisten-und-gnd) für die Auswahl im Profil.

Vier Beispiele aus dem Katalog zeigen die neun Entscheidungen. Danach folgen die
offenen Fragen und ein technischer Anhang.

## Inhalt

- [Kurzfassung](#kurzfassung)
- [So sind die Beispiele zu lesen](#so-sind-die-beispiele-zu-lesen)
- [Beispiel 1: Das Hörbuch „Lilli Luck" auf CD](#beispiel-1-das-hörbuch-lilli-luck-auf-cd)
- [Beispiel 2: Der Roman „22 Bahnen" in sieben Datensätzen](#beispiel-2-der-roman-22-bahnen-in-sieben-datensätzen)
- [Beispiel 3: Der Film „Im Westen nichts Neues" auf DVD](#beispiel-3-der-film-im-westen-nichts-neues-auf-dvd)
- [Beispiel 4: Der Wanderführer „Endlich Feierabend - München"](#beispiel-4-der-wanderführer-endlich-feierabend---münchen)
- [Was so bleiben kann](#was-so-bleiben-kann)
- [Offene Fragen](#offene-fragen)
- [Technischer Anhang](#technischer-anhang)
  - [Felder und Abfragen](#felder-und-abfragen)
    - [Wertelisten und GND](#wertelisten-und-gnd)
  - [Import und Grenzen](#import-und-grenzen)
  - [Datenstand, Code und Datensätze](#datenstand-code-und-datensätze)

## Kurzfassung

W steht für Wunsch. Die Tabelle nennt die neun Angaben, die aus Sicht von Bib-Pods für
das Fachdatenschema vorgeschlagen werden. Bei W3, W5, W6, W8 und W9 ist dazu noch eine
Frage an die Bibliothek offen. Die Fragen stehen unter [Offene Fragen](#offene-fragen).

| Nr. | Angabe | Quelle im MARC | Beispiel | Feature in Bib-Pods |
|---|---|---|---|---|
| [W1](#w1-medienart-der-bibliothek) | Medienart der Bibliothek, dazu Träger online ja oder nein | 245$h, 338 | 1, 2, 3 | Filter „Medienart", Titelsuche, Vorschläge im Assistenten |
| [W2](#w2-inhaltstyp) | Inhaltstyp | 336 | 1 | Auswahlwerte „Hörbuch" und „Musik" |
| [W3](#w3-altersempfehlung-als-zahl) | Altersempfehlung als Zahl, getrennt von der Altersfreigabe | 521$a, dazu 336 | 1, 2, 3 | Filter „Altersgruppe" |
| [W4](#w4-gnd-nummer-je-person-thema-und-ort) | GND-Nummer je Person, Thema und Ort | Unterfeld $0 | 2, [4](#w4-bei-themen-orten-und-genres) | Vorlieben im Profil, Empfehlungsreihen, Sperrliste |
| [W5](#w5-verbindung-zwischen-den-ausgaben-eines-werks) | Verbindung zwischen den Ausgaben eines Werks | 245 und 100, nach Regel. Eine Werkkennung in 240$0 tragen wenige Datensätze | 2 | Gemerkte und abgelehnte Titel auch in anderen Ausgaben ausblenden |
| [W6](#w6-genre-der-belletristik) | Genre der Belletristik | 245$b | 2 | Vorliebe „Genre" |
| [W7](#w7-alle-links-eines-datensatzes) | Alle Links eines Datensatzes, Nummer der Onleihe | 856$u, 555$u | 2 | Ein Onleihe-Link führt zum Katalogeintrag |
| [W8](#w8-alle-sprachangaben) | Alle Sprachangaben | 008, 041$a | 3 | Filter „Sprache" |
| [W9](#w9-exemplarzahl) | Zahl aus 876$t, hier als Exemplarzahl gelesen | 876$t | 2 | Reihenfolge der Suchtreffer und der Vorschläge für Autor\*innen |

Alle neun Angaben stammen aus dem MARC-Export der Bibliothek. Bei der Indexierung wird
nichts von außen abgefragt. W5 und W6 entstehen nach einer Regel, die anderen Angaben
sind aus den genannten Feldern übernommen. Die Feldnamen des Übergangsindex sind
Vorschläge.

Die zweite Tabelle zeigt dieselben Angaben vom Feature aus, jeweils mit einem Beispiel
aus diesem Dokument:

| Feature in Bib-Pods | Angaben | Beispiel |
|---|---|---|
| Filter „Medienart" | W1, W2 | „Lilli Luck" lässt sich als CD und als Hörbuch finden |
| Filter „Altersgruppe" | W3, W6 | „Lilli Luck" passt in die Gruppe „6 bis 9 Jahre". Die Angabe „ab 12" bei der DVD „22 Bahnen" führt nicht dazu, dass sie unter „10 bis 12 Jahre" erscheint. Für die Gruppe „Erwachsene" zählt auch das Genre |
| Filter „Sprache" | W8 | Die DVD „Im Westen nichts Neues" ist über Deutsch, Englisch und Französisch zu finden |
| Autor\*innen, Themen und Orte im Profil | W4 | Wird beim Wanderführer „Wandern" als Interesse übernommen, speichert Bib-Pods die GND-Adresse im Profil |
| Empfehlungsreihen | W4, W6 und die drei Filter | Über Caroline Wahls GND-Nummer findet Bib-Pods auch die Verfilmung von „22 Bahnen". Für „Passend zu deinen Interessen" lässt sich zum Beispiel „Krimi" als Genre wählen |
| Titel merken oder ablehnen, Sperrliste | W5, W4 | Ist das Buch „22 Bahnen" gemerkt, fallen auch das E-Book und das E-Audio aus den Empfehlungen, weil alle drei denselben Schlüssel haben. Einzelne Personen oder Themen lassen sich sperren |
| Titelsuche | W1, W5, W9 | Ausgaben mit demselben Schlüssel erscheinen in einer Zeile mit ihren Medienarten. Bücher und E-Books bekommen mehr Gewicht, ebenso Treffer mit höheren Werten in 876$t |
| Vorschläge im Assistenten | W1, W3, W8, W9 | Themen und Orte stammen aus neueren Büchern und E-Books. Für die Listen der Autor\*innen zählen auch Hörbücher mit. Die Reihenfolge richtet sich nach der Summe der Werte aus 876$t |
| Onleihe-Link zum Katalogeintrag | W7 | Über die Nummer im Onleihe-Link findet Bib-Pods das E-Book „22 Bahnen". So lässt es sich merken |

Titel, Verfasser\*innen, Verlag, Jahr, Auflage, ISBN und die Namen von Schlagwörtern,
Orten und Genres können so bleiben, wie sie im Datenindex sind. An einigen Stellen
bietet sich die Lösung des Datenindex an. Beides steht unter [Was so bleiben
kann](#was-so-bleiben-kann).

## So sind die Beispiele zu lesen

Jedes Beispiel zeigt einen Datensatz im MARC der Bibliothek, im Datenindex und im
Übergangsindex. Die MARC-Auszüge sind gekürzt. Vorn steht die Feldnummer, dann folgen
die beiden Indikatoren (`_` für leer) und die Unterfelder mit `$`. Die Antworten der
beiden Indizes stehen als JSON da, mit den Werten, die Solr am 30. Dezember 2026
geliefert hat. Gezeigt ist das Dokument aus `response.docs[0]`, drei Punkte (`…`)
stehen für gekürzte Stellen.

Die Links „MARC" und „Übergangsindex" öffnen den Datensatz an der OAI-Schnittstelle
der Bibliothek und im Index auf dem MacMini, solange der läuft. Im Datenindex liefert
dieselbe Abfrage den Datensatz (`select?q=id:AK4209888`).

Häufigkeiten ohne weitere Angabe sind am 30. Dezember 2026 im Übergangsindex gezählt,
Zahlen „im Abruf" über den ganzen OAI-Abruf mit Stand vom 16. Dezember 2026. Die
übrigen Quellen stehen im Anhang unter [Datenstand](#datenstand). Welche Felder das
Plugin abfragt, steht dort in der
[Feldliste](#alle-felder-des-übergangsindex). Unter „Prüfbeispiel" steht jeweils,
woran sich eine Umsetzung an den Beispieldatensätzen prüfen lässt.

## Beispiel 1: Das Hörbuch „Lilli Luck" auf CD

Katalognummer AK4209888
([MARC](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:b8ea901c-790a-4374-9719-b5242c8fa698),
[Übergangsindex](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4209888)).
Das Beispiel zeigt Medienart, Träger, Inhaltstyp und Altersempfehlung (W1 bis W3).

Im MARC stehen Träger, Inhalt und Altersangabe in drei verschiedenen Feldern. Eine CD
kann ein Hörbuch oder ein Musikalbum sein. Im Datenindex steht dieses Hörbuch als
Musikaufnahme.

| Angabe | MARC | Datenindex | Übergangsindex |
|---|---|---|---|
| Medienart | 245$h `[CD]` | `format`: SoundRecording, MusicRecording | `format`: CD |
| Träger | 338$b `sd` | kein eigenes Feld | `format_uri_str_mv`: `https://id.loc.gov/vocabulary/carriers/sd`, `electronic`: false |
| Inhaltstyp | 336 `gesprochenes Wort`, `spw` | kein eigenes Feld | `content`: gesprochenes Wort, `content_uri_str_mv`: `https://id.loc.gov/vocabulary/contentTypes/spw` |
| Altersempfehlung | 521$a `ab 8` | kein eigenes Feld | `audience_age`: 8 |

Im MARC:

```
001    AK4209888
245 00 $a Lilli Luck $h [CD]
264 __ $a Hamburg $b Friedrich Oetinger
336 __ $a gesprochenes Wort $b spw $2 rdacontent
337 __ $a audio $b s $2 rdamedia
338 __ $a Audiodisk $b sd $2 rdacarrier
521 4_ $a ab 8
876 __ $t 2
```

Im Übergangsindex, ohne die beiden technischen Felder `_version_` und `_root_`:

```json
{
  "id": "AK4209888",
  "oai_identifier": ["oai:muenchner-stadtbibliothek.de:b8ea901c-790a-4374-9719-b5242c8fa698"],
  "title": ["Lilli Luck"],
  "title_short": ["Lilli Luck"],
  "publisher": ["Friedrich Oetinger"],
  "format": ["CD"],
  "format_uri_str_mv": ["https://id.loc.gov/vocabulary/carriers/sd"],
  "electronic": [false],
  "content": ["gesprochenes Wort"],
  "content_uri_str_mv": ["https://id.loc.gov/vocabulary/contentTypes/spw"],
  "audience_age": [8],
  "copies": [2],
  "language": ["ger"],
  "institution": ["DE-M36"]
}
```

Im Datenindex, ohne `_version_` und ohne sechs weitere Felder, die den Titel oder den
Verlag wiederholen:

```json
{
  "id": "AK4209888",
  "ctrlnum": ["(DE-M36)AK4209888"],
  "title": "Lilli Luck",
  "title_short": "Lilli Luck",
  "record_format": "marc",
  "fullrecord": "<record xmlns=\"http://www.loc.gov/MARC21/slim\">…</record>",
  "title_sort": "lilli luck",
  "publisher": ["Friedrich Oetinger"],
  "format": ["SoundRecording", "MusicRecording"],
  "language": ["ger"],
  "illustrated": "Not Illustrated",
  "spelling": ["Lilli Luck [CD]", "Hamburg Friedrich Oetinger", "gesprochenes Wort spw rdacontent", "audio s rdamedia", "Audiodisk sd rdacarrier", "ab 8", "2"]
}
```

Der Datenindex enthält Medienart, Inhaltstyp, Träger und Alter als Text, in `spelling`
und im gespeicherten MARC-Datensatz `fullrecord`. Als eigene Felder, nach denen sich
filtern und auszählen lässt, führt er sie nicht.

Die beiden Antworten unterscheiden sich auch in der Form. Der Übergangsindex liefert
`id` als einzelnen Wert und die übrigen Felder des Mappings als Listen, der Datenindex
einige Felder als einzelnen Wert, hier `title`.

### W1 Medienart der Bibliothek

- **Feature in Bib-Pods:** Der Filter „Medienart" im Profil mit 16 Auswahlwerten. Die
  Titelsuche gewichtet Bücher und E-Books stärker, und der Assistent zählt seine
  Vorschläge nur aus bestimmten Medienarten. Für die Auswahl fasst das Plugin Werte
  zusammen, zum Beispiel Druckschrift, Buch + CD und Buch + CD-ROM zu „Buch". Der Index
  führt die Werte der Bibliothek.
- **Quelle und Regel:** MARC 245$h, die Bezeichnung, die Nutzer\*innen im Katalog
  sehen: Druckschrift, Noten, CD, E-Book, DVD-Video und weitere, insgesamt 79 Werte.
  Der Wert wird ohne die eckigen Klammern übernommen (`mediumLabel`), je Datensatz
  höchstens einer. Aus jedem Trägertyp in 338$b mit `rdacarrier` in $2 wird zusätzlich
  eine Adresse der Library of Congress (`rdaCarrierCodes`). Online ist ein Datensatz,
  wenn einer seiner Trägertypen `cr` ist.
- **Felder:** `format` mit einem Wert je Datensatz, `format_uri_str_mv` mit mehreren,
  dazu `electronic`. Die Auswahl im Profil fragt heute das Textfeld `format` ab und
  trifft damit jedes Vorkommen des Wortes. Die Auswahl „CD" findet 87.778 Datensätze.
  Genau die Medienart CD tragen 80.814 (exakte Kopie `format_str`), dazu kommen
  MP3-CDs und Kombinationen wie „Noten + CD" und „Buch + CD".
- **Häufigkeit:** 98,3 % der Datensätze tragen eine Medienart, 97,4 % einen Trägertyp.
  4,4 % sind online. Im Abruf haben 1.666 Datensätze mehrere Trägertypen.
- **Im Datenindex:** `format` enthält die Klassen, die VuFind unter anderem aus dem
  Leader und den Kontrollfeldern berechnet. Für Bücher und Noten passen sie. E-Book
  und E-Audio bekommen dieselben Klassen (Beispiel 2), DVDs und Blu-Rays stehen als
  Online (Beispiele 2 und 3). 109.269 Datensätze tragen dort die Klasse Online, davon
  36.599 zugleich die Klasse Video. Der Name `format` ist im Schema von VuFind
  vergeben, die Medienart der Bibliothek braucht dort einen eigenen Namen.
- **Prüfbeispiel:** AK4209888 lässt sich als CD filtern. Eine Abfrage genau nach der
  Medienart CD lässt die MP3-CD AK4063452 aus. Die Medienkombination AK4036779 behält
  ihre drei Trägertypen `nc`, `zu` und `cr` und gilt als online.

### W2 Inhaltstyp

- **Feature in Bib-Pods:** Die Auswahlwerte „Hörbuch" (`spw`) und „Musik" (`prm`) im
  Filter „Medienart". Der Import nutzt den Inhaltstyp außerdem für die Zuordnung der
  Altersangabe (W3) und für die Auswertung des Untertitels (W6).
- **Quelle und Regel:** MARC 336, wenn $2 `rdacontent` nennt. $a ist die deutsche
  Bezeichnung der Bibliothek, $b der Code. Beide werden je Feld 336 übernommen, der
  Code als Adresse der Library of Congress (`rdaContent`).
- **Felder:** `content`, `content_uri_str_mv`, mit mehreren Werten je Datensatz und
  exakt abfragbar.
- **Häufigkeit:** 93,8 % der Datensätze. 19.273 Datensätze sind gesprochenes Wort,
  46.744 aufgeführte Musik. 34.843 CDs tragen keinen Inhaltstyp und bleiben einfach
  „CD", darunter Hörspiele für Kinder.
- **Im Datenindex:** Kein eigenes Feld. Ein Hörbuch auf CD steht als MusicRecording,
  ein Hörbuch zum Herunterladen als Book (Beispiel 2).
- **Prüfbeispiel:** Die Auswahl „Hörbuch" findet AK4209888, die Auswahl „Musik" findet
  den Titel nicht. Die CD „Nils Holgersson" (AK4576050) trägt in Feld 336 erst `prm`,
  dann `spw` und erscheint unter beiden.

### W3 Altersempfehlung als Zahl

- **Feature in Bib-Pods:** Der Filter „Altersgruppe" im Profil mit den Gruppen bis 5
  Jahre, 6 bis 9, 10 bis 12, 13 bis 15 und Erwachsene, dazu die Vorschlagsliste mit
  Kinderbuchautor\*innen im Assistenten. Zur Gruppe Erwachsene gehört, was keine
  Empfehlung unter 16 Jahren und keines von sechs Kinder- und Jugendgenres trägt
  (Kinderbuch, Bilderbuch, Jugendbuch, Kindersachbuch, Jugendsachbuch,
  Sachbilderbuch). Die Genreregel gilt auch für Titel ohne Altersangabe.
- **Quelle und Regel:** MARC 521$a, in den Daten der Bibliothek „ab N". Die Zahl wird
  übernommen (`minimumAge`), gelesen wird nur der erste Wert. Bei Filmen (Inhaltstyp
  `tdi` oder `tdm`, den die Bibliothek auch Konsolenspielen gibt) behandelt das Mapping
  sie als Altersfreigabe, bei allen anderen Medien als Empfehlung. Die beiden bleiben
  getrennt, weil eine Freigabe ab 12 nichts darüber sagt, ob sich ein Film für
  Zwölfjährige eignet. Vier Datensätze im Abruf nennen statt einer Zahl ein
  Sprachniveau, zum Beispiel „ab A1" bei AK4244539, und bleiben ohne Angabe.
- **Felder:** `audience_age` für die Empfehlung, `age_rating` für die Freigabe, beides
  ganze Zahlen und nach Bereichen abfragbar (`[6 TO 9]`). Ein Datensatz trägt höchstens
  eine der beiden Angaben. `age_rating` nutzt bisher kein Feature. Das Feld sorgt dafür,
  dass Freigaben nicht in die Altersgruppen geraten.
- **Häufigkeit:** 72.813 Datensätze mit Empfehlung (5,9 %), 23.536 mit Freigabe (1,9 %).
  Im Abruf trägt kein E-Book und kein E-Audio ein Feld 521. Ein Kinderbuch als E-Book
  hat im Index deshalb kein Alter (Frage 8).
- **Im Datenindex:** Kein eigenes Feld.
- **Offen (Frage 2):** Dass „ab N" bei Filmen und Spielen die gesetzliche Freigabe ist,
  ist eine Annahme. Die Werte 0, 6, 12, 16 und 18 sprechen dafür. Bei 24 der 23.536
  Datensätze mit `age_rating` steht aber ein anderer Wert (3, 4, 5, 8, 9 oder 13), bei
  19 davon auf einer DVD. Im Abruf steht 521$a bei 46 Datensätzen zweimal, bei 45 davon
  mit verschiedenen Zahlen. Bei der DVD „Bibi und Tina" (AK3963562) steht zuerst „ab 5",
  dann „ab 0", und der Übergangsindex führt die 5 als `age_rating`.
- **Prüfbeispiel:** Die Gruppe „6 bis 9 Jahre" findet AK4209888. Die DVD AK4657188 mit
  Freigabe ab 12 erscheint nicht unter „10 bis 12 Jahre".

## Beispiel 2: Der Roman „22 Bahnen" in sieben Datensätzen

Zu Caroline Wahls „22 Bahnen" zeigt das Beispiel sieben Datensätze aus dem Katalog. Fünf
gehören zum Roman (drei Auflagen des Buchs, E-Book und E-Audio), zwei zur Verfilmung
(DVD und Blu-Ray). Im Übergangsindex teilen sich fünf der sieben Datensätze einen
Schlüssel, und die GND-Nummer der Autorin findet sechs. Das Beispiel zeigt die
GND-Nummer einer Person ([W4](#w4-gnd-nummer-je-person-thema-und-ort)), die Verbindung
zwischen Ausgaben ([W5](#w5-verbindung-zwischen-den-ausgaben-eines-werks)), das Genre
aus dem Untertitel ([W6](#w6-genre-der-belletristik)), die Links der Onleihe
([W7](#w7-alle-links-eines-datensatzes)) und die Zahl aus 876$t
([W9](#w9-exemplarzahl)).

| Katalognummer | Medienart (245$h) | Caroline Wahl im MARC | `format` im Datenindex | `work_key` im Übergangsindex |
|---|---|---|---|---|
| AK4544464 | Druckschrift, 2. Auflage 2023 | 100, mit GND-Nummer | Book | `22 bahnen\|wahl caroline` |
| AK4648924 | Druckschrift, 6. Auflage 2024 | 100, mit GND-Nummer | Book | `22 bahnen\|wahl caroline` |
| AK4625129 | Druckschrift, 10. Auflage 2024 | 100, mit GND-Nummer | Book | `22 bahnen\|wahl caroline` |
| AK4560236 | E-Book | 100, mit GND-Nummer | Electronic, Book, Online | `22 bahnen\|wahl caroline` |
| AK4569390 | E-Audio | 100, ohne Lebensdaten und ohne GND-Nummer | Electronic, Book, Online | `22 bahnen\|wahl caroline` |
| AK4657188 | DVD-Video | 700, als literarische Vorlage, mit GND-Nummer | Video, Electronic, Slide, Online | keiner |
| AK4657191 | Blu-Ray | 700, als literarische Vorlage, mit GND-Nummer | Video, Electronic, SoundRecording, Online | keiner |

Die Angaben im Vergleich:

| Angabe | MARC | Datenindex | Übergangsindex |
|---|---|---|---|
| Verfasserin, Buch und E-Book | 100 `Wahl, Caroline`, `1995-`, $0 `(DE-588)1275789544` | `author`: Wahl, Caroline 1995- | `author`: Wahl, Caroline 1995-, `author_uri_str_mv`: `https://d-nb.info/gnd/1275789544` |
| Verfasserin, E-Audio | 100 `Wahl, Caroline`, kein $0 | `author`: Wahl, Caroline | `author`: Wahl, Caroline, `author_uri_str_mv`: Platzhalter |
| Vorlage, DVD | 700 mit $0 `(DE-588)1275789544` | `author2`: acht Namen, `author2_role`: sechs Werte | `author2`: acht Namen, `author2_uri_str_mv`: acht Adressen in derselben Reihenfolge |
| Genre, Buch und E-Book | 245$b `Roman` | `title_sub`: Roman, kein Genre | `genre` und `genre_derived`: Roman |
| Links, E-Book | 856 mit drei $u | `url`: nur die Leseprobe | `url`: alle drei, `onleihe_id`: 1929672448 |
| Wert aus 876$t, Buch | 876$t `20` | kein eigenes Feld | `copies`: 20 |
| Altersangabe, DVD | 521$a `ab 12` | kein eigenes Feld | `age_rating`: 12 |
| Klappentext, E-Book | 520$a | `description`: der Text | nicht gemappt |

Das Buch AK4544464
([MARC](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:bd41e517-3748-4798-9885-03594a94535d),
[Übergangsindex](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4544464)):

```
020 __ $a 978-3-8321-6803-2
100 1_ $a Wahl, Caroline $d 1995- $e Verfasser, alle $0 (DE-588)1275789544 $2 gnd $4 auta
245 00 $a 22 Bahnen $b Roman $c Caroline Wahl $h [Druckschrift]
250 __ $a 2. Auflage
336 __ $a Text $b txt $2 rdacontent
520 4_ $c DNB $u https://services.dnb.de/plus/idn/1272260186/blurb/
876 __ $t 20
```

Das E-Book AK4560236
([MARC](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:5ba229dd-71fb-4a66-b8f6-8f4ec4bee65f),
[Übergangsindex](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4560236)):

```
020 __ $a 9783832182786
100 1_ $a Wahl, Caroline $d 1995- $e Verfasser, alle $0 (DE-588)1275789544 $2 gnd $4 auta
245 00 $a 22 Bahnen $b Roman $c Caroline Wahl $h [E-Book]
338 __ $a Online-Ressource $b cr $2 rdacarrier
520 4_ $a Tildas Tage sind strikt durchgetaktet: studieren, an der Supermarktkasse sitzen, … $c 'DIVIBIB'
856 40 $u https://static.onleihe.de/content/…/v9783832182786.epub $3 content sample
       $u https://static.onleihe.de/images/…/tn9783832182786l.jpg $3 cover
       $u https://www.onleihe.de/muenchen/frontend/mediaInfo,51-0-1929672448-100-0-0-0-0-0-0-0.html
       $3 Titel nur digital verfügbar; zur Ausleihe bitte hier klicken!
```

Das E-Audio AK4569390
([MARC](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:1265a348-0c23-4115-b278-c8ce58d1bd27),
[Übergangsindex](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4569390))
und die DVD AK4657188
([MARC](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:3d89c3bf-667a-4e47-8c3e-6773af1081dd),
[Übergangsindex](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4657188)).
Beim E-Audio steht die Zeile zur Verfasserin, bei der DVD zusätzlich die Altersangabe
und der Wert aus 876$t:

```
E-Audio  100 __ $a Wahl, Caroline $e Verfasser, alle $4 auta
DVD      700 1_ $a Wahl, Caroline $d 1995- $e Literarische Vorlage $0 (DE-588)1275789544 $2 gnd $4 vorl
DVD      521 4_ $a ab 12
DVD      876 __ $t 28
```

Das E-Book im Übergangsindex, Auszug:

```json
{
  "id": "AK4560236",
  "title": ["22 Bahnen : Roman"],
  "author": ["Wahl, Caroline 1995-"],
  "author_uri_str_mv": ["https://d-nb.info/gnd/1275789544"],
  "format": ["E-Book"],
  "electronic": [true],
  "work_key": ["22 bahnen|wahl caroline"],
  "genre": ["Roman"],
  "genre_derived": ["Roman"],
  "url": [
    "https://static.onleihe.de/content/…/v9783832182786.epub",
    "https://static.onleihe.de/images/…/tn9783832182786l.jpg",
    "https://www.onleihe.de/muenchen/frontend/mediaInfo,51-0-1929672448-100-0-0-0-0-0-0-0.html"
  ],
  "onleihe_id": [1929672448]
}
```

Das E-Book im Datenindex, Auszug:

```json
{
  "id": "AK4560236",
  "author": ["Wahl, Caroline 1995-"],
  "title": "22 Bahnen Roman",
  "url": ["https://static.onleihe.de/content/…/v9783832182786.epub"],
  "title_sub": "Roman",
  "author_role": ["Verfasser, alle"],
  "format": ["Electronic", "Book", "Online"],
  "description": "Tildas Tage sind strikt durchgetaktet: studieren, an der Supermarktkasse sitzen, …"
}
```

### W4 GND-Nummer je Person, Thema und Ort

- **Feature in Bib-Pods:** Wer ein Buch anklickt, kann dessen Autor\*in, Themen und Orte
  als Vorliebe übernehmen. Das Profil speichert die GND-Adresse, wenn der Katalog eine
  führt, und den Namen für die Anzeige. Die Empfehlungsreihen „Mehr von deinen
  Lieblingsautor\*innen" und „Passend zu deinen Interessen" suchen über die Adresse,
  ebenso die Sperrliste „Nicht mehr vorschlagen". Im Übergangsindex tragen 13 Datensätze
  die Nummer von Caroline Wahl, darunter DVD und Blu-Ray des Films, bei denen sie in
  Feld 700 steht.
- **Quelle und Regel:** Unterfeld $0 der Einträge für Verfasser\*innen (100),
  Beteiligte (700), Körperschaften (110, 111, 710, 711), Schlagwörter (600, 610, 611,
  630, 650, 653, 656), Orte (651), Genres (655) und Zeitangaben (648). Aus
  `(DE-588)1275789544` wird die Adresse `https://d-nb.info/gnd/1275789544`
  (`authorityUris`). DE-588 ist das Kürzel der GND. Fehlt $2 und beginnt $0 mit
  `(DE-588)`, gilt die Nummer trotzdem als GND-Nummer. Das kommt in den Daten
  regelmäßig vor. Ein Eintrag ohne Nummer bekommt den Platzhalter
  `https://unknown.invalid/`, damit die Liste der Adressen genauso viele Einträge hat
  wie die Liste der Namen und beide in derselben Reihenfolge stehen.
- **Felder:** `author_uri_str_mv`, `author2_uri_str_mv`,
  `author_corporate_uri_str_mv`, `topic_uri_str_mv`, `geographic_uri_str_mv`,
  `genre_uri_str_mv`, `era_uri_str_mv`, jeweils mit mehreren Werten und exakt
  abfragbar. Das Plugin ordnet jedem Namen seine Nummer über die Position in den
  beiden Listen zu.
- **Häufigkeit:** 57,8 % der Datensätze nennen eine Verfasser\*in, bei 70,0 % davon
  mit GND-Nummer. Die Zahlen für Themen und Orte stehen in Beispiel 4.
- **Im Datenindex:** Bei „22 Bahnen" stimmen die Namen in beiden Indizes überein. Die
  Nummer steht dort in keinem eigenen Feld. Bei der DVD stehen dort acht Namen in
  `author2` und sechs Werte in `author2_role`, jede Funktionsbezeichnung einmal. Wer
  Regie geführt hat, lässt sich daraus nicht ablesen (Frage 9). Für Namen und Nummern
  wäre das Gleiche ein Problem.
- **Grenzen:** Beim E-Audio fehlt die Nummer im Katalog, und der Name steht ohne
  Lebensdaten da. Über die Nummer wird dieser Datensatz nicht gefunden. Wer die
  Autorin im Assistenten sucht und auswählt, findet ihn trotzdem. Der Assistent
  speichert dann auch die Namensform ohne Lebensdaten, und die Abfrage findet 15
  Datensätze statt 13.
- **Prüfbeispiel:** Die Suche über die GND-Nummer 1275789544 bei Verfasser\*innen und
  Beteiligten findet das Buch AK4544464 und die DVD AK4657188. Das E-Audio AK4569390
  findet sie nicht.

### W5 Verbindung zwischen den Ausgaben eines Werks

- **Feature in Bib-Pods:** Ein gemerkter oder abgelehnter Titel wird in keinem
  Datensatz mit demselben Schlüssel wieder vorgeschlagen. In einer Empfehlungsreihe
  und in der Titelsuche erscheint jeder Schlüssel höchstens einmal. Die Titelsuche
  nennt dazu die Medienarten.
- **Quelle und Regel:** Bei den meisten Titeln verbindet kein MARC-Feld die Ausgaben. Im
  Beispiel teilen sich nur die 2. und die 10. Auflage eine ISBN. Der Import bildet
  deshalb einen Schlüssel aus dem Haupttitel (245$a, ergänzt um $n, $p und eine
  Bandnummer am Anfang von $b) und dem Namen der Verfasser\*in (100$a ohne Lebensdaten),
  beides klein geschrieben und ohne Akzente und Satzzeichen (`workKey`). Von 245$a zählt
  nur der Teil vor der Zeichenfolge ` | `. Das betrifft im Abruf 89 Datensätze mit Feld
  100, zum Beispiel AK4201320. Ohne Feld 100 gibt es keinen Schlüssel, weil ein Titel
  wie „Italien" allein fremde Bücher zusammenfassen würde.
- **Felder:** `work_key`, höchstens ein Schlüssel je Datensatz. Die Empfehlungen
  verknüpfen Datensätze über `work_key_str`, die Kopie des Schlüssels als ganze
  Zeichenkette. Das Textfeld `work_key` findet auch Teile eines Schlüssels.
  `work_key:"22 bahnen"` trifft fünf Datensätze, `work_key_str:"22 bahnen"` keinen.
- **Häufigkeit:** 57,8 % der Datensätze tragen einen Schlüssel. Nach der Messung
  vom 26. November 2026 teilen 165.339 Datensätze ihren Schlüssel mit mindestens
  einem anderen Datensatz. Das sind 64.000 Schlüssel.
- **Im Datenindex:** Kein Feld, das Ausgaben verbindet.
- **Grenzen:** Der Schlüssel ist ein Workaround und hat Lücken. DVD und Blu-Ray von „22
  Bahnen" haben kein Feld 100 und bekommen keinen. Im Übergangsindex tragen 2.723 von
  22.202 DVDs und 679 von 7.365 Blu-Rays einen Schlüssel. Der Schlüssel trennt Ausgaben,
  wenn die Onleihe Bandnummer oder Zusätze in den Titel schreibt. „Die Schule der
  magischen Tiere 02: Voller Löcher!" (AK4663251) und „Die Schule der magischen Tiere
  Neuausgabe 2: Voller Löcher!" (AK4671414) sind derselbe Band als E-Audio und haben
  zwei Schlüssel.
  Er trennt Übersetzungen mit verschiedenen Titeln, und er fasst zweisprachige
  Bilderbücher und Nacherzählungen von Klassikern zusammen, die Titel und Verfasser\*in
  behalten. Der Übergangsindex kürzt `work_key_str` nach 256 Zeichen. Wenn sich zwei
  Schlüssel erst danach unterscheiden, blendet Bib-Pods beim Merken des einen Titels
  auch den anderen aus den Empfehlungen aus.

**Die Werkkennung im Katalog.** Bei einem Teil der Datensätze nennt Feld 240 den
Werktitel und in $0 dessen GND-Nummer. Zwei Übersetzungen eines Romans von Dostoevskij
zeigen das:

| | AK10284 | AK49493 |
|---|---|---|
| 245$a | Verbrechen und Strafe | Schuld und Sühne |
| Übersetzung | Swetlana Geier | Margit und Rolf Bräuer |
| 240$a | Prestuplenie i nakazanie | Prestuplenie i nakazanie |
| 240$0 | `(DE-588)4099168-4` | `(DE-588)4099168-4` |
| `work_key` im Übergangsindex | `verbrechen und strafe\|dostoevskij fedor michajlovic` | `schuld und suhne\|dostoevskij fedor michajlovic` |

Über die Kennung gehören die beiden Datensätze zusammen, im Übergangsindex bekommen sie
dagegen zwei verschiedene Schlüssel. Der Übergangsindex übernimmt aus 240 nur den
Werktitel und führt ihn in `title_alt`. Im Datenindex sind Werktitel und Nummer bei
beiden Übersetzungen über die allgemeine Suche (`allfields`) auffindbar, ein eigenes
Feld für die Werkkennung gibt es dort nicht. Im Abruf tragen 113.856 Datensätze (9,2 %)
ein Feld 240 und 29.400 darin eine GND-Nummer. Von diesen 29.400 sind 27.260 Noten, CDs
und LPs, 1.801 DVDs und Blu-Rays und 238 Druckschriften.

- **Offen (Frage 3):** Im Gespräch am 9. Dezember 2026 kam der Hinweis, dass die
  Bibliothek vor allem bei Musik mit Werktiteln arbeitet. Dazu passen die Zahlen aus dem
  Abruf. Für Titel ohne Kennung kann der Schlüssel ein Anfang sein. Buch und Film ließen
  sich über Haupttitel (245$a) und GND-Nummer verbinden. Die DVD nennt Caroline Wahl in
  Feld 700 als „Literarische Vorlage" ($4 `vorl`) mit derselben Nummer wie das Buch.
  Eine Suche nach der Wortfolge „22 Bahnen" in Haupt- und Untertitel findet mit
  derselben GND-Nummer auch das E-Book „Windstärke 17" (AK4612904). Dort steht „22
  Bahnen" im Untertitel. Wie zuverlässig sich Buch und Film auf diesem Weg zuordnen
  lassen, ist offen. Die Verknüpfung in 800/830 $w verbindet die Bände einer Reihe und
  eignet sich dafür nicht.
- **Prüfbeispiel:** Nach dem Merken von AK4544464 erscheinen AK4648924, AK4625129,
  AK4560236 und AK4569390 nicht mehr in den Empfehlungen. Falls die Werkkennung aus
  240$0 übernommen wird, tragen AK10284 und AK49493 beide die Nummer 4099168-4.

### W6 Genre der Belletristik

- **Feature in Bib-Pods:** Die Vorliebe „Genre" im Profil und die Empfehlungsreihe
  „Passend zu deinen Interessen".
- **Quelle und Regel:** MARC 245$b, der Untertitel. Bei „22 Bahnen" steht „Roman" im
  Untertitel, in Feld 655 steht kein Genre. Bei Texten und Lesungen (Inhaltstyp `txt`
  oder `spw`, ohne Inhaltstyp bei Druckschrift und E-Book) wird ein Genre übernommen,
  wenn ein Genrewort am Anfang des Untertitels oder eines seiner Abschnitte steht, zum
  Beispiel „Roman", „ein Sylt-Krimi" oder „Gedichte". Heraus kommen die Werte Roman,
  Krimi, Thriller, Historischer Roman, Erzählungen, Lyrik, Kinderbuch, Jugendbuch,
  Science-Fiction, Fantasy, Liebesroman und Graphic Novel, je Untertitel auch mehrere.
  Ein Wert, der schon in 655 steht, wird nicht noch einmal ergänzt. Die Regel steht in
  [derived-genre.js](./derived-genre.js).
- **Felder:** Die Werte stehen in `genre` neben den Genres aus 655 und für sich in
  `genre_derived`. Daran ist erkennbar, welche Werte aus dem Untertitel stammen.
- **Häufigkeit:** 43.869 Datensätze bekommen so ein Genre (3,5 %), 30.883 davon
  „Roman". Bei 5.071 dieser Romane nennt Feld 655 die allgemeine Angabe „Fiktionale
  Darstellung". Bei Druckschriften und E-Books stieg der Anteil mit Genre in der
  Messung vom 26. November 2026 von 13,0 % auf 16,8 %.
- **Im Datenindex:** `genre` enthält Feld 655 und stimmt darin mit dem Feld im
  Übergangsindex überein. „22 Bahnen" hat dort kein Genre.
- **Grenzen:** Die Regel hängt davon ab, wie der Untertitel im Katalog formuliert ist.
  Ohne passenden Untertitel ergänzt sie kein Genre, im Beispiel beim E-Audio. Angaben
  aus 655 bleiben in jedem Fall erhalten.
- **Offen (Frage 4):** Die Regel ist ein Workaround. Hat die Bibliothek eine andere
  Quelle für das Genre der Belletristik, wäre die vorzuziehen.
- **Prüfbeispiel:** AK4544464 ist unter „Roman" auffindbar, und der Wert ist als
  abgeleitet erkennbar. AK4569390 hat keinen Untertitel und bekommt kein Genre.

### W7 Alle Links eines Datensatzes

- **Feature in Bib-Pods:** Auf der Website der Bibliothek stehen Onleihe-Links.
  Bib-Pods führt einen solchen Link zum Katalogeintrag, damit das E-Medium gemerkt und
  für das Profil ausgewertet werden kann. Dasselbe geschieht mit einem Onleihe-Link im
  Feld „Titel direkt hinzufügen".
- **Quelle und Regel:** MARC 856$u. Beim E-Book steht ein Feld 856 mit drei Links.
  Hinter jedem Link nennt $3 den Zweck: Leseprobe, Cover und Ausleihe. `url` enthält
  alle Links aus 856$u und 555$u. Die Nummer des Mediums liest das Mapping direkt aus
  856$u, aus Onleihe-Links der Form `mediaInfo,`, im Beispiel 1929672448 (`onleiheIds`).
- **Felder:** `url` mit allen Links als mehreren Werten, `onleihe_id` exakt abfragbar.
  Beide Felder entstehen unabhängig voneinander. Das Plugin liest nur `onleihe_id`.
- **Häufigkeit:** Im Abruf haben 69.754 Datensätze (5,6 %) Links in Feld 856, 56.436
  davon mehrere. 39.083 tragen einen Onleihe-Link der Form `mediaInfo,`. Bei 228 davon
  steht er an erster Stelle.
- **Im Datenindex:** `url` enthält den ersten Link, im Beispiel die Leseprobe. Von 400
  zufällig gewählten Datensätzen mit mehreren Links hatten am 29. Dezember 2026 alle
  400 im Datenindex genau einen, und zwar den ersten aus 856$u. Von 400 Datensätzen
  mit Ausleih-Link der Onleihe enthielten ihn 2. Bei beiden ist er der einzige Link.
  Das Schema lässt bei `url` mehrere Werte zu. Welche Regel beim Import die Auswahl
  bestimmt, ist offen (Frage 9).
- **Grenzen:** Nicht jeder Onleihe-Link ergibt eine Nummer. Im Abruf tragen 145
  Datensätze nur einen Onleihe-Link der Form `versionInfoList,`, zum Beispiel
  AK4197650. Bei 205 Datensätzen ist der Ausleih-Link im Export abgeschnitten, zum
  Beispiel bei AK4615827. In beiden Fällen steht der Link in `url`, und es entsteht
  keine `onleihe_id`. Die Onleihe stellt außerdem auf neue Adressen um, die der Export
  noch nicht liefert. Das Feld „Titel direkt hinzufügen" nimmt sie an und geht für sie
  über die ISBN. Die Erkennung der Links auf der Website kennt nur die bisherige Form.
- **Vorschlag:** Den Zweck aus $3 mitführen, dann ließe sich der Ausleih-Link ohne
  Kenntnis der Adressen erkennen. Den Anbieter nennt $3 allerdings nicht. Derselbe Text
  „zum 'Download' bitte hier klicken!" steht bei einem Link der Onleihe (AK4222093) und
  bei einem von OverDrive (AK4685378).
- **Prüfbeispiel:** AK4560236 liefert alle drei Links. Die Abfrage nach der
  Onleihe-Nummer 1929672448 findet diesen Datensatz.

### W9 Exemplarzahl

- **Feature in Bib-Pods:** Die Titelsuche gewichtet Treffer mit höheren Werten etwas
  stärker. Die Vorschlagslisten der Autor\*innen im Assistenten sind nach der Summe
  dieser Zahl sortiert.
- **Quelle und Regel:** MARC 876$t. Im Abruf tragen 1.168.215 Datensätze ein Feld 876,
  jeder genau eines mit einer Zahl in $t. Die Zahl wird übernommen (`copyCount`). Bei
  mehreren Werten nähme die Regel den höchsten.
- **Felder:** `copies`, eine ganze Zahl, die sich in der Sortierung verwenden und
  summieren lässt.
- **Häufigkeit:** 94,2 % der Datensätze. Bei 87,5 % davon ist der Wert 1.
- **Im Datenindex:** Kein eigenes Feld.
- **Offen (Frage 1):** MARC bezeichnet 876$t als Exemplarnummer. Bib-Pods liest die Zahl
  als Anzahl der Exemplare. Offen ist, was aDIS an dieser Stelle ausgibt und wie
  sinnvoll die Gewichtung ist. Der höchste Wert im Übergangsindex ist 47 und steht bei
  „dtv" (AK7280), dem Datensatz einer Reihe.
- **Prüfbeispiel:** Die drei Druckausgaben von „22 Bahnen" tragen die Werte 20, 1 und
  1, die DVD trägt 28.

## Beispiel 3: Der Film „Im Westen nichts Neues" auf DVD

Katalognummer AK4547256
([MARC](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:cb9ebd7a-34be-4ea7-8057-9707c2b9991c),
[Übergangsindex](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4547256)).
Das Beispiel zeigt mehrere Sprachangaben (W8), die Altersfreigabe (W3) und die Klassen
von VuFind für eine DVD (W1).

Bei dieser DVD stehen im MARC drei Sprachen, von denen im Datenindex eine ankommt. Als
Medienart steht dort unter anderem Online.

| Angabe | MARC | Datenindex | Übergangsindex |
|---|---|---|---|
| Sprachen | 041$a `ger`, `eng`, `fre` | `language`: ger | `language`: ger, eng, fre |
| Freigabe | 521$a `ab 16` | kein eigenes Feld | `age_rating`: 16 |
| Medienart | 245$h `[DVD-Video]` | `format`: Video, Electronic, Slide, Online | `format`: DVD-Video, `electronic`: false |
| Beteiligte | 700, sieben Namen, alle mit $0 | `author2`: sieben Namen, `author2_role`: fünf Werte | `author2`: sieben Namen, `author2_uri_str_mv`: sieben Adressen |

Im MARC:

```
041 __ $a ger $2 ISO-639-1
041 __ $a eng $2 ISO-639-1
041 __ $a fre $2 ISO-639-1
245 00 $a Im Westen nichts Neues $c Edward Berger [Regisseur/in] ; … $h [DVD-Video]
336 __ $a zweidimensionales bewegtes Bild $b tdi $2 rdacontent
338 __ $a Videodisk $b vd $2 rdacarrier
521 4_ $a ab 16
700 1_ $a Remarque, Erich Maria $d 1898-1970 $e Literarische Vorlage $0 (DE-588)118599631 $2 gnd $4 vorl
```

Im Übergangsindex, Auszug:

```json
{
  "id": "AK4547256",
  "title": ["Im Westen nichts Neues"],
  "author2": ["Remarque, Erich Maria 1898-1970", "Bertelmann, Volker 1966-", "Schuch, Albrecht 1985-", "Friend, James", "Hilmer, Aaron 1999-", "Berger, Edward 1970-", "Kammerer, Felix 1995-"],
  "author2_uri_str_mv": ["https://d-nb.info/gnd/118599631", "https://d-nb.info/gnd/143472100", "https://d-nb.info/gnd/1023478269", "https://d-nb.info/gnd/1025309510", "https://d-nb.info/gnd/1061994163", "https://d-nb.info/gnd/141966831", "https://d-nb.info/gnd/1219309680"],
  "format": ["DVD-Video"],
  "electronic": [false],
  "age_rating": [16],
  "language": ["ger", "eng", "fre"]
}
```

Im Datenindex, Auszug:

```json
{
  "id": "AK4547256",
  "author2": ["Remarque, Erich Maria 1898-1970", "Bertelmann, Volker 1966-", "Schuch, Albrecht 1985-", "Friend, James", "Hilmer, Aaron 1999-", "Berger, Edward 1970-", "Kammerer, Felix 1995-"],
  "title": "Im Westen nichts Neues",
  "author2_role": ["Literarische Vorlage", "Komponist", "Schauspieler", "Kameramann, Videographer", "Regiseur"],
  "format": ["Video", "Electronic", "Slide", "Online"],
  "language": ["ger"]
}
```

### W8 Alle Sprachangaben

- **Feature in Bib-Pods:** Der Filter „Sprache" im Profil.
- **Quelle und Regel:** MARC 041$a, dazu die Sprache aus dem Kontrollfeld 008. Das sind
  dieselben Felder, die VuFind liest. Das Mapping nimmt zuerst die Stellen 35 bis 37 aus
  008 und ergänzt die Angaben aus 041 mit den Unterfeldern a, d, h und j, ohne
  Wiederholungen (`languageCodes`). Im Abruf enthält Feld 041 nur die Unterfelder a und
  2, d, h und j kommen nicht vor. Der Export nennt in 041$2 „ISO-639-1", liefert aber
  die dreistelligen Codes `ger`, `eng` und `fre`. Die Codes werden unverändert
  übernommen, und das Plugin erwartet die dreistelligen.
- **Felder:** `language`, mehrere Werte je Datensatz, exakt abfragbar.
- **Häufigkeit:** Im Abruf stehen bei 44.122 Datensätzen (3,6 %) mehrere verschiedene
  Codes in 041$a, vor allem bei Druckschriften (15.423), DVDs und Blu-Rays (16.070),
  Noten (4.682), CDs (4.167) und Konsolenspielen (1.770). Darunter sind Codes wie
  `xxd`, die keine Sprache bezeichnen.
- **Im Datenindex:** `language` enthält eine Sprache. Von 400 zufällig gewählten
  Datensätzen mit mehreren Codes in 041$a hatten am 29. Dezember 2026 alle 400 im
  Datenindex genau eine. In allen 400 Fällen ist es die Sprache aus 008, die zugleich
  als erste in 041$a steht. Das Schema lässt bei `language` mehrere Werte zu. Welche
  Regel beim Import die Auswahl bestimmt, ist offen (Frage 9).
- **Grenzen:** 49,6 % der Datensätze tragen `unb` (unbestimmt). 72 % davon sind
  Druckschriften, 16 % Noten. Im Abruf haben 613.506 Datensätze kein Feld 041, und bei
  allen steht in 008 `unb`. Das betrifft nicht das Schema, ist aber für jeden
  Sprachfilter wichtig.
- **Offen (Frage 5):** MARC definiert 041$a als Sprache des Textes oder der Tonspur. Bei
  dieser DVD sind es wohl die Tonspuren. Die Noten „Werke für Orgel" (AK4555534) nennen
  dieselben drei Sprachen, und die Anmerkung in Feld 546 nennt ein „Vorwort in Deutsch,
  Englisch und Französisch". Die DVD von „22 Bahnen" nennt nur Deutsch, die englischen
  Untertitel stehen dort als Text in einer Anmerkung (Feld 500). Für den Sprachfilter
  macht das einen Unterschied.
- **Prüfbeispiel:** AK4547256 ist über jede der drei Sprachen `ger`, `eng` und `fre`
  einzeln auffindbar.

## Beispiel 4: Der Wanderführer „Endlich Feierabend - München"

Katalognummer AK4376485
([MARC](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:2a17d1ec-718a-42db-bd46-85a8f6c0aa50),
[Übergangsindex](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4376485)).
Das Beispiel zeigt GND-Nummern bei Themen und Orten (W4), Genres ohne Nummer und
wiederholte Einträge.

Themen und Orte haben im Katalog fast immer eine GND-Nummer. Bei Genres fehlt sie in den
meisten Fällen.

| Angabe | MARC | Datenindex | Übergangsindex |
|---|---|---|---|
| Thema | 650 `Wandern`, zweimal, mit $0 | `topic`: Wandern | `topic`: Wandern, Wandern, `topic_uri_str_mv`: zweimal `https://d-nb.info/gnd/4064532-0` |
| Orte | 651 `München` und `München <Region>`, mit $0 | `geographic`: `München`, `München <Region>` | dieselben Namen, `geographic_uri_str_mv`: `https://d-nb.info/gnd/4127793-4`, `https://d-nb.info/gnd/4040574-6` |
| Genre | 655 `Führer`, zweimal, ohne $0 | `genre`: Führer | `genre`: Führer, Führer, `genre_uri_str_mv`: zweimal der Platzhalter |
| Beteiligte | 700, vier Namen, drei mit $0 | `author2`: vier Namen, `author2_role`: ein Wert | `author2`: vier Namen, `author2_uri_str_mv`: drei Adressen und ein Platzhalter |

Im MARC:

```
245 00 $a Endlich Feierabend - München $b 44 Wandertouren zum Entspannen $c … $h [Druckschrift]
650 _7 $a Wandern $0 (DE-588)4064532-0 $9 rswk-swf $2 gnd
650 _7 $a Wandern $0 (DE-588)4064532-0 $9 rswk-swf $2 gnd
651 _7 $a München $0 (DE-588)4127793-4 $9 rswk-swf $2 gnd
651 _7 $a München <Region> $0 (DE-588)4040574-6 $9 rswk-swf $2 gnd
655 #7 $a Führer $9 rswk-swf
655 #7 $a Führer $9 rswk-swf
689 00 $D g $a München $0 (DE-588)4127793-4 $5 DE-M36
689 01 $D s $a Wandern $0 (DE-588)4064532-0 $5 DE-M36
689 02 $A f $a Führer $5 DE-M36
689 10 $D g $a München <Region> $0 (DE-588)4040574-6 $5 DE-M36
689 11 $D s $a Wandern $0 (DE-588)4064532-0 $5 DE-M36
689 12 $A f $a Führer $5 DE-M36
700 1_ $a Eder, Birgitta $d 1962- $e Verfasser, alle $0 (DE-588)143123955 $2 gnd $4 auta
700 __ $a Eder, Helmut $e Verfasser, alle $4 auta
830 _0 $a KOMPASS Endlich $w (DE-M36)AK4382664 $7 as
```

Im Übergangsindex, Auszug. Name und Adresse stehen in zwei Listen an derselben
Position:

```json
{
  "id": "AK4376485",
  "author2": ["Garnweidner, Siegfried 1948-", "Enke, Ralf 1951-", "Eder, Birgitta 1962-", "Eder, Helmut"],
  "author2_uri_str_mv": ["https://d-nb.info/gnd/12183008X", "https://d-nb.info/gnd/122471725", "https://d-nb.info/gnd/143123955", "https://unknown.invalid/"],
  "topic": ["Wandern", "Wandern"],
  "genre": ["Führer", "Führer"],
  "geographic": ["München", "München <Region>"],
  "topic_uri_str_mv": ["https://d-nb.info/gnd/4064532-0", "https://d-nb.info/gnd/4064532-0"],
  "genre_uri_str_mv": ["https://unknown.invalid/", "https://unknown.invalid/"],
  "geographic_uri_str_mv": ["https://d-nb.info/gnd/4127793-4", "https://d-nb.info/gnd/4040574-6"]
}
```

Im Datenindex, Auszug:

```json
{
  "id": "AK4376485",
  "author2": ["Garnweidner, Siegfried 1948-", "Enke, Ralf 1951-", "Eder, Birgitta 1962-", "Eder, Helmut"],
  "topic": ["Wandern"],
  "genre": ["Führer"],
  "geographic": ["München", "München <Region>"],
  "author2_role": ["Verfasser, alle"],
  "topic_facet": ["Wandern"],
  "genre_facet": ["Führer"],
  "geographic_facet": ["München", "München <Region>"]
}
```

### W4 bei Themen, Orten und Genres

Feature, Quelle und Regel stehen bei
[Beispiel 2](#w4-gnd-nummer-je-person-thema-und-ort). Für Themen, Orte und Genres
gilt:

- **Häufigkeit:** 25,3 % der Datensätze tragen Schlagwörter. Bei 94,0 % davon hat
  jeder Eintrag eine GND-Nummer. 7,6 % der Datensätze nennen Orte, bei 93,7 % davon
  hat jeder Eintrag eine Nummer.
- **Im Datenindex:** Beim Wanderführer liefern beide Indizes dieselben Bezeichnungen für
  Themen, Orte und Genres. Der Datenindex fasst Wiederholungen zusammen. Die Nummern
  stehen dort in keinem eigenen Feld.
- **Grenzen:** Die Einträge in Feld 655 tragen fast nie ein $0. Im Abruf haben 318.796
  Datensätze ein Genre. Bei 718 davon trägt mindestens ein Eintrag eine GND-Nummer, bei
  473 jeder. Zeitangaben (648) haben keine. Genres laufen in Bib-Pods deshalb über den
  Namen. Trägt ein Genre doch eine Nummer, speichert der Dialog am Buch dessen
  GND-Adresse, zum Beispiel für `DVD-Video <für Kinder>` bei AK4271721. Gibt es im Index
  kein Feld für die Nummern der Genres, findet ein solcher Profilwert nichts mehr. Wie
  die Auswahl im Profil zustande kommt, steht unter
  [Wertelisten und GND](#wertelisten-und-gnd).
- **Prüfbeispiel:** In AK4376485 bleibt die GND-Nummer 143123955 Birgitta Eder
  zugeordnet, Helmut Eder hat keine Nummer. „Wandern" erscheint nach dem
  Zusammenfassen einmal und mit der Nummer 4064532-0. Im E-Audio AK4663251 liegt die
  Lücke mitten in der Liste. Michael Berg bleibt ohne Nummer, und die folgende Nummer
  135230039 gehört Robin Brosch.

### Wiederholte Einträge

Die Bibliothek erschließt mit Schlagwortfolgen (Feld 689). Die meisten Glieder einer
Folge stehen im Export zusätzlich in einem eigenen Feld 6xx. Zwei Folgen mit „Wandern"
ergeben zweimal das Schlagwort „Wandern". Beim Wanderführer „Gasteiner Tal"
(AK36350) sind es sechs Folgen und sechsmal „Wandern".

Der Datenindex gibt jedes Schlagwort einmal aus. Der Übergangsindex gibt es so oft aus,
wie es im MARC steht. Für die Auswahl im Dialog am Buch ist die Lösung des Datenindex
praktischer. Wenn das Schema GND-Nummern bekommt, müssen Name und Nummer gemeinsam
zusammengefasst werden, sonst geht die Zuordnung verloren.

Feld 689 selbst ist im Übergangsindex nicht gemappt. In einer Stichprobe vom Juli 2026
mit 21.045 Datensätzen stimmten 99,1 % seiner Glieder im Namen oder in der GND-Nummer
mit einem Eintrag in den zugehörigen Feldern 6xx überein.

## Was so bleiben kann

Titel, Verfasser\*innen und Beteiligte, Verlag, Erscheinungsjahr, Auflage, ISBN,
Inhaltsangaben und die Namen von Schlagwörtern, Orten und Genres aus Feld 655 kommen in
beiden Mappings weitgehend gleich heraus. Das zeigt eine Stichprobe von 4.000 zufällig
gewählten Datensätzen aus dem Datenindex vom 30. Dezember 2026. Die Abweichungen sind
vor allem Wiederholungen und die Schreibweise des Titels mit Untertitel. Die Tabelle
dazu steht im Anhang unter [Vergleich vom 30. Dezember
2026](#vergleich-vom-30-dezember-2026).

An diesen Stellen bietet sich die Lösung des Datenindex an:

- **Wiederholungen.** Schlagwörter, Orte und Genres stehen je Datensatz einmal
  (Beispiel 4).
- **Klappentext.** `description` enthält den Text aus 520$a, im Datenindex bei 118.485
  Datensätzen (Beispiel 2, E-Book). Im Übergangsindex ist 520 nicht gemappt.
- **ISBN.** Das Feld `isbn` findet eine ISBN mit und ohne Bindestriche. Im
  Übergangsindex muss die Schreibweise stimmen.
- **Körperschaften.** `author_corporate` enthält den Namen. Der Übergangsindex übernimmt
  zusätzliche Angaben wie Ort oder Funktion, in der Stichprobe weicht der Name deshalb
  bei 160 von 170 Datensätzen ab.
- **Bandzählung.** `series2` enthält die Zählung, im Beispiel 4 „KOMPASS Endlich 3502".
  Im Übergangsindex fehlt sie.
- **Teilbestände.** `ctrlnum` enthält die Kennungen aus Feld 035 mit dem Teilbestand,
  bei der DVD aus Beispiel 2 `(DE-M36:DE-M36b)AK4657188`.
- **Funktionsbezeichnungen.** `author_role` und `author2_role` gibt es im
  Übergangsindex nicht. Die Zuordnung zu den Namen fehlt allerdings auch im Datenindex,
  siehe W4.

## Offene Fragen

Die Fragen 1 bis 5 und 8 betreffen den Katalog und das Verhalten der Features, die
Fragen 6, 7, 9 und 10 die Datenlieferung und den Import.

1. **Exemplarzahl (W9).** Exportiert aDIS in 876$t die laufende Exemplarnummer oder
   die Anzahl der vorhandenen Exemplare?
2. **Altersfreigabe (W3).** Ist „ab N" in 521$a bei Filmen und Spielen die
   gesetzliche Freigabe? Was bedeuten zwei Angaben in einem Feld, etwa „ab 5" und
   „ab 0" bei AK3963562, und woran lässt sich eine Freigabe von einer Empfehlung
   unterscheiden?
3. **Ausgaben eines Werks (W5).** Unter welchen Voraussetzungen übernimmt die
   Bibliothek die Werkkennung in Feld 240, und lässt sich die Abdeckung bei Büchern,
   E-Books und Hörbüchern erweitern? Soll ein abgelehntes Buch auch Lesung und
   Verfilmung ausblenden?
4. **Genre der Belletristik (W6).** Gibt es eine bessere Quelle als den Untertitel,
   etwa die Systematik oder Interessenkreise?
5. **Sprachen (W8).** Wofür vergibt die Bibliothek mehrere Sprachangaben in 041$a:
   Tonspuren, Vorwort, mehrsprachiger Text?
6. **Teilbestände.** Was bezeichnen DE-M36b, c, d und e? Im Übergangsindex tragen
   252.238 Datensätze den Teilbestand b, 25.197 c, 56.818 d und 147.237 e. Die DVDs
   aus den Beispielen 2 und 3 gehören zu b, der Wanderführer zu e.
7. **Nummer der Deutschen Nationalbibliothek.** Im Gespräch wurde vermutet, dass zu
   jedem Titel die DNB-Nummer vorliegt. Der Export enthält sie nicht als eigenes Feld.
   Sie steht in Links, meist in 520$u, im Beispiel 2 als
   `https://services.dnb.de/plus/idn/1272260186/blurb/`. Im Abruf tragen 119.394
   Datensätze (9,6 %) einen solchen Link, 6.085 davon in 856$u. Kann die Schnittstelle
   die Nummer als Feld liefern? Über sie ließen sich Titeldaten und Werktitel der DNB
   zuordnen.
8. **Alter bei E-Medien.** Im Abruf trägt kein E-Book und kein E-Audio ein Feld 521.
   Gibt es für sie eine andere Quelle für das Alter?
9. **Import des Datenindex.** Wie werden beim Import die Werte für `language`, `url` und
   `author2_role` ausgewählt? Ein Auszug aus der Konfiguration würde helfen, die
   Unterschiede zwischen den beiden Mappings zu verstehen.
10. **Umfang des Abrufs.** Welche Datensätze liefert die OAI-Schnittstelle nur mit dem
    Parameter `complete=true`? Im Gespräch hieß es sinngemäß, die Schnittstelle enthalte
    die Datensätze, die für den OPAC freigegeben sind, und das sei nicht der gesamte
    Bestand. Der Abruf für den Übergangsindex verwendet `complete=true`.

## Technischer Anhang

### Felder und Abfragen

#### Alle Felder des Übergangsindex

Die Tabelle nennt alle 44 Felder, die `mapRecord` ausgibt. So lässt sich prüfen, dass
nichts fehlt. Die Spalte „Abfrage" sagt, ob das Plugin das Feld abfragt oder liest.

| Feld | Quelle im MARC | Im Datenindex | Abfrage | Einordnung |
|---|---|---|---|---|
| `id` | 001 | gleich | ja | bleibt |
| `oai_identifier` | Kopf des OAI-Datensatzes | fehlt | nein | Zuordnung beim Import, siehe „Hinweise für den Import" |
| `institution` | setSpec des OAI-Datensatzes | Feld vorhanden und leer, Teilbestand steht in `ctrlnum` | nein | Frage 6 |
| `title` | 245 a, b | gleich bis auf die Form | ja | bleibt |
| `title_short`, `title_sub` | 245 a, b | gleich | nein | bleibt |
| `title_alt` | 246, 240$a, 730$a | andere Quellfelder | nein | kein Wunsch |
| `author`, `author2` | 100, 700 (a, b, c, q, d) | weitgehend gleich | ja | bleibt |
| `author_corporate` | 110, 111, 710, 711 | Name ohne Ort und Funktion | nein | bleibt wie im Datenindex |
| `author_uri_str_mv`, `author2_uri_str_mv` | $0 von 100 und 700 | fehlt | ja | W4 |
| `author_corporate_uri_str_mv` | $0 von 110, 111, 710, 711 | fehlt | nein | W4, bisher ungenutzt |
| `publishDate`, `publishDateSort` | 264, 260, 008 | Werte weitgehend gleich, `publishDateSort` als Text | ja | bleibt, als Zahl sortierbar |
| `publisher`, `edition` | 264, 260, 250 | gleich, `publisher` ohne Wiederholungen | nein | bleibt |
| `physical` | 300 | andere Unterfelder | nein | kein Wunsch |
| `format` | 245$h | Name vergeben für die Klassen von VuFind | ja | W1 |
| `format_uri_str_mv` | 338$b | fehlt | nein | W1, bisher ungenutzt |
| `electronic` | 338$b | fehlt | nur Abfrageseite | W1 |
| `content` | 336$a | fehlt | nein | W2, Bezeichnung zum Code |
| `content_uri_str_mv` | 336$b | fehlt | ja | W2 |
| `audience_age` | 521$a | fehlt | ja | W3 |
| `age_rating` | 521$a | fehlt | nein | W3, hält Freigaben aus den Altersgruppen |
| `copies` | 876$t | fehlt | ja | W9 |
| `work_key` | 245, 100$a, nach Regel | fehlt | ja | W5 |
| `isbn` | 020$a, 773$z | gleich, ohne Wiederholungen, besser abfragbar | ja | bleibt wie im Datenindex |
| `issn` | 022$a | mehr Werte | nein | kein Wunsch |
| `language` | 008, 041 | Schema lässt mehrere Werte zu, der Import liefert einen | ja | W8 |
| `topic`, `geographic` | 600, 610, 611, 630, 650, 653, 656 und 651 | weitgehend gleich, ohne Wiederholungen | ja | bleibt wie im Datenindex |
| `era` | 648 | gleich, ohne Wiederholungen | nein | bleibt wie im Datenindex |
| `genre` | 655, dazu die Werte aus W6 | 655 gleich, ohne Wiederholungen | ja | W6 |
| `genre_derived` | 245$b, nach Regel | fehlt | nur Skript | W6 |
| `topic_uri_str_mv`, `geographic_uri_str_mv` | $0 von 600, 610, 611, 630, 650, 653, 656 und von 651 | fehlt | ja | W4 |
| `genre_uri_str_mv` | $0 von 655 | fehlt | ja | im Katalog fast immer leer, siehe Beispiel 4 |
| `era_uri_str_mv` | $0 von 648 | fehlt | nein | kein Wunsch, im Katalog leer |
| `series`, `series2` | 800, 830, 490 | andere Unterfelder, mit Bandzählung | nein | kein Wunsch |
| `contents` | 505 | gleich bis auf die Form | nein | bleibt |
| `url` | 856$u, 555$u | Schema lässt mehrere Werte zu, der Import liefert den ersten | nein | W7 |
| `onleihe_id` | 856$u, aus der Adresse | fehlt | ja | W7 |

„Nur Skript" heißt, dass nur `bib-src/scripts/extract-value-sets.js` das Feld liest,
das Skript für die Wertelisten. Die Abfrageseite ist die Suchseite in der
Dokumentation von Bib-Pods.

Die Namen der Felder sind Vorschläge. Im Plugin ordnet das Vokabular
(`bib-src/definitions/vocabulary.ttl`) jeder Profilangabe ihre Indexfelder zu. Einige
Namen stehen zusätzlich im Code der Titelsuche, der Empfehlungen und des Assistenten und
im Skript für die Wertelisten, unter anderem `format`, `work_key`, `work_key_str`,
`onleihe_id`, `copies`, die Felder zum Auszählen auf `_str` wie `author_str` und
`topic_str` und die Standardfelder `title`, `author`, `author2`, `publishDateSort`,
`language`, `genre` und `genre_derived_str`.

#### Worauf die Abfragen des Plugins heute bauen

Die Angaben W1 bis W9 beschreiben Werte im Index. Die Abfragen des Plugins verlassen
sich in ihrer heutigen Form außerdem darauf, wie sich einige Standardfelder verhalten.
Die Tabelle zeigt, wo das Schema des Datenindex davon abweicht. An jeder dieser
Stellen lässt sich auch das Plugin ändern.

| Annahme im Plugin | Wofür | Im Datenindex |
|---|---|---|
| Das Erscheinungsjahr ist als Zahl sortierbar | Empfehlungen zeigen bei gleicher Relevanz das Neuere zuerst. Fehlende und unplausible Jahre zählen dabei als 0 | `publishDateSort` ist dort Text. Die Sortierformel des Plugins beantwortet der Datenindex mit einem Fehler, eine einfache Sortierung nach dem Feld funktioniert |
| Hauptverfasser\*innen lassen sich für sich auszählen | Suche im Assistenten, Vorschlagslisten der Autor\*innen nach der Summe aus `copies` | `author_facet` fasst Verfasser\*innen, Beteiligte und Körperschaften zusammen |
| Neben jedem Namensfeld steht der unveränderte Wert | Auswahl, Auszählung, Vergleich mit Profilwerten | `topic_facet`, `genre_facet` und `geographic_facet` leisten das, bis auf Punkte am Ende eines Werts. Im Übergangsindex enden diese Felder auf `_str` und brechen nach 256 Zeichen ab |

**Form der Antwort.** Die Katalognummer `id` kommt in beiden Indizes als einzelner Wert.
Die übrigen Felder des Mappings liefert der Übergangsindex als Liste, auch wenn sie nur
einen Wert enthalten (siehe die Antworten in Beispiel 1). Die Titelsuche liest von
`title`, `author`, `format` und `work_key` den ersten Eintrag der Liste. Im Datenindex
ist `title` eine Zeichenkette, das Plugin läse davon nur den ersten Buchstaben. Der
Dialog am Buch geht alle Namen eines Feldes durch und nimmt die Kennung an derselben
Position.

Vier Felder behandelt das Plugin als optional: `content_uri_str_mv`, `audience_age`,
`copies` und `work_key`. Das Skript `bib-src/scripts/extract-value-sets.js` prüft, ob
der Index sie kennt, und schreibt das Ergebnis in `bib-src/resources/index-fields.ttl`.
Es prüft das daran, ob der Index eine Abfrage auf das Feld ohne Fehler beantwortet. Im
Schema von VuFind sind `*_str` und `*_str_mv` dynamische Felder. Eine Abfrage auf
`content_uri_str_mv` beantwortet der Datenindex deshalb ohne Fehler und mit null
Treffern, und das Skript hielte das Feld für vorhanden. Alle anderen Felder fragt das
Plugin ohne Prüfung ab, zum Beispiel `onleihe_id`. Eine fehlerfreie Abfrage allein sagt
also noch nicht, ob das Feld Werte enthält.

#### Wertelisten und GND

Bib-Pods orientiert sich an der GND. Beim Wanderführer aus Beispiel 4 steht neben
„Wandern" die GND-Nummer 4064532-0. Wird „Wandern" im Dialog am Buch als Interesse
übernommen, speichert Bib-Pods die GND-Adresse im Profil. Damit ist eindeutig, welcher
Eintrag gemeint ist. Welche Werte das Profil zur Auswahl anbietet, hängt dagegen vom
Bestand ab.

Naheliegend wäre, auch die Listen für die Auswahl aus der GND zu nehmen. Die Auswahl im
Profil soll aber nur Einträge anbieten, zu denen die Bibliothek auch Titel hat. Für
gröbere Themenbereiche gab es in Bib-Pods einen Versuch mit den Sachgruppen der GND. Im
Abruf kommen die Felder 082 und 084 nicht vor, eine Sachgruppe lässt sich einem Titel
deshalb nicht direkt zuordnen. Ein möglicher Weg führt über die Schlagwörter. Im
[GND-Eintrag zu „Wandern"](https://d-nb.info/gnd/4064532-0) steht zum Beispiel die
Sachgruppe 19.1d „Reise". Diese Angabe müsste beim Import aus der GND ergänzt werden.
Der Übergangsindex tut das nicht. Im Abruf tragen 308.251 Datensätze (24,9 %) mindestens
ein Schlagwort mit GND-Nummer, bei ihnen könnte man ansetzen. Wie viele am Ende eine
Sachgruppe bekämen, ist nicht geprüft.

Für Genres, Sprachen und Medienarten gibt es feste Listen aus dem Bestand. Das Skript
`bib-src/scripts/extract-value-sets.js` zählt aus, bei wie vielen Datensätzen jeder Wert
vorkommt. Die Untergrenze liegt bei 300 Datensätzen, weil mit selteneren Werten zu
wenige Titel für eine Empfehlungsreihe zusammenkämen. Damit fällt der Long Tail weg, bei
den Genres sind das 902 von 965 Werten. Einige häufige Werte bleiben zusätzlich weg,
etwa „CD" bei den Genres. Die Listen haben den Stand vom 30. November 2026:

| Liste | Werte im Index | angeboten | weggelassen |
|---|---|---|---|
| Genre | 965 | 48 | 902 Werte unter 300 Datensätzen und 15 Werte, die den Träger beschreiben, zum Beispiel „Musikdruck" und „CD" |
| Sprache | 251 | 27 | 219 Werte unter 300 Datensätzen und fünf Codes ohne Sprache wie `unb` |
| Medienart | 79 | 16, zwei davon über den Inhaltstyp (W2) | 56 Werte unter 300 Datensätzen und sechs weitere Werte wie Microfilm und Medienkombination. Drei Kombinationen zählen zu ihrem Grundmedium |

Die Altersgruppen sind in Bib-Pods festgelegt (W3). Für sie gilt die Untergrenze von 300
Datensätzen nicht.

Für Themen und Orte gibt es keine feste Liste. Am 30. Dezember 2026 standen im
Übergangsindex 56.100 verschiedene Schlagwörter, 27.064 davon bei genau einem Datensatz.
Nur 264 kommen bei mindestens 300 Datensätzen vor. Über den ganzen Bestand gezählt
stehen „Lied" und „Konzert" vorn. Für die Vorschläge zu Themen und Orten berücksichtigt
der Assistent neuere Bücher und E-Books. Beim Tippen sucht er im gesamten Index. So
lässt sich auch ein Schlagwort auswählen, das nur bei einem einzigen Titel vorkommt. Für
Autor\*innen gibt es zwei Vorschlagslisten mit je 36 Namen, sortiert nach der Summe aus
`copies` (W9).

Im Profil steht bei Sprache, Medienart und Altersgruppe ein eigener Wert von Bib-Pods,
hinter dem der Wert oder die Abfrage im Index liegt. Bei einem Genre aus der Liste steht
die Bezeichnung im Profil. Wird es direkt vom Buch übernommen, speichert Bib-Pods die
GND-Adresse, wenn eine vorhanden ist (Beispiel 4).

Für das Fachdatenschema ist daran aus Sicht von Bib-Pods wichtig, dass sich die Werte
einzeln und unverändert auszählen lassen und dass bei jedem Eintrag die zugehörige
GND-Nummer erhalten bleibt. Welche Werte im Profil angeboten werden, lässt sich dann in
Bib-Pods anpassen.

#### Vergleich vom 30. Dezember 2026

Der Vergleich nimmt 4.000 zufällig gewählte Datensätze aus dem Datenindex vom 30.
Dezember 2026 und wendet auf das dort gespeicherte MARC das Mapping des Übergangsindex
an. Die Tabelle stellt das Ergebnis den Feldwerten im Datenindex gegenüber.

„Datensätze mit Wert" zählt die Datensätze, bei denen mindestens eines der beiden
Mappings einen Wert liefert. Ein einzelner Wert und eine Liste mit genau diesem Wert
gelten als gleich. Bei `genre` zählen nur die Angaben aus Feld 655. Die Spalte
„Unterschied" nennt die Abweichungen:

| Feld | Datensätze mit Wert | gleich | Unterschied |
|---|---|---|---|
| `title_short`, `title_sub` | 3.995, 1.371 | alle | |
| `title` | 3.995 | 2.624 | 1.371 mit Untertitel: Datenindex verbindet mit Leerzeichen, der Übergangsindex mit „ : " |
| `author` | 2.277 | 2.274 | 3 gleich bis auf die Form |
| `author2` | 1.431 | 1.407 | 15 gleich ohne Wiederholungen, 9 gleich bis auf die Form |
| `publisher` | 3.539 | 3.538 | 1 gleich ohne Wiederholungen |
| `publishDate` | 3.585 | 3.582 | 3-mal nennt der Datenindex ein weiteres Jahr |
| `edition` | 876 | alle | |
| `isbn` | 1.427 | 1.425 | 2 gleich ohne Wiederholungen |
| `topic` | 1.024 | 838 | 170 gleich ohne Wiederholungen, 16-mal enthält der Datenindex ein zusätzliches Schlagwort |
| `genre` aus 655 | 1.039 | 912 | 127 gleich ohne Wiederholungen |
| `geographic` | 289 | 234 | 55 gleich ohne Wiederholungen |
| `contents` | 84 | 83 | 1 gleich bis auf die Form |

### Import und Grenzen

#### Hinweise für den Import

- **Je Datensatz zählt der jüngste Stand.** Eine Löschmarkierung entfernt den Titel aus
  der Suche. Liefert die Schnittstelle später unter derselben OAI-Kennung wieder einen
  gültigen Datensatz, muss er wieder auffindbar sein. Am 16. Dezember 2026 waren im
  Abruf 338 zuvor gelöschte Datensätze wieder gültig. Ein Beispiel ist AK4356328. Die
  Schnittstelle meldete den Titel am 15. Juli 2025 als gelöscht und lieferte ihn am 9.
  Juni 2026 wieder. Nach einem vollständigen Import muss dieser Titel auffindbar sein.
- **Zuordnung der Löschmarkierungen.** Der Übergangsindex speichert die OAI-Kennung in
  `oai_identifier` und löscht darüber. Die Löschmarkierungen der Bibliothek enthalten
  zusätzlich den MARC-Datensatz mit der Katalognummer, im Abruf ohne Ausnahme. Der
  OAI-Standard sieht das nicht vor. Ob die Zuordnung in einem Feld des Index oder im
  Zustand des Imports liegt, ist eine Entscheidung der Umsetzung.
- **Parameter `complete=true`.** Der Abruf für den Übergangsindex verwendet ihn. Ohne
  ihn liefert die Schnittstelle einen Teil der Datensätze nicht aus. Von den Beispielen
  kommen das E-Book und die CD „Lilli Luck" nur mit dem Parameter, das Buch und die DVD
  auch ohne (geprüft am 29. Dezember 2026). Die Regel dahinter ist offen, siehe Frage
  10.
- **GND-Nummer ohne $2.** Siehe W4. Ohne die Regel für `(DE-588)` gehen viele
  Nummern verloren.
- **Gespeicherte Werte unverändert lassen.** Bib-Pods vergleicht Profilwerte
  buchstabengenau mit den gespeicherten Feldwerten, zum Beispiel für die Begründung
  einer Empfehlung. Für die Suche können Werte normalisiert werden, die gespeicherten
  Werte sollten aber unverändert bleiben.
- **Nach einem Neuaufbau des Index** erzeugt `npm run extract-value-sets` im Verzeichnis
  `bib-src` die Wertelisten für Genres, Sprachen, Medienarten und Altersgruppen neu.
  Dieser Schritt muss von Hand angestoßen werden.

#### Nicht gemappt

- **Felder aus dem MARC.** Nicht gemappt sind die Schlagwortfolgen (689, siehe Beispiel
  4), der Medientyp (337, im Beispiel 1 `audio`), die Klappentexte (520), die GND-Nummer
  des Werktitels (240$0, siehe W5), die Reihenverknüpfung in 800/830 $w (im Beispiel 4
  `(DE-M36)AK4382664`) und die Anmerkungen in 500 und 546 mit Angaben wie Untertiteln
  und der Sprache des Vorworts. Viele Felder 520 enthalten statt eines Textes einen Link
  zur Deutschen Nationalbibliothek (Beispiel 2, Buch).
- **Systematik.** Im Abruf kommen die Felder 082 und 084 nicht vor. Mehr zum Versuch mit
  Themenbereichen steht unter [Wertelisten und GND](#wertelisten-und-gnd).
- **Standort und Verfügbarkeit.** Der Export enthält 876$t, aber keine Angaben zu
  Standort oder aktueller Verfügbarkeit einzelner Exemplare. Im Gespräch am 9. Dezember
  2026 ging es sowohl um Bestandsangaben im Index als auch um die Möglichkeit, die
  aktuelle Verfügbarkeit direkt beim Bibliothekssystem abzufragen.
- **Anreicherung von außen.** Der Übergangsindex holt bei der Indexierung nichts aus dem
  Netz. Mit den GND-Adressen wäre das möglich, etwa für die Sachgruppe der GND zu einem
  Schlagwort. Ob das gewünscht ist, wäre im Fachkonzept zu entscheiden.

### Datenstand, Code und Datensätze

#### Datenstand

| Sicht | Was sie zeigt | Stand |
|---|---|---|
| MARC | Der Datensatz, wie ihn die OAI-Schnittstelle der Bibliothek liefert | abgerufen am 30. Dezember 2026 |
| Datenindex | Testsystem des MSB Datenindex bei it@M mit dem Schema „VuFind Bibliographic Index" 1.7 | Produktivdaten, eingespielt am 21. Dezember 2026, 1.324.918 Datensätze |
| Übergangsindex | Index von Bib-Pods auf dem MacMini | Produktivdaten, Vollimport am 30. Dezember 2026, 1.237.236 Datensätze |

Für die Häufigkeiten gelten diese Datenstände:

- Häufigkeiten ohne weitere Angabe sind am 30. Dezember 2026 im Übergangsindex gezählt,
  nach dem Vollimport vom selben Tag.
- Zahlen „im Abruf" sind über den ganzen OAI-Abruf mit Stand vom 16. Dezember 2026
  gezählt. Das sind 1.239.724 Datensätze, jeder in seinem letzten Stand und ohne die
  gelöschten. Vom 17. bis 29. Dezember 2026 meldete die Schnittstelle 2.739 Löschungen.
- Zahlen „aus der Stichprobe" stammen aus dem [Vergleich vom 30. Dezember
  2026](#vergleich-vom-30-dezember-2026).
- Zahlen „nach der Messung vom 26. November 2026" folgen dem damaligen Import des
  Übergangsindex.
- Die Stichprobe zu Feld 689 in Beispiel 4 stammt vom Juli 2026.

#### Wo was steht

| Was | Ort |
|---|---|
| Mapping von MARC auf den Index, alle Regeln | [shared.js](./shared.js), Funktion `mapRecord` |
| Regel für das Genre aus dem Untertitel | [derived-genre.js](./derived-genre.js) |
| Tests | [test/](./test/) |
| Messungen, Begründungen, Hinweise zum Abruf | [field-notes.md](./field-notes.md) |
| Abruf über OAI | [oai/](./oai/) |
| Welche Profilangabe welches Indexfeld abfragt | `bib-src/definitions/vocabulary.ttl` (`bp:linkedToIndex`) |
| Wertelisten für Medienarten, Altersgruppen, Genres, Sprachen | `bib-src/resources/`, erzeugt von `bib-src/scripts/extract-value-sets.js` |
| Abfragen des Plugins | `bib-src/src/catalogue.js`, `recommendations.js`, `assistant-source.js` |

#### Die Beispieldatensätze

Die Katalognummer führt zum Datensatz im Übergangsindex, die OAI-Kennung zum
MARC-Datensatz an der Schnittstelle der Bibliothek. Im Datenindex liefert `select?q=id:`
gefolgt von der Katalognummer den Datensatz.

| Katalognummer | Datensatz | OAI-Kennung |
|---|---|---|
| [AK4209888](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4209888) | Lilli Luck, CD | [`oai:muenchner-stadtbibliothek.de:b8ea901c-790a-4374-9719-b5242c8fa698`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:b8ea901c-790a-4374-9719-b5242c8fa698) |
| [AK4544464](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4544464) | 22 Bahnen, Druckschrift, 2. Auflage | [`oai:muenchner-stadtbibliothek.de:bd41e517-3748-4798-9885-03594a94535d`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:bd41e517-3748-4798-9885-03594a94535d) |
| [AK4648924](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4648924) | 22 Bahnen, Druckschrift, 6. Auflage | [`oai:muenchner-stadtbibliothek.de:f2e67337-2cf1-40fd-b0d8-010dfe5e91e0`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:f2e67337-2cf1-40fd-b0d8-010dfe5e91e0) |
| [AK4625129](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4625129) | 22 Bahnen, Druckschrift, 10. Auflage | [`oai:muenchner-stadtbibliothek.de:90bf5945-1e71-481c-8935-e9696be371e5`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:90bf5945-1e71-481c-8935-e9696be371e5) |
| [AK4560236](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4560236) | 22 Bahnen, E-Book | [`oai:muenchner-stadtbibliothek.de:5ba229dd-71fb-4a66-b8f6-8f4ec4bee65f`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:5ba229dd-71fb-4a66-b8f6-8f4ec4bee65f) |
| [AK4569390](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4569390) | 22 Bahnen, E-Audio | [`oai:muenchner-stadtbibliothek.de:1265a348-0c23-4115-b278-c8ce58d1bd27`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:1265a348-0c23-4115-b278-c8ce58d1bd27) |
| [AK4657188](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4657188) | 22 Bahnen, DVD-Video | [`oai:muenchner-stadtbibliothek.de:3d89c3bf-667a-4e47-8c3e-6773af1081dd`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:3d89c3bf-667a-4e47-8c3e-6773af1081dd) |
| [AK4657191](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4657191) | 22 Bahnen, Blu-Ray | [`oai:muenchner-stadtbibliothek.de:07e3735e-469d-4656-8c48-37fce474d733`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:07e3735e-469d-4656-8c48-37fce474d733) |
| [AK10284](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK10284) | Verbrechen und Strafe, Druckschrift | [`oai:muenchner-stadtbibliothek.de:d99227b4-1cf9-48ee-a5c3-0d26c7d8aec6`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:d99227b4-1cf9-48ee-a5c3-0d26c7d8aec6) |
| [AK49493](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK49493) | Schuld und Sühne, Druckschrift | [`oai:muenchner-stadtbibliothek.de:9412448a-4e67-41e4-83db-80da7b35d383`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:9412448a-4e67-41e4-83db-80da7b35d383) |
| [AK4547256](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4547256) | Im Westen nichts Neues, DVD-Video | [`oai:muenchner-stadtbibliothek.de:cb9ebd7a-34be-4ea7-8057-9707c2b9991c`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:cb9ebd7a-34be-4ea7-8057-9707c2b9991c) |
| [AK4376485](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4376485) | Endlich Feierabend - München, Druckschrift | [`oai:muenchner-stadtbibliothek.de:2a17d1ec-718a-42db-bd46-85a8f6c0aa50`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:2a17d1ec-718a-42db-bd46-85a8f6c0aa50) |
| [AK4555534](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4555534) | Werke für Orgel, Noten | [`oai:muenchner-stadtbibliothek.de:e34b49d2-bf6c-4fc2-b610-ac50271c4838`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:e34b49d2-bf6c-4fc2-b610-ac50271c4838) |
| [AK36350](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK36350) | Gasteiner Tal, Druckschrift | [`oai:muenchner-stadtbibliothek.de:f2694aa4-92ac-42af-ae83-8ed7cf0f2358`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:f2694aa4-92ac-42af-ae83-8ed7cf0f2358) |
| [AK4663251](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4663251) | Die Schule der magischen Tiere 02, E-Audio | [`oai:muenchner-stadtbibliothek.de:a1182ee0-2a1e-4d9b-86e4-59f79401e98f`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:a1182ee0-2a1e-4d9b-86e4-59f79401e98f) |
| [AK4671414](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4671414) | Die Schule der magischen Tiere Neuausgabe 2, E-Audio | [`oai:muenchner-stadtbibliothek.de:2ec60d76-cfc7-4cab-9258-ded314f24f5a`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:2ec60d76-cfc7-4cab-9258-ded314f24f5a) |
| [AK4036779](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4036779) | Bibliotheksverzeichnis 2014, Medienkombination mit drei Trägertypen | [`oai:muenchner-stadtbibliothek.de:a58071f1-2b70-4554-b52c-862cb8910cc2`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:a58071f1-2b70-4554-b52c-862cb8910cc2) |
| [AK4244539](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4244539) | Praxisbuch Phonetik, Druckschrift mit „ab A1" | [`oai:muenchner-stadtbibliothek.de:3474ea5a-dd07-4c68-8597-1647637723ba`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:3474ea5a-dd07-4c68-8597-1647637723ba) |
| [AK4271721](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4271721) | Ailos Reise, Blu-Ray mit GND-Nummer am Genre | [`oai:muenchner-stadtbibliothek.de:1c246a5a-c646-4d42-8601-7c95679d82ae`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:1c246a5a-c646-4d42-8601-7c95679d82ae) |
| [AK3963562](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK3963562) | Bibi und Tina, DVD-Video mit zwei Altersangaben | [`oai:muenchner-stadtbibliothek.de:a6da69b7-c1d9-40ef-993e-0efb69086dbf`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:a6da69b7-c1d9-40ef-993e-0efb69086dbf) |
| [AK4063452](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4063452) | Unschuld, MP3-CD | [`oai:muenchner-stadtbibliothek.de:8f9bab4d-a603-4f00-bb65-c4e9f014ae74`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:8f9bab4d-a603-4f00-bb65-c4e9f014ae74) |
| [AK4576050](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4576050) | Nils Holgersson, CD mit zwei Inhaltstypen | [`oai:muenchner-stadtbibliothek.de:34b5aa68-ee72-4d40-91b8-3bd6d4565863`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:34b5aa68-ee72-4d40-91b8-3bd6d4565863) |
| [AK4612904](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4612904) | Windstärke 17, E-Book | [`oai:muenchner-stadtbibliothek.de:0e680297-d3fc-49dd-b208-84c7f6a120ee`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:0e680297-d3fc-49dd-b208-84c7f6a120ee) |
| [AK4201320](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4201320) | Literatur und Sprache um 1900, Druckschrift mit Trennzeichen im Titel | [`oai:muenchner-stadtbibliothek.de:29d01d04-7827-4b5b-b2e2-76ed9d2166dd`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:29d01d04-7827-4b5b-b2e2-76ed9d2166dd) |
| [AK4197650](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4197650) | Cavallo, ePaper mit Link der Form `versionInfoList,` | [`oai:muenchner-stadtbibliothek.de:b76511c6-791b-4682-b19c-2c6011daeb8e`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:b76511c6-791b-4682-b19c-2c6011daeb8e) |
| [AK4615827](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4615827) | 101 Wichtel, E-Audio mit abgeschnittenem Link | [`oai:muenchner-stadtbibliothek.de:9ed7e454-d8c5-42ea-aca4-78921175cecb`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:9ed7e454-d8c5-42ea-aca4-78921175cecb) |
| [AK4222093](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4222093) | Würde, E-Audio der Onleihe | [`oai:muenchner-stadtbibliothek.de:fac9dfac-aa71-4700-8c38-afbbd14f2eea`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:fac9dfac-aa71-4700-8c38-afbbd14f2eea) |
| [AK4685378](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4685378) | The Adventures of Amina al-Sirafi, E-Book von OverDrive | [`oai:muenchner-stadtbibliothek.de:fe733039-852d-4747-b521-f0d4d0abb37a`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:fe733039-852d-4747-b521-f0d4d0abb37a) |
| [AK7280](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK7280) | dtv, Datensatz einer Reihe mit dem höchsten Wert in 876$t | [`oai:muenchner-stadtbibliothek.de:80b99208-e367-4f61-b2ec-3f896f033099`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:80b99208-e367-4f61-b2ec-3f896f033099) |
| [AK4356328](https://bib-pods.ngrok.dev/solr/interim-index/select?q=id:AK4356328) | An die Arbeit!, Druckschrift, gelöscht und wieder geliefert | [`oai:muenchner-stadtbibliothek.de:00277a46-b411-4fbb-b47a-f89c14fa5621`](https://data-bib.muenchen.de/oai-pmh?verb=GetRecord&metadataPrefix=marc_xml&complete=true&identifier=oai:muenchner-stadtbibliothek.de:00277a46-b411-4fbb-b47a-f89c14fa5621) |
