package ro.lauraandreea.qa.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.Keys;
import org.openqa.selenium.TimeoutException;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.nio.file.Path;
import java.time.Duration;
import java.util.List;

/**
 * Page Object pentru Lead Scoring Studio: aceleași acțiuni ca în qa/playwright/pages/LeadScoringPage.ts.
 * Testele vorbesc în limbajul aplicației; selectorii stau doar aici.
 */
public class LeadScoringPage {
    private final WebDriver driver;
    private final WebDriverWait wait;

    private static final By ROWS = By.cssSelector("#tbody tr");
    private static final By LEADS_KPI = By.id("kLeads");
    private static final By TABLE_NOTE = By.id("tableNote");
    private static final By IO_MESSAGE = By.id("ioMsg");
    private static final By SEARCH = By.id("q");
    private static final By DETAIL = By.id("detail");

    public LeadScoringPage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(5));
    }

    public LeadScoringPage open(String baseUrl) {
        driver.get(baseUrl + "lead-scoring-studio/");
        // memoria browserului goală la fiecare test, ca să pornim mereu de la datele demo,
        // și limba fixată pe română (altfel aplicația o alege după limba browserului)
        ((JavascriptExecutor) driver).executeScript(
                "localStorage.clear(); localStorage.setItem('lead-scoring-studio-v1-lang', JSON.stringify('ro'))");
        driver.navigate().refresh();
        wait.until(ExpectedConditions.numberOfElementsToBeMoreThan(ROWS, 0));
        return this;
    }

    public int leadCount() { return Integer.parseInt(driver.findElement(LEADS_KPI).getText().trim()); }

    public List<WebElement> rows() { return driver.findElements(ROWS); }

    public String tableNote() { return driver.findElement(TABLE_NOTE).getText(); }

    public String ioMessage() { return driver.findElement(IO_MESSAGE).getText(); }

    public int sliderValue(String id) { return Integer.parseInt(driver.findElement(By.id(id)).getAttribute("value")); }

    /** Pentru input[type=range] nu merge sendKeys cu o valoare: o setăm din JS și declanșăm evenimentele. */
    public void setSlider(String id, int value) {
        ((JavascriptExecutor) driver).executeScript(
                "const el = document.getElementById(arguments[0]); el.value = arguments[1];"
                        + "el.dispatchEvent(new Event('input', {bubbles: true}));"
                        + "el.dispatchEvent(new Event('change', {bubbles: true}));",
                id, String.valueOf(value));
    }

    public void filterStage(String stage) {
        driver.findElement(By.cssSelector("#stageFilter [data-stage='" + stage + "']")).click();
    }

    public List<String> stagesShown() {
        return driver.findElements(By.cssSelector("#tbody .stage")).stream().map(WebElement::getText).toList();
    }

    public void search(String text) {
        WebElement box = driver.findElement(SEARCH);
        box.clear();
        box.sendKeys(text);
    }

    /** Inputul de fișier e ascuns (display:none); Selenium cere un element vizibil, așa că îl arătăm întâi. */
    public void importFile(Path file) {
        ((JavascriptExecutor) driver).executeScript("document.getElementById('impFile').classList.remove('hidden')");
        driver.findElement(By.id("impFile")).sendKeys(file.toAbsolutePath().toString());
        // din v1.1.0, importul peste lead-uri existente cere confirmare (confirm()); o acceptăm dacă apare
        try {
            new WebDriverWait(driver, Duration.ofSeconds(1)).until(ExpectedConditions.alertIsPresent()).accept();
        } catch (TimeoutException noDialog) {
            // versiunea fără confirmare sau un fișier respins înainte de întrebare
        }
        wait.until(d -> !ioMessage().isBlank());
    }

    public WebElement focusFirstRow() {
        WebElement row = rows().get(0);
        ((JavascriptExecutor) driver).executeScript("arguments[0].focus()", row);
        return row;
    }

    public void pressOnFocused(Keys key) { driver.switchTo().activeElement().sendKeys(key); }

    public boolean detailOpen() { return driver.findElement(DETAIL).getAttribute("open") != null; }

    public WebElement focused() { return driver.switchTo().activeElement(); }

    public long horizontalOverflow() {
        Object v = ((JavascriptExecutor) driver).executeScript(
                "return document.documentElement.scrollWidth - document.documentElement.clientWidth");
        return ((Number) v).longValue();
    }

    public WebDriverWait waitFor() { return wait; }
}
