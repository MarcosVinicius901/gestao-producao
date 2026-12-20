// Configuração do Expo. A URL da API vem do arquivo .env (EXPO_PUBLIC_API_URL).
export default {
  expo: {
    name: 'Gestão da Produção',
    slug: 'gestao-producao',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/images/icon.png',
    userInterfaceStyle: 'light',
    scheme: 'gestaoproducao',
    ios: {
      supportsTablet: false,
      bundleIdentifier: 'br.org.campesinas.gestaoproducao',
      infoPlist: {
        NSCameraUsageDescription: 'Usamos a câmera para você tirar a foto do seu produto ou do seu perfil.',
        NSPhotoLibraryUsageDescription: 'Usamos suas fotos para você escolher a imagem do produto ou do perfil.',
        LSApplicationQueriesSchemes: ['whatsapp'],
      },
    },
    android: {
      package: 'br.org.campesinas.gestaoproducao',
      versionCode: 1,
      adaptiveIcon: {
        foregroundImage: './assets/images/adaptive-icon.png',
        backgroundColor: '#2A0768',
      },
      permissions: ['CAMERA', 'READ_MEDIA_IMAGES'],
      softwareKeyboardLayoutMode: 'resize',
    },
    plugins: [
      'expo-font',
      'expo-sharing',
      'expo-sqlite',
      'expo-secure-store',
      [
        'expo-splash-screen',
        { image: './assets/images/splash-icon.png', backgroundColor: '#2A0768', imageWidth: 200 },
      ],
      [
        'expo-image-picker',
        {
          photosPermission: 'Usamos suas fotos para você escolher a imagem do produto ou do perfil.',
          cameraPermission: 'Usamos a câmera para você tirar a foto do seu produto ou do seu perfil.',
        },
      ],
    ],
    extra: {
      apiUrl: process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3333/api',
      eas: { projectId: process.env.EAS_PROJECT_ID || undefined },
    },
  },
};
