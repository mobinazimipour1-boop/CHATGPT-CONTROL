plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.mobin.chatgptconnectcontrol"
    compileSdk = 35

    defaultConfig {
        // Separate install ID avoids a signature conflict with the older installed build.
        applicationId = "com.mobin.chatgptconnectcontrol.v020"
        minSdk = 26
        targetSdk = 35
        versionCode = 3
        versionName = "0.3.0"
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}
