// swift-tools-version: 5.9
import PackageDescription

// Managed by `npm run ios` (Capacitor CLI + scripts/vendor_ios.js): dependencies point at ios/vendor so no npm is needed on the Mac
let package = Package(
    name: "CapApp-SPM",
    platforms: [.iOS(.v16)],
    products: [
        .library(
            name: "CapApp-SPM",
            targets: ["CapApp-SPM"])
    ],
    dependencies: [
        .package(name: "capacitor-ios", path: "../../vendor/capacitor-ios"),
        .package(name: "CapacitorCommunityBackgroundGeolocation", path: "../../vendor/background-geolocation"),
        .package(name: "CapacitorCommunityTextToSpeech", path: "../../vendor/text-to-speech"),
        .package(name: "CapacitorLocalNotifications", path: "../../vendor/local-notifications")
    ],
    targets: [
        .target(
            name: "CapApp-SPM",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-ios"),
                .product(name: "CapacitorCommunityBackgroundGeolocation", package: "CapacitorCommunityBackgroundGeolocation"),
                .product(name: "CapacitorCommunityTextToSpeech", package: "CapacitorCommunityTextToSpeech"),
                .product(name: "CapacitorLocalNotifications", package: "CapacitorLocalNotifications")
            ]
        )
    ]
)
