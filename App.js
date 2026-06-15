import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  PermissionsAndroid,
  Platform,
  SafeAreaView,
} from 'react-native';
import { BleManager } from 'react-native-ble-plx';

const bleManager = new BleManager();

const App = () => {
  const [scanning, setScanning] = useState(false);
  const [devices, setDevices] = useState({});

  useEffect(() => {
    // Request permissions on Android
    if (Platform.OS === 'android') {
      const permissions = [
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      ];
      PermissionsAndroid.requestMultiple(permissions);
    }
    
    // Cleanup on unmount
    return () => {
      bleManager.stopDeviceScan();
    };
  }, []);

  const startScan = () => {
    setDevices({});
    setScanning(true);
    
    bleManager.startDeviceScan(null, null, (error, device) => {
      if (error) {
        console.log(error);
        return;
      }
      
      if (device.name) {
        setDevices(prev => ({
          ...prev,
          [device.id]: {
            id: device.id,
            name: device.name,
            rssi: device.rssi,
          }
        }));
      }
    });
    
    // Stop scanning after 10 seconds
    setTimeout(() => {
      bleManager.stopDeviceScan();
      setScanning(false);
    }, 10000);
  };

  const getRSSIColor = (rssi) => {
    if (rssi > -50) return '#4CAF50';
    if (rssi > -70) return '#8BC34A';
    if (rssi > -80) return '#FFC107';
    if (rssi > -90) return '#FF9800';
    return '#F44336';
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>BLE Signal Scanner</Text>
        <Text style={styles.subtitle}>Find nearby BLE devices</Text>
      </View>
      
      <TouchableOpacity style={[styles.button, scanning && styles.buttonDisabled]} onPress={startScan} disabled={scanning}>
        <Text style={styles.buttonText}>{scanning ? 'SCANNING...' : 'START SCAN'}</Text>
      </TouchableOpacity>
      
      <View style={styles.stats}>
        <Text style={styles.statsText}>Devices found: {Object.keys(devices).length}</Text>
      </View>
      
      <FlatList
        data={Object.values(devices)}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View>
              <Text style={styles.deviceName}>{item.name || 'Unknown Device'}</Text>
              <Text style={styles.deviceId}>{item.id.substring(0, 20)}...</Text>
            </View>
            <View style={[styles.rssiContainer, { backgroundColor: getRSSIColor(item.rssi) }]}>
              <Text style={styles.rssi}>{item.rssi} dBm</Text>
            </View>
          </View>
        )}
        ListEmptyComponent={
          !scanning && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No devices found</Text>
              <Text style={styles.emptySubtext}>Tap START SCAN to begin scanning</Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 30,
    alignItems: 'center',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  subtitle: {
    fontSize: 14,
    color: 'white',
    marginTop: 5,
    opacity: 0.9,
  },
  button: {
    backgroundColor: '#4CAF50',
    margin: 20,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    elevation: 3,
  },
  buttonDisabled: {
    backgroundColor: '#999',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  stats: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  statsText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  card: {
    backgroundColor: 'white',
    padding: 15,
    marginHorizontal: 20,
    marginBottom: 10,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 2,
  },
  deviceId: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
  },
  rssiContainer: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    minWidth: 70,
    alignItems: 'center',
  },
  rssi: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
  },
});

export default App;
