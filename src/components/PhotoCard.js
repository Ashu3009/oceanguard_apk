import React from 'react';
import { View, Image, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';

const PhotoCard = ({ photo, onApprove, onSuspect, onDelete, showActions = true }) => {
  const handleDelete = () => {
    Alert.alert(
      'Delete Photo',
      'Are you sure you want to delete this photo?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDelete(photo.id)
        },
      ]
    );
  };

  return (
    <View style={styles.card}>
      <Image
        source={{ uri: photo.uri }}
        style={styles.image}
        resizeMode="cover"
      />

      <View style={styles.infoContainer}>
        <Text style={styles.timestamp}>🕐 {photo.timestamp}</Text>
      </View>

      <View style={styles.buttonContainer}>
        {showActions && (
          <>
            <TouchableOpacity
              style={[styles.button, styles.approveButton]}
              onPress={() => onApprove(photo)}
            >
              <Text style={styles.buttonText}>✅ Approve</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.suspectButton]}
              onPress={() => onSuspect(photo)}
            >
              <Text style={styles.buttonText}>⚠️ Suspect</Text>
            </TouchableOpacity>
          </>
        )}

        <TouchableOpacity
          style={[styles.button, styles.deleteButton]}
          onPress={handleDelete}
        >
          <Text style={styles.buttonText}>🗑️ Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 250,
    backgroundColor: '#e5e7eb',
  },
  infoContainer: {
    padding: 12,
    backgroundColor: '#f9fafb',
  },
  timestamp: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  buttonContainer: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
  },
  button: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  approveButton: {
    backgroundColor: '#10b981',
  },
  suspectButton: {
    backgroundColor: '#f59e0b',
  },
  deleteButton: {
    backgroundColor: '#ef4444',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
});

export default PhotoCard;
