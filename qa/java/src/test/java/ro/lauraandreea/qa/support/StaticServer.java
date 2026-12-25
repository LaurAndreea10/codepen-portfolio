package ro.lauraandreea.qa.support;

import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.SimpleFileServer;

import java.net.InetSocketAddress;
import java.nio.file.Path;

/**
 * Servește rădăcina repo-ului local, cu serverul de fișiere inclus în JDK (fără dependențe).
 * Cu -DbaseUrl=https://laurandreea10.github.io/codepen-portfolio/ testele rulează pe site-ul publicat.
 */
public final class StaticServer {
    private static HttpServer server;
    private static String baseUrl;

    private StaticServer() {}

    public static synchronized String baseUrl() {
        if (baseUrl != null) return baseUrl;
        String external = System.getProperty("baseUrl");
        if (external != null && !external.isBlank()) {
            baseUrl = external.endsWith("/") ? external : external + "/";
            return baseUrl;
        }
        Path root = Path.of(System.getProperty("user.dir")).resolve("../..").toAbsolutePath().normalize();
        server = SimpleFileServer.createFileServer(
                new InetSocketAddress("127.0.0.1", 0), root, SimpleFileServer.OutputLevel.NONE);
        server.start();
        Runtime.getRuntime().addShutdownHook(new Thread(() -> server.stop(0)));
        baseUrl = "http://127.0.0.1:" + server.getAddress().getPort() + "/";
        return baseUrl;
    }
}
