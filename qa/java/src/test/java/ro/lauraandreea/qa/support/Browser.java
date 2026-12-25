package ro.lauraandreea.qa.support;

import org.openqa.selenium.Dimension;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;

/** Chrome fără fereastră. Selenium Manager găsește singur Chrome și driverul potrivit. */
public final class Browser {
    private Browser() {}

    public static WebDriver chrome(int width, int height) {
        ChromeOptions options = new ChromeOptions();
        if (!Boolean.getBoolean("headed")) options.addArguments("--headless=new");
        options.addArguments("--no-sandbox", "--disable-dev-shm-usage", "--lang=ro-RO");
        WebDriver driver = new ChromeDriver(options);
        driver.manage().window().setSize(new Dimension(width, height));
        return driver;
    }
}
