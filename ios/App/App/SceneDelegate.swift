import UIKit
import AVFoundation
import Speech
import Security
import Capacitor

@objc(NativeIosAudioPlugin)
public class NativeIosAudioPlugin: CAPPlugin, CAPBridgedPlugin, AVSpeechSynthesizerDelegate {
    public let identifier = "NativeIosAudioPlugin"
    public let jsName = "NativeIosAudio"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "configureAudioSession", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "speak", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stopSpeaking", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "startVoiceSession", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stopVoiceSession", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setCatSpeaking", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "playMimicBuffer", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "discardMimicBuffer", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "saveBackupData", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "loadBackupData", returnType: CAPPluginReturnPromise)
    ]

    private let synthesizer = AVSpeechSynthesizer()
    private var pendingSpeakCall: CAPPluginCall?
    private var observerRegistered = false

    // Native Audio Engine for always-on Mic VAD + Pitch-shifted Mimic Playback
    private let audioEngine = AVAudioEngine()
    private let playerNode = AVAudioPlayerNode()
    private let pitchNode = AVAudioUnitTimePitch()
    private var engineConfigured = false
    private var tapInstalled = false

    private var isVoiceSessionActive = false
    private var isCatSpeaking = false
    private var isPlayingMimic = false
    private var isListening = false

    private var recordedBuffers: [AVAudioPCMBuffer] = []
    private var pendingUtteranceBuffers: [Int: [AVAudioPCMBuffer]] = [:]
    private var nextUtteranceId = 1
    private var speechStartTime: TimeInterval = 0
    private var silenceStartTime: TimeInterval = 0

    private let vadThreshold: Float = 0.020
    private let silenceDurationSec: TimeInterval = 0.42
    private let maxRecordDurationSec: TimeInterval = 8.0

    // Native Vietnamese Speech Recognition
    private let speechRecognizer = SFSpeechRecognizer(locale: Locale(identifier: "vi-VN"))
    private var recognitionRequest: SFSpeechAudioBufferRecognitionRequest?
    private var recognitionTask: SFSpeechRecognitionTask?
    private var latestTranscript = ""

    private var lipSyncTimer: Timer?
    private let audioQueue = DispatchQueue(label: "com.talkingcat.nativeaudio")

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
        enforceSpeakerIfNoHeadphones()
    }

    private func enforceSpeakerIfNoHeadphones() {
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
            enforceSpeakerIfNoHeadphones()
            return true
        } catch {
            return false
        }
    }

    @objc public func configureAudioSession(_ call: CAPPluginCall) {
        let ok = applySpeakerAudioSession()
        call.resolve(["active": ok])
    }

    // MARK: - Native Text-to-Speech

    @objc public func speak(_ call: CAPPluginCall) {
        let text = call.getString("text") ?? ""
        if text.isEmpty {
            call.resolve(["spoken": false])
            return
        }

        // Immediately lock mic BEFORE speaking to prevent capturing cat's own voice
        audioQueue.sync {
            self.isCatSpeaking = true
            self.isListening = false
            self.recordedBuffers.removeAll()
            self.pendingUtteranceBuffers.removeAll()
            self.stopSpeechRecognition()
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
            utterance.pitchMultiplier = Float(call.getDouble("pitch") ?? 1.65)
            utterance.rate = Float(call.getDouble("rate") ?? 0.52)
            utterance.volume = 1.0
            self.synthesizer.speak(utterance)
        }
    }

    @objc public func stopSpeaking(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            self?.synthesizer.stopSpeaking(at: .immediate)
            self?.pendingSpeakCall?.resolve(["spoken": false])
            self?.pendingSpeakCall = nil
            self?.audioQueue.asyncAfter(deadline: .now() + 0.5) { [weak self] in
                if self?.synthesizer.isSpeaking == false {
                    self?.isCatSpeaking = false
                }
            }
            call.resolve()
        }
    }

    public func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) {
        pendingSpeakCall?.resolve(["spoken": true])
        pendingSpeakCall = nil
        audioQueue.asyncAfter(deadline: .now() + 0.75) { [weak self] in
            guard let self = self else { return }
            if !self.synthesizer.isSpeaking {
                self.isCatSpeaking = false
            }
        }
    }

    public func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didCancel utterance: AVSpeechUtterance) {
        pendingSpeakCall?.resolve(["spoken": false])
        pendingSpeakCall = nil
        audioQueue.asyncAfter(deadline: .now() + 0.5) { [weak self] in
            guard let self = self else { return }
            if !self.synthesizer.isSpeaking {
                self.isCatSpeaking = false
            }
        }
    }

    // MARK: - Always-On Native Voice Session (Mic VAD + Mimic + Speech Recognition)

    @objc public func startVoiceSession(_ call: CAPPluginCall) {
        AVAudioSession.sharedInstance().requestRecordPermission { [weak self] micGranted in
            guard let self = self else { return }
            if !micGranted {
                call.resolve(["active": false, "reason": "mic_denied"])
                return
            }

            SFSpeechRecognizer.requestAuthorization { [weak self] _ in
                guard let self = self else { return }
                DispatchQueue.main.async {
                    let started = self.setupAndStartAudioEngine()
                    call.resolve(["active": started])
                }
            }
        }
    }

    @objc public func stopVoiceSession(_ call: CAPPluginCall) {
        audioQueue.async { [weak self] in
            guard let self = self else { return }
            self.isVoiceSessionActive = false
            self.isListening = false
            self.recordedBuffers.removeAll()
            self.stopSpeechRecognition()
            if self.tapInstalled {
                self.audioEngine.inputNode.removeTap(onBus: 0)
                self.tapInstalled = false
            }
            if self.audioEngine.isRunning {
                self.audioEngine.stop()
            }
            call.resolve()
        }
    }

    @objc public func setCatSpeaking(_ call: CAPPluginCall) {
        let speaking = call.getBool("speaking") ?? false
        audioQueue.async { [weak self] in
            guard let self = self else { return }
            if speaking {
                self.isCatSpeaking = true
                self.isListening = false
                self.recordedBuffers.removeAll()
                self.stopSpeechRecognition()
            } else {
                // Brief 400ms anti-echo buffer after cat finishes speaking
                self.audioQueue.asyncAfter(deadline: .now() + 0.4) { [weak self] in
                    self?.isCatSpeaking = false
                }
            }
            call.resolve()
        }
    }

    private func setupAndStartAudioEngine() -> Bool {
        applySpeakerAudioSession()

        let inputNode = audioEngine.inputNode
        let inputFormat = inputNode.outputFormat(forBus: 0)
        guard inputFormat.sampleRate > 0 && inputFormat.channelCount > 0 else {
            return false
        }

        if !engineConfigured {
            audioEngine.attach(playerNode)
            audioEngine.attach(pitchNode)
            pitchNode.pitch = 680   // Cute baby/toddler Talking Cat voice (+6.8 semitones)
            pitchNode.rate = 1.15   // Cheerful toddler cadence
            audioEngine.connect(playerNode, to: pitchNode, format: inputFormat)
            audioEngine.connect(pitchNode, to: audioEngine.mainMixerNode, format: inputFormat)
            engineConfigured = true
        }

        if !tapInstalled {
            inputNode.installTap(onBus: 0, bufferSize: 2048, format: inputFormat) { [weak self] buffer, _ in
                self?.processIncomingAudio(buffer: buffer, format: inputFormat)
            }
            tapInstalled = true
        }

        if !audioEngine.isRunning {
            do {
                audioEngine.prepare()
                try audioEngine.start()
            } catch {
                return false
            }
        }

        isVoiceSessionActive = true
        enforceSpeakerIfNoHeadphones()
        return true
    }

    private func startSpeechRecognition() {
        stopSpeechRecognition()
        guard let recognizer = speechRecognizer, recognizer.isAvailable else { return }

        latestTranscript = ""
        let request = SFSpeechAudioBufferRecognitionRequest()
        request.shouldReportPartialResults = true
        recognitionRequest = request

        recognitionTask = recognizer.recognitionTask(with: request) { [weak self] result, error in
            guard let self = self else { return }
            if let result = result {
                self.latestTranscript = result.bestTranscription.formattedString.trimmingCharacters(in: .whitespacesAndNewlines)
            }
            if error != nil || (result?.isFinal ?? false) {
                self.recognitionRequest = nil
                self.recognitionTask = nil
            }
        }
    }

    private func stopSpeechRecognition() {
        recognitionRequest?.endAudio()
        recognitionRequest = nil
        recognitionTask?.cancel()
        recognitionTask = nil
    }

    private func processIncomingAudio(buffer: AVAudioPCMBuffer, format: AVAudioFormat) {
        guard isVoiceSessionActive, !isCatSpeaking, !isPlayingMimic, !synthesizer.isSpeaking, !playerNode.isPlaying else { return }
        guard let channelData = buffer.floatChannelData?[0] else { return }

        let frameCount = Int(buffer.frameLength)
        if frameCount == 0 { return }

        var sumSquares: Float = 0
        for i in 0..<frameCount {
            let s = channelData[i]
            sumSquares += s * s
        }
        let rms = sqrt(sumSquares / Float(frameCount))
        let now = Date().timeIntervalSince1970

        audioQueue.async { [weak self] in
            guard let self = self else { return }
            guard self.isVoiceSessionActive, !self.isCatSpeaking, !self.isPlayingMimic else { return }

            if rms > self.vadThreshold {
                if !self.isListening {
                    self.isListening = true
                    self.speechStartTime = now
                    self.recordedBuffers.removeAll()
                    self.startSpeechRecognition()
                    DispatchQueue.main.async {
                        self.notifyListeners("mimicState", data: ["state": "LISTENING"])
                    }
                }
                self.silenceStartTime = 0
                if let copy = self.copyPCMBuffer(buffer, format: format) {
                    self.recordedBuffers.append(copy)
                }
                self.recognitionRequest?.append(buffer)
                let amp = min(1.0, Double(rms) * 6.0)
                DispatchQueue.main.async {
                    self.notifyListeners("lipSync", data: ["amplitude": amp])
                }
            } else if self.isListening {
                if let copy = self.copyPCMBuffer(buffer, format: format) {
                    self.recordedBuffers.append(copy)
                }
                self.recognitionRequest?.append(buffer)

                if self.silenceStartTime == 0 {
                    self.silenceStartTime = now
                } else if (now - self.silenceStartTime) > self.silenceDurationSec ||
                          (now - self.speechStartTime) > self.maxRecordDurationSec {
                    self.finalizeCurrentUtterance(sampleRate: format.sampleRate)
                }
            }
        }
    }

    private func copyPCMBuffer(_ buffer: AVAudioPCMBuffer, format: AVAudioFormat) -> AVAudioPCMBuffer? {
        guard let copy = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: buffer.frameLength) else {
            return nil
        }
        copy.frameLength = buffer.frameLength
        if let src = buffer.floatChannelData, let dst = copy.floatChannelData {
            for ch in 0..<Int(format.channelCount) {
                memcpy(dst[ch], src[ch], Int(buffer.frameLength) * MemoryLayout<Float>.size)
            }
        }
        return copy
    }

    private func finalizeCurrentUtterance(sampleRate: Double) {
        isListening = false
        let totalFrames = recordedBuffers.reduce(0) { $0 + Int($1.frameLength) }
        let snapshot = recordedBuffers
        recordedBuffers.removeAll()

        recognitionRequest?.endAudio()

        // Ignore tiny coughs/taps (< 0.28s)
        if Double(totalFrames) < sampleRate * 0.28 {
            stopSpeechRecognition()
            DispatchQueue.main.async {
                self.notifyListeners("lipSync", data: ["amplitude": 0.0])
                self.notifyListeners("mimicState", data: ["state": "IDLE"])
            }
            return
        }

        let utteranceId = nextUtteranceId
        nextUtteranceId += 1
        pendingUtteranceBuffers[utteranceId] = snapshot

        // Fast 120ms window for SFSpeechRecognizer to emit final Vietnamese transcript
        audioQueue.asyncAfter(deadline: .now() + 0.12) { [weak self] in
            guard let self = self else { return }
            let transcript = self.latestTranscript
            self.stopSpeechRecognition()
            DispatchQueue.main.async {
                self.notifyListeners("voiceUtteranceReady", data: [
                    "id": utteranceId,
                    "transcript": transcript
                ])
            }
        }
    }

    @objc public func discardMimicBuffer(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? -1
        audioQueue.async { [weak self] in
            self?.pendingUtteranceBuffers.removeValue(forKey: id)
            DispatchQueue.main.async {
                self?.notifyListeners("lipSync", data: ["amplitude": 0.0])
                self?.notifyListeners("mimicState", data: ["state": "IDLE"])
            }
            call.resolve()
        }
    }

    @objc public func playMimicBuffer(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? -1
        audioQueue.async { [weak self] in
            guard let self = self else { return }
            guard let buffers = self.pendingUtteranceBuffers.removeValue(forKey: id), !buffers.isEmpty else {
                DispatchQueue.main.async {
                    self.notifyListeners("lipSync", data: ["amplitude": 0.0])
                    self.notifyListeners("mimicState", data: ["state": "IDLE"])
                }
                call.resolve(["played": false])
                return
            }

            self.applySpeakerAudioSession()
            self.isPlayingMimic = true

            DispatchQueue.main.async {
                self.notifyListeners("mimicState", data: ["state": "MIMICKING"])
                self.startMimicLipSyncTimer()
            }

            if !self.audioEngine.isRunning {
                try? self.audioEngine.start()
            }

            self.playerNode.stop()
            for (idx, buf) in buffers.enumerated() {
                let isLast = idx == buffers.count - 1
                if isLast {
                    self.playerNode.scheduleBuffer(buf, completionCallbackType: .dataPlayedBack) { [weak self] _ in
                        self?.audioQueue.asyncAfter(deadline: .now() + 0.70) { [weak self] in
                            guard let self = self else { return }
                            self.recordedBuffers.removeAll()
                            self.isPlayingMimic = false
                            DispatchQueue.main.async {
                                self.stopMimicLipSyncTimer()
                                self.notifyListeners("lipSync", data: ["amplitude": 0.0])
                                self.notifyListeners("mimicState", data: ["state": "IDLE"])
                            }
                        }
                    }
                } else {
                    self.playerNode.scheduleBuffer(buf, completionHandler: nil)
                }
            }
            self.playerNode.play()
            call.resolve(["played": true])
        }
    }

    private func startMimicLipSyncTimer() {
        stopMimicLipSyncTimer()
        lipSyncTimer = Timer.scheduledTimer(withTimeInterval: 0.07, repeats: true) { [weak self] _ in
            guard let self = self, self.isPlayingMimic else { return }
            let amp = 0.25 + Double.random(in: 0.0...0.65)
            self.notifyListeners("lipSync", data: ["amplitude": amp])
        }
    }

    private func stopMimicLipSyncTimer() {
        lipSyncTimer?.invalidate()
        lipSyncTimer = nil
    }

    // MARK: - Persistent iOS Keychain Backup (Survives 7-day Sideloadly reinstalls)

    private let keychainService = "com.talkingcat.mobilegame.backup"
    private let keychainAccount = "childLearningBackupV1"

    @objc public func saveBackupData(_ call: CAPPluginCall) {
        let dataStr = call.getString("data") ?? ""
        guard let encoded = dataStr.data(using: .utf8) else {
            call.resolve(["saved": false])
            return
        }

        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: keychainService,
            kSecAttrAccount as String: keychainAccount
        ]

        let statusCheck = SecItemCopyMatching(query as CFDictionary, nil)
        if statusCheck == errSecSuccess {
            let attributesToUpdate: [String: Any] = [
                kSecValueData as String: encoded
            ]
            let updateStatus = SecItemUpdate(query as CFDictionary, attributesToUpdate as CFDictionary)
            call.resolve(["saved": updateStatus == errSecSuccess])
        } else {
            var addQuery = query
            addQuery[kSecValueData as String] = encoded
            addQuery[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlock
            let addStatus = SecItemAdd(addQuery as CFDictionary, nil)
            call.resolve(["saved": addStatus == errSecSuccess])
        }
    }

    @objc public func loadBackupData(_ call: CAPPluginCall) {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: keychainService,
            kSecAttrAccount as String: keychainAccount,
            kSecReturnData as String: true,
            kSecMatchLimit as String: kSecMatchLimitOne
        ]

        var item: CFTypeRef?
        let status = SecItemCopyMatching(query as CFDictionary, &item)
        if status == errSecSuccess, let data = item as? Data, let str = String(data: data, encoding: .utf8) {
            call.resolve(["data": str])
        } else {
            call.resolve(["data": ""])
        }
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
