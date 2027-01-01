package ro.lauraandreea.qa.web;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.Keys;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import ro.lauraandreea.qa.pages.LeadScoringPage;
import ro.lauraandreea.qa.support.Browser;
import ro.lauraandreea.qa.support.StaticServer;

import java.net.URISyntaxException;
import java.nio.file.Path;
import java.util.Objects;

import static org.assertj.core.api.Assertions.assertThat;

/** ID-urile TC-xx și BUG-xx sunt aceleași ca în foaia de testare manuală și în testele Playwright. */
@DisplayName("Lead Scoring Studio (Selenium)")
class LeadScoringTest {
    private WebDriver driver;
    private LeadScoringPage app;

    @BeforeEach
    void open() {
        driver = Browser.chrome(1280, 900);
        app = new LeadScoringPage(driver).open(StaticServer.baseUrl());
    }

    @AfterEach
    void close() {
        if (driver != null) driver.quit();
    }

    static Path fixture(String name) {
        try {
            return Path.of(Objects.requireNonNull(LeadScoringTest.class.getResource("/fixtures/" + name)).toURI());
        } catch (URISyntaxException e) {
            throw new IllegalStateException(e);
        }
    }

    @Test
    @DisplayName("TC-01 pornește cu 64 de lead-uri și pragurile 30 / 50")
    void startsWithDemoData() {
        assertThat(app.leadCount()).isEqualTo(64);
        assertThat(app.rows()).hasSize(64);
        assertThat(app.sliderValue("mqlT")).isEqualTo(30);
        assertThat(app.sliderValue("sqlT")).isEqualTo(50);
        assertThat(app.tableNote()).isEqualTo("64 din 64 lead-uri afișate.");
    }

    @Test
    @DisplayName("TC-02 pragul MQL rămâne sub pragul SQL")
    void mqlStaysBelowSql() {
        app.setSlider("mqlT", 90);
        app.setSlider("sqlT", 20);
        assertThat(app.sliderValue("mqlT")).isLessThan(20);
    }

    @Test
    @DisplayName("Filtrul SQL arată doar lead-uri SQL")
    void sqlFilter() {
        app.filterStage("SQL");
        assertThat(app.stagesShown()).isNotEmpty().containsOnly("SQL");
        assertThat(app.tableNote()).startsWith(app.stagesShown().size() + " din 64");
    }

    @Test
    @DisplayName("TC-09 CSV cu „;”, BOM și ghilimele e citit corect")
    void importsEdgeCaseCsv() {
        app.importFile(fixture("edge-semicolon-bom.csv"));
        assertThat(app.ioMessage()).startsWith("Am importat 2 lead-uri.");
        assertThat(app.rows()).hasSize(2);
        assertThat(driver.findElement(By.id("tbody")).getText()).contains("Pop, Ana", "Firma \"X\"").doesNotContain("NaN");
    }

    @Test
    @DisplayName("TC-13 un JSON invalid arată eroare și păstrează datele")
    void invalidJsonKeepsData() {
        app.importFile(fixture("invalid.json"));
        assertThat(app.ioMessage()).isEqualTo("Fișierul nu are formatul așteptat.");
        assertThat(app.leadCount()).isEqualTo(64);
    }

    @Test
    @DisplayName("TC-14 Enter deschide detaliile, Esc le închide, focusul revine pe rând")
    void keyboardDialog() {
        WebElement row = app.focusFirstRow();
        app.pressOnFocused(Keys.ENTER);
        app.waitFor().until(d -> app.detailOpen());
        assertThat(app.focused().getAttribute("id")).isEqualTo("dClose");
        app.pressOnFocused(Keys.ESCAPE);
        app.waitFor().until(d -> !app.detailOpen());
        assertThat(app.focused()).isEqualTo(row);
    }

    @Test
    @DisplayName("TC-15 fără derulare orizontală la 390 px")
    void noHorizontalScrollOnMobile() {
        driver.manage().window().setSize(new org.openqa.selenium.Dimension(390, 844));
        driver.navigate().refresh();
        assertThat(app.horizontalOverflow()).isLessThanOrEqualTo(0);
    }

    // ---- Bug-uri cunoscute: descriu comportamentul corect, deci pică acum. Rulează cu -Dgroups=known-bug ----

    @Test
    @Tag("known-bug")
    @DisplayName("BUG-01 căutarea fără rezultat arată un mesaj în tabel")
    void emptySearchShowsMessage() {
        app.search("zzzz-nimic");
        app.waitFor().until(d -> app.rows().isEmpty());
        assertThat(driver.findElement(By.tagName("main")).getText()).containsIgnoringCase("niciun lead");
    }

    @Test
    @Tag("known-bug")
    @DisplayName("BUG-03 un CSV fără coloana name spune ce coloană lipsește")
    void missingColumnIsNamed() {
        app.importFile(fixture("no-name.csv"));
        assertThat(app.ioMessage()).contains("name");
    }
}
