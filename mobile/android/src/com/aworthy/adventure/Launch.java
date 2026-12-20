package com.aworthy.adventure;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** A link can open a screen in the game. It can never choose a different site. */
final class Launch {
    static final String HOME = "https://adventure.a-worthy.com/";
    static final String ARENA = HOME + "?open=arena";
    private static final Pattern DUEL = Pattern.compile(Pattern.quote(HOME) + "#duel=([A-HJ-NP-Z2-9]{8})");
    private static final Pattern INVITE = Pattern.compile("(?:^|\\s)(" + DUEL.pattern() + ")(?=\\s|$)");

    static String fromShare(String text) {
        if (text == null || text.length() > 2048) return null;
        Matcher invite = INVITE.matcher(text);
        return invite.find() ? invite.group(1) : null;
    }

    static String fromLink(String url) {
        if (HOME.equals(url) || ARENA.equals(url)) return url;
        return url != null && DUEL.matcher(url).matches() ? url : null;
    }

    static String fragment(String link) {
        if (ARENA.equals(link)) return "#arena";
        return fromLink(link) == null || HOME.equals(link) ? null : link.substring(HOME.length());
    }

    static boolean gamePage(String url) {
        if (url == null || !url.startsWith(HOME)) return false;
        String path = url.substring(HOME.length()).split("[?#]", 2)[0];
        return path.isEmpty() || "index.html".equals(path);
    }

    private Launch() {}
}
