// Register the app-owned hash-history listener before Expo Router mounts.
import "./src/navigation/browserHistory";
// Expo's entry must remain last: https://docs.expo.dev/router/installation/
import "expo-router/entry";
