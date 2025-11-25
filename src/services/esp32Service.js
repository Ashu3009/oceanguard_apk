import * as FileSystem from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ESP32-CAM configuration (Station Mode)
const ESP32_PORT = '80';
const DEFAULT_IP = '10.127.162.100'; // Default IP if not configured

// Get ESP32 IP from AsyncStorage
const getESP32IP = async () => {
  try {
    const savedIP = await AsyncStorage.getItem('ESP32_IP');
    return savedIP || DEFAULT_IP;
  } catch (error) {
    console.error('Error reading ESP32 IP:', error);
    return DEFAULT_IP;
  }
};

// Capture photo from ESP32-CAM
export const capturePhoto = async () => {
  try {
    console.log('Capturing photo from ESP32-CAM...');

    // Get current ESP32 IP
    const ESP32_IP = await getESP32IP();
    const CAPTURE_ENDPOINT = `http://${ESP32_IP}:${ESP32_PORT}/capture`;

    // Download image from ESP32
    const fileUri = FileSystem.cacheDirectory + `photo_${Date.now()}.jpg`;

    const downloadResult = await FileSystem.downloadAsync(
      CAPTURE_ENDPOINT,
      fileUri
    );

    if (downloadResult.status !== 200) {
      throw new Error(`HTTP error! status: ${downloadResult.status}`);
    }

    // Read file as base64
    const base64 = await FileSystem.readAsStringAsync(downloadResult.uri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    const base64Uri = `data:image/jpeg;base64,${base64}`;

    return {
      uri: base64Uri,
      base64: base64Uri,
      success: true,
    };
  } catch (error) {
    console.error('Error capturing photo from ESP32:', error);

    // Return error details
    if (error.message.includes('Network request failed') ||
        error.message.includes('Unable to resolve host')) {
      const ESP32_IP = await getESP32IP();
      throw new Error('Cannot connect to ESP32-CAM. Please check:\n1. Phone and ESP32 on SAME WiFi network\n2. ESP32 is powered on\n3. ESP32 IP configured in Settings: ' + ESP32_IP);
    }

    throw error;
  }
};

// Check if ESP32 is reachable
export const checkESP32Connection = async () => {
  try {
    const ESP32_IP = await getESP32IP();
    const response = await fetch(`http://${ESP32_IP}:${ESP32_PORT}/status`, {
      method: 'GET',
      timeout: 5000,
    });
    return response.ok;
  } catch (error) {
    console.error('ESP32 connection check failed:', error);
    return false;
  }
};
