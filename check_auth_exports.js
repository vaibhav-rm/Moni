try {
    const authRN = require('firebase/auth/react-native');
    console.log('Found firebase/auth/react-native');
    console.log(Object.keys(authRN));
} catch (e) {
    console.log('Error requiring firebase/auth/react-native:', e.message);
}
