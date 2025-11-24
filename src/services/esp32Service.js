// ESP32-CAM configuration
const ESP32_IP = '192.168.4.1';
const ESP32_PORT = '80';
const CAPTURE_ENDPOINT = `http://${ESP32_IP}:${ESP32_PORT}/capture`;

// Capture photo from ESP32-CAM
export const capturePhoto = async () => {
  try {
    console.log('Capturing photo from ESP32-CAM...');

    const response = await fetch(CAPTURE_ENDPOINT, {
      method: 'GET',
      headers: {
        'Accept': 'image/jpeg',
      },
      timeout: 10000, // 10 second timeout
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Get image as blob
    const blob = await response.blob();

    // Convert blob to base64
    const base64 = await blobToBase64(blob);

    return {
      uri: base64,
      base64: base64,
      success: true,
    };
  } catch (error) {
    console.error('Error capturing photo from ESP32:', error);

    // Return error details
    if (error.message.includes('Network request failed')) {
      throw new Error('Cannot connect to ESP32-CAM. Please check:\n1. WiFi connected to "OceanGuard-CAM"\n2. ESP32 is powered on');
    }

    throw error;
  }
};

// Helper function to convert blob to base64
const blobToBase64 = (blob) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

// Check if ESP32 is reachable
export const checkESP32Connection = async () => {
  try {
    const response = await fetch(`http://${ESP32_IP}:${ESP32_PORT}/status`, {
      method: 'GET',
      timeout: 5000,
    });
    return response.ok;
  } catch (error) {
    return false;
  }
};
