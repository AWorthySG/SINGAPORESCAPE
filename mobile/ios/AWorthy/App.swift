import UIKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {}

// A route only opens a view. The site still handles login, save selection
// and the player's decision to join. Never pass the sender's URL to WebKit.
enum GameRoute {
    static let home = URL(string: "https://adventure.a-worthy.com/")!
    case arena
    case duel(String)

    init?(url: URL) {
        let raw = url.absoluteString
        if raw == "aworthy-adventure://arena" || raw == Self.home.absoluteString + "?open=arena" {
            self = .arena
            return
        }
        let prefixes = ["aworthy-adventure://duel/", Self.home.absoluteString + "#duel="]
        guard let prefix = prefixes.first(where: { raw.hasPrefix($0) }) else { return nil }
        let code = raw.dropFirst(prefix.count)
        let allowed = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789".utf8
        guard code.utf8.count == 8, code.utf8.allSatisfy({ allowed.contains($0) }) else { return nil }
        self = .duel(String(code))
    }

    var fragment: String {
        switch self {
        case .arena: return "arena"
        case .duel(let code): return "duel=" + code
        }
    }
}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    private let game = GameViewController()

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession,
               options connectionOptions: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        if let url = connectionOptions.urlContexts.first?.url {
            open(url)
        } else if let url = connectionOptions.userActivities.first?.webpageURL {
            open(url)
        } else if connectionOptions.shortcutItem?.type == "openArena" {
            game.open(.arena)
        }
        let window = UIWindow(windowScene: scene)
        window.rootViewController = game
        self.window = window
        window.makeKeyAndVisible()
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        if let url = URLContexts.first?.url { open(url) }
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        if let url = userActivity.webpageURL { open(url) }
    }

    func windowScene(_ windowScene: UIWindowScene, performActionFor shortcutItem: UIApplicationShortcutItem,
                     completionHandler: @escaping (Bool) -> Void) {
        guard shortcutItem.type == "openArena" else { return completionHandler(false) }
        game.open(.arena)
        completionHandler(true)
    }

    private func open(_ url: URL) {
        if let route = GameRoute(url: url) { game.open(route) }
    }
}
