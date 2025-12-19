import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  ActivityIndicator, 
  TouchableOpacity, 
  Button 
} from 'react-native';
import { fetchCryptoList } from '../services/api';

const HomeScreen = ({ navigation }) => {
  const [exchanges, setExchanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
      console.log("Starting to fetch crypto list...");
      const data = await fetchCryptoList();
      setExchanges(data.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching crypto list:", err);
      setError(err.message);
      setLoading(false);
    }
    };
    loadData();
  }, []);

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      onPress={() => navigation.navigate('CryptoDetail', { id: item.id })}
    >
      <View style={styles.item}>
        <Text style={styles.name}>{item.name} ({item.symbol})</Text>
        <Text style={styles.price}>${parseFloat(item.price_usd).toFixed(2)}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error: {error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.header}>Top 50 Cryptocurrencies</Text>
        <Button
          title="MY EXCHANGE"
          onPress={() => navigation.navigate('Favorites')}
          color="#007AFF"
        />
      </View>
      
      <FlatList
        data={exchanges}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  header: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    flex: 1,
  },
  item: {
    backgroundColor: 'white',
    padding: 15,
    marginVertical: 5,
    borderRadius: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  price: {
    fontSize: 18,
    color: '#333',
    marginVertical: 5,
  },
  error: {
    color: 'red',
    fontSize: 16,
  },
});

export default HomeScreen;