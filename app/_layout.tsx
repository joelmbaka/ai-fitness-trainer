import React from "react";
import { Stack } from "expo-router";
import { Provider } from "react-redux";
import store from "../store";
import { AuthProvider } from "./contexts/AuthContext";
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CoinAnimationProvider } from "./contexts/CoinAnimationContext";
import CoinBadge from "./components/CoinBadge";
import "../global.css";

export default function RootLayout() {
  return (
    <Provider store={store}>
      <AuthProvider>
        <SafeAreaProvider>
          <CoinAnimationProvider>
            <Stack>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            </Stack>
            <CoinBadge />
          </CoinAnimationProvider>
        </SafeAreaProvider>
      </AuthProvider>
    </Provider>
  );
}
