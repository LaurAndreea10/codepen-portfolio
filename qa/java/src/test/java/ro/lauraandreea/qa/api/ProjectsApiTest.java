package ro.lauraandreea.qa.api;

import io.restassured.RestAssured;
import io.restassured.response.Response;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ro.lauraandreea.qa.support.StaticServer;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

import static io.restassured.RestAssured.given;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.greaterThan;

/** projects.json tratat ca un API: aceleași verificări ca în qa/playwright/tests/api. */
@DisplayName("API projects.json (REST Assured)")
class ProjectsApiTest {
    private static final String SITE = "https://laurandreea10.github.io/codepen-portfolio/";
    private static final List<String> CATEGORIES = List.of("game", "utility", "challenge", "tools", "ui");

    @BeforeAll
    static void setUp() {
        RestAssured.baseURI = StaticServer.baseUrl();
        RestAssured.enableLoggingOfRequestAndResponseIfValidationFails();
    }

    private static List<Map<String, Object>> projects() {
        return given().get("projects.json").then().statusCode(200).extract().jsonPath().getList("$");
    }

    @Test
    @DisplayName("GET projects.json răspunde 200 cu JSON")
    void returnsJson() {
        given()
            .when().get("projects.json")
            .then()
            .statusCode(200)
            .contentType(containsString("application/json"))
            .body("size()", greaterThan(50));
    }

    @Test
    @DisplayName("fiecare proiect are câmpurile obligatorii, în RO și EN")
    @SuppressWarnings("unchecked")
    void requiredFields() {
        for (Map<String, Object> p : projects()) {
            String id = String.valueOf(p.get("id"));
            assertThat(p.get("id")).as("id, proiectul %s", id).isInstanceOf(Integer.class);
            assertThat((String) p.get("url")).as("url, proiectul %s", id).startsWith("https://");
            assertThat(CATEGORIES).as("categoria, proiectul %s", id).contains((String) p.get("category"));
            Map<String, String> title = (Map<String, String>) p.get("title");
            Map<String, String> description = (Map<String, String>) p.get("description");
            assertThat(title).as("titlul, proiectul %s", id).containsKeys("ro", "en");
            assertThat(description).as("descrierea, proiectul %s", id).containsKeys("ro", "en");
            assertThat(title.get("ro")).as("titlul RO, proiectul %s", id).isNotBlank();
        }
    }

    @Test
    @DisplayName("id-urile și slug-urile sunt unice")
    void uniqueIdsAndSlugs() {
        List<Map<String, Object>> all = projects();
        Set<Object> ids = new HashSet<>();
        Set<Object> slugs = new HashSet<>();
        for (Map<String, Object> p : all) {
            assertThat(ids.add(p.get("id"))).as("id duplicat: %s", p.get("id")).isTrue();
            Object slug = p.get("slug");
            if (slug != null) assertThat(slugs.add(slug)).as("slug duplicat: %s", slug).isTrue();
        }
    }

    @Test
    @DisplayName("fiecare pagină internă răspunde 200")
    void internalPagesRespond() {
        List<String> failures = projects().stream()
                .map(p -> (String) p.get("url"))
                .filter(Objects::nonNull)
                .filter(u -> u.startsWith(SITE))
                .map(u -> u.substring(SITE.length()).split("#")[0])
                .filter(path -> {
                    Response r = given().get(path.isEmpty() ? "./" : path);
                    return r.statusCode() != 200;
                })
                .toList();
        assertThat(failures).isEmpty();
    }

    @Test
    @DisplayName("o resursă inexistentă răspunde 404")
    void missingResourceIs404() {
        given().get("nu-exista-pagina-asta-12345/").then().statusCode(404);
    }
}
