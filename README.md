# Moni 💸

Moni is a comprehensive personal finance and budgeting application designed to help you take control of your financial life. Built with React Native and Expo, it offers a seamless experience for tracking expenses, managing debts, and visualizing your financial health.

## 🚀 Features

- **Authentication**: Secure user login and registration powered by Firebase.
- **Dashboard**: At-a-glance view of your total balance, recent transactions, and budget status.
- **Analytics**: Detailed charts and graphs to visualize spending habits and trends.
- **Debt Management**: Keep track of money you owe and money owed to you.
- **Wallet Integration**: Connect your crypto wallets (Cardano/Ethereum) for a holistic view of your assets.
- **Budgeting**: Set monthly budgets and track your progress.

## 🛠 Tech Stack

- **Framework**: [React Native](https://reactnative.dev/) with [Expo](https://expo.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Backend/Auth**: [Firebase](https://firebase.google.com/)
- **Navigation**: [Expo Router](https://docs.expo.dev/router/introduction/)
- **Styling**: Native styles & Expo constants

## 🏁 Getting Started

Follow these instructions to get a copy of the project up and running on your local machine.

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS recommended)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- [Expo Go](https://expo.dev/client) app on your mobile device OR Android Studio / Xcode for emulators.

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/vaibhav-rm/moni.git
    cd moni
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Environment Configuration**
    Create a `.env` file in the root directory and add your Firebase configuration keys:
    ```env
    FIREBASE_API_KEY=your_api_key
    FIREBASE_AUTH_DOMAIN=your_auth_domain
    FIREBASE_PROJECT_ID=your_project_id
    FIREBASE_STORAGE_BUCKET=your_storage_bucket
    FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
    FIREBASE_APP_ID=your_app_id
    FIREBASE_MEASUREMENT_ID=your_measurement_id
    ```

### Running the App

Start the development server:

```bash
npx expo start
```

- Scan the QR code with **Expo Go** (Android) or the Camera app (iOS).
- Press `a` to open in Android Emulator.
- Press `i` to open in iOS Simulator.
- Press `w` to open in Web Browser.

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for details on how to get started.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
