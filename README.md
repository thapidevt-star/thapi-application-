# Thapi

Thapi is a Nigerian wallet app that uses local data. It runs on Expo SDK 58 with React Native, TypeScript, and Expo Router.

## Run locally

Use Node.js 22.13+ or a supported newer release.

```bash
npm install
npm run web
```

For a native development build, use `npx expo run:android` or `npx expo run:ios`. Local Android builds require Android SDK Platform 37. Expo Dev Client and Metro are used during development. Exported builds use bundled assets and local storage for application data.

## Open the app

Choose **Continue as guest** on the introduction or sign-in screen. The guest account has wallet balances, Thapi Deal examples, transaction history, and notifications.

| Field | Sample value |
| --- | --- |
| Email | `guest@example.test` |
| Password | `WelcomeWallet!42` |
| Transaction PIN | Any four digits, such as `0000` |
| Verification or password reset code | `123456` |
| Sample BVN or NIN | `12345678901` |

You can also register a separate local profile with fictional details, enter the verification code, and choose a PIN. Use checkout to credit its wallet. The Tier 2 screen offers a document on file. Use fictional phone, account, meter, and smartcard numbers when testing payments. Balances, receipts, settings, and accounts are stored on the device or in the browser.

## Code layout

```text
app/          Expo Router entry points
features/     Feature screens, components, and workflow hooks
components/   Shared UI and domain components
hooks/        Shared state and query hooks
lib/mock/     Persistent local state, mock services, and fixtures
lib/query/    Cache for local queries and mutations
store/        Zustand state for session, theme, and UI
types/        Domain types
```

The local ledger stores money in integer minor units. Bill and withdrawal quotes include fees and expiry, and a payment updates both the wallet and receipt history. The virtual account and payout details are fictional. `openapi.yaml` is a reference contract.

The component gallery is available at `/kitchen-sink`.

## Windows Android linker errors

If the linker reports missing `std::__ndk1` or `__cxa_*` symbols and displays the compiler as `CLANG_~1.EXE`, place the required Android NDK in a path without spaces. Set `ndk.dir` in the local `android/local.properties` file. Using an NDK installed at `C:/Android/ndk/27.1.12297006`, for example, avoids CMake expanding a Windows short path to one containing spaces.
