import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import PhotoCard from '../components/PhotoCard';
import { capturePhoto } from '../services/esp32Service';
import { getPhotos, savePhoto, approvePhoto, suspectPhoto, deletePhoto } from '../services/storageService';

const CapturedScreen = () => {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadPhotos = async () => {
    const capturedPhotos = await getPhotos('CAPTURED');
    setPhotos(capturedPhotos);
  };

  useFocusEffect(
    useCallback(() => {
      loadPhotos();
    }, [])
  );

  const handleCapture = async () => {
    try {
      setLoading(true);

      const photoData = await capturePhoto();

      await savePhoto(photoData);

      await loadPhotos();

      Alert.alert('Success', 'Photo captured successfully!');
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to capture photo');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (photo) => {
    try {
      await approvePhoto(photo);
      await loadPhotos();
      Alert.alert('Success', 'Photo moved to Approved');
    } catch (error) {
      Alert.alert('Error', 'Failed to approve photo');
    }
  };

  const handleSuspect = async (photo) => {
    try {
      await suspectPhoto(photo);
      await loadPhotos();
      Alert.alert('Success', 'Photo moved to Suspected');
    } catch (error) {
      Alert.alert('Error', 'Failed to mark photo as suspected');
    }
  };

  const handleDelete = async (photoId) => {
    try {
      await deletePhoto(photoId, 'CAPTURED');
      await loadPhotos();
    } catch (error) {
      Alert.alert('Error', 'Failed to delete photo');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>OceanGuard-2.0</Text>
        <Text style={styles.subtitle}>Eyes of the Ocean</Text>
      </View>

      <TouchableOpacity
        style={[styles.captureButton, loading && styles.captureButtonDisabled]}
        onPress={handleCapture}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Text style={styles.captureButtonText}>📸 CAPTURE PHOTO</Text>
        )}
      </TouchableOpacity>

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Captured Photos ({photos.length})</Text>
      </View>

      {photos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No photos captured yet</Text>
          <Text style={styles.emptySubtext}>
            Make sure:{'\n'}
            1. Phone and ESP32 on SAME WiFi{'\n'}
            2. ESP32 is powered on{'\n'}
            3. Press CAPTURE PHOTO button
          </Text>
        </View>
      ) : (
        <FlatList
          data={photos}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PhotoCard
              photo={item}
              onApprove={handleApprove}
              onSuspect={handleSuspect}
              onDelete={handleDelete}
              showActions={true}
            />
          )}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f9ff',
  },
  header: {
    backgroundColor: '#0ea5e9',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 14,
    color: '#e0f2fe',
    marginTop: 4,
  },
  captureButton: {
    backgroundColor: '#0ea5e9',
    marginHorizontal: 16,
    marginVertical: 16,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#0ea5e9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  captureButtonDisabled: {
    opacity: 0.6,
  },
  captureButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  listHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  listContent: {
    paddingVertical: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 18,
    color: '#9ca3af',
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default CapturedScreen;
