// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "CapacitorCommunityTextToSpeech",
    platforms: [.iOS(.v16)],
    products: [
        .library(
            name: "CapacitorCommunityTextToSpeech",
            targets: ["TextToSpeechPlugin"])
    ],
    dependencies: [
        .package(name: "capacitor-ios", path: "../capacitor-ios")
    ],
    targets: [
        .target(
            name: "TextToSpeechPlugin",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-ios")
            ],
            path: "ios/Sources/TextToSpeechPlugin")
    ]
)
