// npx expo install expo-print expo-sharing expo-file-system @react-native-community/netinfo
// npm i react-native-qrcode-svg   ========> for QR code generation
// npm i jsbarcode   ====> for barcode generation

/// npm i jose        ===> for JWS token
// node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"         ==> run this command on Next.js not Mobile(Expo) to generate a random JWT secret key for your mobile application. This key is used to sign and verify JSON Web Tokens (JWTs) for authentication.

// npx expo install react-native-worklets   =======>  instll this when ever u install react-native-reanimated   

///   FIREBASE SET UP
//   Add this   "expo-notifications"   and this      "googleServicesFile": "./google-services.json"  on app.json, firebase need them 
// eas credentials            Note : always run this to upload credentials to firebase for push notification and also change it from development to production when generating AAB file for playstore   
