# Automation testing cu Java: Selenium + REST Assured

Aceleași verificări ca în `qa/playwright`, scrise cu stack-ul Java cerut cel mai des în anunțurile de QA: **Selenium WebDriver 4, JUnit 5, REST Assured, AssertJ, Maven**.

```
pom.xml
src/test/java/ro/lauraandreea/qa/
  pages/LeadScoringPage.java      Page Object (selectorii și acțiunile)
  web/LeadScoringTest.java        teste Selenium pentru Lead Scoring Studio
  api/ProjectsApiTest.java        teste REST Assured pentru projects.json
  support/StaticServer.java       serverul de fișiere din JDK, pentru rulare locală
  support/Browser.java            Chrome headless
src/test/resources/fixtures/      fișierele CSV/JSON pentru import
```

## Rulare

Ai nevoie de Java 21, Maven și Chrome. Selenium Manager descarcă singur driverul potrivit.

```bash
cd qa/java
mvn test                                    # toate testele, fără bug-urile cunoscute
mvn test -Dtest=ProjectsApiTest             # doar API
mvn test -Dgroups=known-bug                 # doar testele pentru bug-urile cunoscute (pică)
mvn test -Dheaded=true                      # vezi browserul
mvn test -DbaseUrl=https://laurandreea10.github.io/codepen-portfolio/   # pe site-ul publicat
```

## Bug-uri cunoscute

JUnit nu are un echivalent pentru `test.fail()` din Playwright. Testele care descriu comportamentul corect pentru un bug nereparat poartă tag-ul `known-bug` și sunt excluse din rularea implicită (`excludedGroups` în `pom.xml`). Când repari bug-ul, scoți tag-ul și testul intră în suita normală.

**Autor:** Laura Andreea
