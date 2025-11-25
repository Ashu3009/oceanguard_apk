import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { checkESP32Connection } from '../services/esp32Service';

const SettingsScreen = () => {
  const [ipAddress, setIpAddress] = useState('');
  const [savedIp, setSavedIp] = useState('');
  const [testing, setTesting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState(null);

  useEffect(() => {
    loadSavedIP();
  }, []);

  const loadSavedIP = async () => {
    try {
      const saved = await AsyncStorage.getItem('ESP32_IP');
      if (saved) {
        setSavedIp(saved);
        setIpAddress(saved);
      } else {
        // Default IP
        setIpAddress('10.127.162.100');
      }
    } catch (error) {
      console.error('Error loading IP:', error);
    }
  };

  const validateIP = (ip) => {
    // Simple IP validation
    const pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (!pattern.test(ip)) return false;

    const parts = ip.split('.');
    return parts.every(part => {
      const num = parseInt(part, 10);
      return num >= 0 && num <= 255;
    });
  };

  const handleSave = async () => {
    if (!validateIP(ipAddress)) {
      Alert.alert('Invalid IP', 'Please enter a valid IP address (e.g., 192.168.1.100)');
      return;
    }

    try {
      await AsyncStorage.setItem('ESP32_IP', ipAddress);
      setSavedIp(ipAddress);
      Alert.alert('Success', 'ESP32 IP address saved successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save IP address');
    }
  };

  const handleTestConnection = async () => {
    if (!validateIP(ipAddress)) {
      Alert.alert('Invalid IP', 'Please enter a valid IP address first');
      return;
    }

    setTesting(true);
    setConnectionStatus(null);

    try {
      // Temporarily save IP for testing
      await AsyncStorage.setItem('ESP32_IP', ipAddress);

      const isConnected = await checkESP32Connection();

      if (isConnected) {
        setConnectionStatus('success');
        setSavedIp(ipAddress);
        Alert.alert(
          'Success! ✅',
          'ESP32-CAM is reachable and working perfectly!'
        );
      } else {
        setConnectionStatus('failed');
        Alert.alert(
          'Connection Failed ❌',
          'Cannot connect to ESP32-CAM. Please check:\n\n' +
          '1. Phone and ESP32 on SAME WiFi network\n' +
          '2. ESP32 is powered on\n' +
          '3. IP address is correct\n\n' +
          'Current IP: ' + ipAddress
        );
      }
    } catch (error) {
      setConnectionStatus('failed');
      Alert.alert('Error', 'Failed to test connection: ' + error.message);
    } finally {
      setTesting(false);
    }
  };

  const getStatusColor = () => {
    if (connectionStatus === 'success') return '#10b981';
    if (connectionStatus === 'failed') return '#ef4444';
    return '#94a3b8';
  };

  const getStatusText = () => {
    if (connectionStatus === 'success') return '✅ Connected';
    if (connectionStatus === 'failed') return '❌ Not Connected';
    return 'Not Tested';
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>⚙️ Settings</Text>
          <Text style={styles.subtitle}>Configure ESP32-CAM Connection</Text>
        </View>

        {/* Status Card */}
        <View style={styles.statusCard}>
          <Text style={styles.statusLabel}>Connection Status</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor() }]}>
            <Text style={styles.statusText}>{getStatusText()}</Text>
          </View>
        </View>

        {/* IP Configuration Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>ESP32-CAM IP Address</Text>

          <Text style={styles.label}>IP Address</Text>
          <TextInput
            style={styles.input}
            value={ipAddress}
            onChangeText={setIpAddress}
            placeholder="e.g., 192.168.1.100"
            placeholderTextColor="#94a3b8"
            keyboardType="numeric"
            autoCapitalize="none"
            autoCorrect={false}
          />

          {savedIp && (
            <Text style={styles.savedInfo}>
              Currently saved: <Text style={styles.savedIp}>{savedIp}</Text>
            </Text>
          )}

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.testButton]}
              onPress={handleTestConnection}
              disabled={testing}
            >
              {testing ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.buttonText}>🔍 Test Connection</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.saveButton]}
              onPress={handleSave}
            >
              <Text style={styles.buttonText}>💾 Save</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Instructions Card */}
        <View style={styles.instructionsCard}>
          <Text style={styles.instructionsTitle}>📋 How to Find ESP32 IP:</Text>
          <Text style={styles.instruction}>1. Upload ESP32 code with your WiFi credentials</Text>
          <Text style={styles.instruction}>2. Open Serial Monitor (115200 baud)</Text>
          <Text style={styles.instruction}>3. ESP32 will show IP address like:</Text>
          <View style={styles.codeBlock}>
            <Text style={styles.codeText}>ESP32 IP: 192.168.1.100</Text>
          </View>
          <Text style={styles.instruction}>4. Copy that IP and paste here</Text>
          <Text style={styles.instruction}>5. Test connection first, then Save</Text>
        </View>

        {/* Quick Tips */}
        <View style={styles.tipsCard}>
          <Text style={styles.tipsTitle}>💡 Tips:</Text>
          <Text style={styles.tip}>• Phone and ESP32 must be on SAME WiFi</Text>
          <Text style={styles.tip}>• Use "Test Connection" before capturing photos</Text>
          <Text style={styles.tip}>• If IP changes, just update here - no need to rebuild app!</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  statusCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusLabel: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 10,
  },
  statusBadge: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  statusText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  card: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    color: '#1e293b',
    marginBottom: 10,
  },
  savedInfo: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 20,
  },
  savedIp: {
    fontWeight: 'bold',
    color: '#0ea5e9',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  testButton: {
    backgroundColor: '#8b5cf6',
  },
  saveButton: {
    backgroundColor: '#0ea5e9',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  instructionsCard: {
    backgroundColor: '#eff6ff',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e40af',
    marginBottom: 15,
  },
  instruction: {
    fontSize: 14,
    color: '#1e40af',
    marginBottom: 8,
    lineHeight: 20,
  },
  codeBlock: {
    backgroundColor: '#1e293b',
    padding: 12,
    borderRadius: 8,
    marginVertical: 10,
  },
  codeText: {
    fontFamily: 'monospace',
    color: '#22c55e',
    fontSize: 13,
  },
  tipsCard: {
    backgroundColor: '#fef3c7',
    padding: 20,
    borderRadius: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#f59e0b',
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#92400e',
    marginBottom: 10,
  },
  tip: {
    fontSize: 13,
    color: '#92400e',
    marginBottom: 6,
    lineHeight: 18,
  },
});

export default SettingsScreen;
