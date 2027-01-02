import UIKit
import WebKit
import AVFAudio

final class GameViewController: UIViewController, WKNavigationDelegate, WKUIDelegate {
    private var browser: WKWebView?
    private var pending: GameRoute?
    private var ready = false
    private let overlay = UIView()
    private let message = UILabel()
    private let spinner = UIActivityIndicatorView(style: .medium)
    private let retry = UIButton(type: .system)

    override var prefersStatusBarHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { [.left, .bottom, .right] }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(named: "LaunchBackground")
        setupOverlay()
        // Honour the silent switch and let players keep their own music.
        try? AVAudioSession.sharedInstance().setCategory(.ambient)
        start()
    }

    // Limit network subresources as well as document navigation. The only
    // cross-origin service is the game's versioned real-time Arena.
    private static let networkRules = #"""
    [
      {"trigger":{"url-filter":"^https?://"},"action":{"type":"block"}},
      {"trigger":{"url-filter":"^wss?://"},"action":{"type":"block"}},
      {"trigger":{"url-filter":"^https://adventure\\.a-worthy\\.com/"},"action":{"type":"ignore-previous-rules"}},
      {"trigger":{"url-filter":"^https://singaporescape-duels\\.jeremylimguanfong\\.workers\\.dev/v3/version$"},"action":{"type":"ignore-previous-rules"}},
      {"trigger":{"url-filter":"^https://singaporescape-duels\\.jeremylimguanfong\\.workers\\.dev/ladder/top[?]"},"action":{"type":"ignore-previous-rules"}},
      {"trigger":{"url-filter":"^https://singaporescape-duels\\.jeremylimguanfong\\.workers\\.dev/v[23]$"},"action":{"type":"ignore-previous-rules"}},
      {"trigger":{"url-filter":"^https://singaporescape-island\\.jeremylimguanfong\\.workers\\.dev/v1$"},"action":{"type":"ignore-previous-rules"}},
      {"trigger":{"url-filter":"^wss://singaporescape-island\\.jeremylimguanfong\\.workers\\.dev/v1$"},"action":{"type":"ignore-previous-rules"}},
      {"trigger":{"url-filter":"^wss://singaporescape-duels\\.jeremylimguanfong\\.workers\\.dev/v[23]$"},"action":{"type":"ignore-previous-rules"}}
    ]
    """#

    @objc private func start() {
        ready = false
        overlay.isHidden = false
        retry.isHidden = true
        spinner.startAnimating()
        message.text = "Opening A-Worthy Adventure…"
        if browser != nil {
            loadGame()
            return
        }
        WKContentRuleListStore.default().compileContentRuleList(
            forIdentifier: "AWorthyNetwork",
            encodedContentRuleList: Self.networkRules
        ) { [weak self] rules, _ in
            guard let self else { return }
            guard let rules else {
                self.showRetry("Couldn’t prepare the secure game window. Please try again.")
                return
            }
            let config = WKWebViewConfiguration()
            config.limitsNavigationsToAppBoundDomains = true
            config.websiteDataStore = .default()
            config.applicationNameForUserAgent = "AWorthyApp/1 iOS"
            config.allowsInlineMediaPlayback = true
            config.mediaTypesRequiringUserActionForPlayback = []
            config.userContentController.add(rules)
            let web = WKWebView(frame: self.view.bounds, configuration: config)
            web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
            // The game's viewport-fit=cover and env(safe-area-inset-*) keep
            // the controls inside the notch while the artwork fills the edges.
            web.scrollView.contentInsetAdjustmentBehavior = .never
            web.scrollView.bounces = false
            web.allowsBackForwardNavigationGestures = false
            web.allowsLinkPreview = false
            web.isOpaque = false
            web.navigationDelegate = self
            web.uiDelegate = self
            self.view.insertSubview(web, belowSubview: self.overlay)
            self.browser = web
            self.loadGame()
        }
    }

    private func loadGame() {
        // Load the same URL for every session. A queued invitation can
        // arrive while WebKit is starting or the network is unavailable.
        browser?.load(URLRequest(url: GameRoute.home, timeoutInterval: 30))
    }

    func open(_ route: GameRoute) {
        pending = route
        deliverRoute()
    }

    private func deliverRoute() {
        // Practice and the gallery have no invitation handler. Keep the
        // invitation queued until the main game document has loaded.
        guard ready, let pending, let browser, let url = browser.url, Self.allows(url) else { return }
        if !Self.mainPaths.contains(url.path) {
            start()
            return
        }
        self.pending = nil
        // An explicit load can recreate the document, dropping the live
        // socket. Pass only the validated route as data to a fixed script.
        browser.callAsyncJavaScript("location.hash = route", arguments: ["route": pending.fragment],
                                    in: nil, contentWorld: .page, completionHandler: nil)
    }

    private static let mainPaths: Set<String> = ["", "/", "/index.html"]

    private static func allows(_ url: URL) -> Bool {
        guard let parts = URLComponents(url: url, resolvingAgainstBaseURL: false),
              parts.scheme == "https", parts.host == GameRoute.home.host,
              parts.user == nil, parts.password == nil, parts.port == nil else { return false }
        let path = parts.percentEncodedPath
        let fragment = parts.percentEncodedFragment ?? ""
        if mainPaths.contains(path) {
            guard ["", "open=arena", "view=2d", "view=3d"].contains(parts.percentEncodedQuery ?? "") else { return false }
            // The camera preference can coexist with a validated room code.
            return fragment.isEmpty || fragment == "arena" ||
                (fragment.hasPrefix("duel=") && URL(string: "#" + fragment, relativeTo: GameRoute.home)
                    .flatMap { GameRoute(url: $0.absoluteURL) } != nil)
        }
        // Cloudflare canonicalises index.html requests to a trailing slash.
        // These are the other two documents linked from the title screen.
        switch path {
        case "/preview-3d/", "/preview-3d/index.html":
            let options = parts.queryItems ?? []
            guard fragment.isEmpty, options.count <= 4 else { return false }
            return options.allSatisfy { item in
                guard let value = item.value else { return false }
                switch item.name {
                case "practice": return value == "1"
                case "graphics": return value == "software"
                case "path": return ["0", "1", "2"].contains(value)
                case "class": return value.range(of: "^[a-zA-Z0-9_-]{1,64}$", options: .regularExpression) != nil
                default: return false
                }
            }
        case "/gallery-3d/", "/gallery-3d/index.html":
            return parts.query == nil && (fragment.isEmpty || fragment == "match=arena" ||
                fragment == "match=party" || fragment.hasPrefix("piece="))
        default:
            return false
        }
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard action.targetFrame?.isMainFrame == true, action.request.httpMethod == "GET",
              let url = action.request.url, Self.allows(url) else { return decisionHandler(.cancel) }
        decisionHandler(.allow)
    }

    func webView(_ webView: WKWebView, decidePolicyFor response: WKNavigationResponse,
                 decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void) {
        guard response.isForMainFrame, let http = response.response as? HTTPURLResponse,
              let url = http.url, Self.allows(url), (200...299).contains(http.statusCode),
              http.mimeType == "text/html" else {
            decisionHandler(.cancel)
            if !ready { showRetry() }
            return
        }
        decisionHandler(.allow)
    }

    func webView(_ webView: WKWebView, didCommit navigation: WKNavigation!) {
        // Let the game's own sign-in and loading screen take over as soon
        // as the page starts drawing, even while large assets are in flight.
        ready = false
        spinner.stopAnimating()
        overlay.isHidden = true
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        ready = true
        deliverRoute()
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!,
                 withError error: Error) {
        if (error as NSError).code != NSURLErrorCancelled && !ready { showRetry() }
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        if (error as NSError).code != NSURLErrorCancelled { showRetry() }
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        showRetry("The game window closed. Reopen it to resume from your saved progress.")
    }

    // Keep destructive actions and PvP forfeits under the player's control.
    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage text: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        guard frame.isMainFrame, let url = webView.url, Self.allows(url),
              presentedViewController == nil,
              view.window?.windowScene?.activationState == .foregroundActive else {
            return completionHandler(false)
        }
        let box = UIAlertController(title: "A-Worthy Adventure", message: text, preferredStyle: .alert)
        box.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(false) })
        box.addAction(UIAlertAction(title: "Confirm", style: .default) { _ in completionHandler(true) })
        present(box, animated: true)
    }

    private func setupOverlay() {
        overlay.frame = view.bounds
        overlay.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        overlay.backgroundColor = view.backgroundColor
        view.addSubview(overlay)
        let icon = UIImageView(image: UIImage(named: "LaunchArtwork"))
        icon.clipsToBounds = true
        icon.layer.cornerRadius = 20
        spinner.color = .white
        message.textColor = .white
        message.font = .preferredFont(forTextStyle: .headline)
        message.adjustsFontForContentSizeCategory = true
        message.textAlignment = .center
        message.numberOfLines = 0
        retry.configuration = .filled()
        retry.configuration?.buttonSize = .large
        retry.setTitle("Try again", for: .normal)
        retry.tintColor = UIColor(red: 0.1, green: 0.47, blue: 0.39, alpha: 1)
        retry.addTarget(self, action: #selector(start), for: .touchUpInside)
        let stack = UIStackView(arrangedSubviews: [icon, message, spinner, retry])
        stack.axis = .vertical
        stack.alignment = .center
        stack.spacing = 16
        stack.translatesAutoresizingMaskIntoConstraints = false
        overlay.addSubview(stack)
        let safe = overlay.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            stack.centerXAnchor.constraint(equalTo: safe.centerXAnchor),
            stack.centerYAnchor.constraint(equalTo: safe.centerYAnchor),
            stack.widthAnchor.constraint(lessThanOrEqualToConstant: 360),
            stack.widthAnchor.constraint(lessThanOrEqualTo: safe.widthAnchor, constant: -32),
            icon.widthAnchor.constraint(equalToConstant: 92),
            icon.heightAnchor.constraint(equalTo: icon.widthAnchor)
        ])
    }

    private func showRetry(_ text: String = "Can’t reach A-Worthy Adventure. Check your connection, then try again.") {
        ready = false
        spinner.stopAnimating()
        message.text = text
        retry.isHidden = false
        overlay.isHidden = false
        UIAccessibility.post(notification: .screenChanged, argument: message)
    }
}
