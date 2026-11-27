import UIKit
import AVFoundation
import Capacitor

@objc(NativeIosAudioPlugin)
public class NativeIosAudioPlugin: CAPPlugin, CAPBridgedPlugin, AVSpeechSynthesizerDelegate {
    public let identifier = "NativeIosAudioPlugin"
    public let jsName = "NativeIosAudio"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "configureAudioSession", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "speak", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stopSpeaking", returnType: CAPPluginReturnPromise)
    ]

    private let synthesizer = AVSpeechSynthesizer()
    private var pendingSpeakCall: CAPPluginCall?
    private var observerRegistered = false

    public override func load() {
        synthesizer.delegate = self
        registerRouteChangeObserver()
        applySpeakerAudioSession()
    }

    private func registerRouteChangeObserver() {
        guard !observerRegistered else { return }
        observerRegistered = true
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(handleRouteChange),
            name: AVAudioSession.routeChangeNotification,
            object: nil
        )
    }

    @objc private func handleRouteChange(_ notification: Notification) {
        let session = AVAudioSession.sharedInstance()
        let outputs = session.currentRoute.outputs
        let hasExternalHeadphones = outputs.contains {
            $0.portType == .headphones ||
            $0.portType == .bluetoothA2DP ||
            $0.portType == .bluetoothHFP ||
            $0.portType == .bluetoothLE
        }
        if !hasExternalHeadphones {
            try? session.overrideOutputAudioPort(.speaker)
        }
    }

    @discardableResult
    private func applySpeakerAudioSession() -> Bool {
        let session = AVAudioSession.sharedInstance()
        do {
            try session.setCategory(
                .playAndRecord,
                mode: .default,
                options: [.defaultToSpeaker, .allowBluetooth, .mixWithOthers]
            )
            try session.setActive(true)
            let outputs = session.currentRoute.outputs
            let hasExternalHeadphones = outputs.contains {
                $0.portType == .headphones ||
                $0.portType == .bluetoothA2DP ||
                $0.portType == .bluetoothHFP ||
                $0.portType == .bluetoothLE
            }
            if !hasExternalHeadphones {
                try session.overrideOutputAudioPort(.speaker)
            }
            return true
        } catch {
            return false
        }
    }

    @objc public func configureAudioSession(_ call: CAPPluginCall) {
        let ok = applySpeakerAudioSession()
        call.resolve(["active": ok])
    }

    @objc public func speak(_ call: CAPPluginCall) {
        let text = call.getString("text") ?? ""
        if text.isEmpty {
            call.resolve(["spoken": false])
            return
        }

        applySpeakerAudioSession()

        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            if self.synthesizer.isSpeaking {
                self.synthesizer.stopSpeaking(at: .immediate)
            }
            self.pendingSpeakCall?.resolve(["spoken": false])
            self.pendingSpeakCall = call

            let lang = call.getString("lang") ?? "vi-VN"
            let utterance = AVSpeechUtterance(string: text)
            if let voice = AVSpeechSynthesisVoice(language: lang)
                ?? AVSpeechSynthesisVoice.speechVoices().first(where: { $0.language.lowercased().hasPrefix("vi") }) {
                utterance.voice = voice
            }
            utterance.pitchMultiplier = Float(call.getDouble("pitch") ?? 1.32)
            utterance.rate = Float(call.getDouble("rate") ?? 0.5)
            utterance.volume = 1.0
            self.synthesizer.speak(utterance)
        }
    }

    @objc public func stopSpeaking(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            self?.synthesizer.stopSpeaking(at: .immediate)
            self?.pendingSpeakCall?.resolve(["spoken": false])
            self?.pendingSpeakCall = nil
            call.resolve()
        }
    }

    public func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) {
        pendingSpeakCall?.resolve(["spoken": true])
        pendingSpeakCall = nil
    }

    public func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didCancel utterance: AVSpeechUtterance) {
        pendingSpeakCall?.resolve(["spoken": false])
        pendingSpeakCall = nil
    }
}

class TalkingCatViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(NativeIosAudioPlugin())
    }
}

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = TalkingCatViewController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}
