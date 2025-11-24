import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  CAPTURED: '@oceanguard_captured',
  APPROVED: '@oceanguard_approved',
  SUSPECTED: '@oceanguard_suspected',
};

// Get all photos from a specific category
export const getPhotos = async (category) => {
  try {
    const key = KEYS[category.toUpperCase()];
    const jsonValue = await AsyncStorage.getItem(key);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Error reading photos:', e);
    return [];
  }
};

// Save a new photo to captured
export const savePhoto = async (photoData) => {
  try {
    const existingPhotos = await getPhotos('CAPTURED');
    const newPhoto = {
      id: Date.now().toString(),
      uri: photoData.uri,
      timestamp: new Date().toLocaleString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }),
      base64: photoData.base64,
    };
    const updatedPhotos = [newPhoto, ...existingPhotos];
    await AsyncStorage.setItem(KEYS.CAPTURED, JSON.stringify(updatedPhotos));
    return newPhoto;
  } catch (e) {
    console.error('Error saving photo:', e);
    throw e;
  }
};

// Move photo to approved
export const approvePhoto = async (photo) => {
  try {
    // Remove from captured
    const capturedPhotos = await getPhotos('CAPTURED');
    const updatedCaptured = capturedPhotos.filter(p => p.id !== photo.id);
    await AsyncStorage.setItem(KEYS.CAPTURED, JSON.stringify(updatedCaptured));

    // Add to approved
    const approvedPhotos = await getPhotos('APPROVED');
    const updatedApproved = [photo, ...approvedPhotos];
    await AsyncStorage.setItem(KEYS.APPROVED, JSON.stringify(updatedApproved));

    return true;
  } catch (e) {
    console.error('Error approving photo:', e);
    throw e;
  }
};

// Move photo to suspected
export const suspectPhoto = async (photo) => {
  try {
    // Remove from captured
    const capturedPhotos = await getPhotos('CAPTURED');
    const updatedCaptured = capturedPhotos.filter(p => p.id !== photo.id);
    await AsyncStorage.setItem(KEYS.CAPTURED, JSON.stringify(updatedCaptured));

    // Add to suspected
    const suspectedPhotos = await getPhotos('SUSPECTED');
    const updatedSuspected = [photo, ...suspectedPhotos];
    await AsyncStorage.setItem(KEYS.SUSPECTED, JSON.stringify(updatedSuspected));

    return true;
  } catch (e) {
    console.error('Error marking photo as suspected:', e);
    throw e;
  }
};

// Delete photo from any category
export const deletePhoto = async (photoId, category) => {
  try {
    const key = KEYS[category.toUpperCase()];
    const photos = await getPhotos(category);
    const updatedPhotos = photos.filter(p => p.id !== photoId);
    await AsyncStorage.setItem(key, JSON.stringify(updatedPhotos));
    return true;
  } catch (e) {
    console.error('Error deleting photo:', e);
    throw e;
  }
};
