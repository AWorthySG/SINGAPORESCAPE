package com.aworthy.adventure;

import java.util.Objects;

/** Plain Java regression cases for entry from Android links and Share. */
public final class LaunchTest {
    private static void expect(Object expected, Object actual) {
        if (!Objects.equals(expected, actual)) throw new AssertionError(actual);
    }

    public static void main(String[] args) {
        final String room = "https://adventure.a-worthy.com/#duel=QW4A2Z7H";
        expect(room, Launch.fromLink(room));
        expect("#duel=QW4A2Z7H", Launch.fragment(room));
        expect("#arena", Launch.fragment(Launch.ARENA));
        expect(null, Launch.fragment(Launch.HOME));
        expect(room, Launch.fromShare("Join my match in the Live Arena.\n" + room));
        expect(null, Launch.fromShare("https://example.net/?" + room));
        expect(null, Launch.fromShare(room + "&token=foo"));
        expect(null, Launch.fromLink(Launch.HOME + "#duel=O1IIQWAZ"));
        expect(null, Launch.fromLink(Launch.HOME + "#transfer=ignore"));
        expect(null, Launch.fromLink(room + "';alert(1)"));
        expect(null, Launch.fromLink(Launch.ARENA + "&redirect=https://example.net/"));
        expect(true, Launch.gamePage(Launch.HOME + "index.html"));
        expect(true, Launch.gamePage(Launch.ARENA));
        expect(false, Launch.gamePage(Launch.HOME + "api/auth"));
        expect(false, Launch.gamePage("http://adventure.a-worthy.com/"));
        expect(false, Launch.gamePage("https://adventure.a-worthy.com.example.net/"));
        expect(false, Launch.gamePage("https://adventure.a-worthy.com@example.net/"));
        expect(false, Launch.gamePage("file:///data/local/"));
    }
}
