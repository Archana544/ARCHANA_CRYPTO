import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  Alert, 
  ActivityIndicator,
  StyleSheet 
} from 'react-native';
import { db } from '../config/firebase';
import { 
  collection, 
  query, 
  onSnapshot, 
  deleteDoc, 
  doc 
} from 'firebase/firestore';
import Ionicons from '@expo/vector-icons/Ionicons';

const FavoritesScreen = ({ navigation }) => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Query the global favorites collection
    const q = query(collection(db, "favorites"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const favs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setFavorites(favs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const removeFavorite = async (id) => {
    try {
      await deleteDoc(doc(db, "favorites", id));
      Alert.alert("Success", "Removed from favorites");
    } catch (error) {
      console.error("Error removing favorite:", error);
      Alert.alert("Error", "Failed to remove favorite");
    }
  };

  const clearAllFavorites = async () => {
    try {
      const batch = favorites.map(item => 
        deleteDoc(doc(db, "favorites", item.id))
      );
      await Promise.all(batch);
      Alert.alert("Success", "All favorites cleared");
    } catch (error) {
      console.error("Error clearing favorites:", error);
      Alert.alert("Error", "Failed to clear favorites");
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (favorites.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>No favorites yet</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <TouchableOpacity 
              style={styles.itemContent}
              onPress={() => navigation.navigate('CryptoDetail', item)}
            >
              <Text style={styles.name}>{item.name} ({item.symbol})</Text>
              <Text style={styles.price}>${parseFloat(item.price_usd).toFixed(2)}</Text>
              <Text style={[
                styles.change,
                parseFloat(item.percent_change_24h) >= 0 ? styles.positive : styles.negative
              ]}>
                {item.percent_change_24h}% (24h)
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => removeFavorite(item.id)}
              style={styles.removeButton}
            >
              <Ionicons name="trash-outline" size={20} color="#ff4444" />
            </TouchableOpacity>
          </View>
        )}
      />
      <TouchableOpacity
        style={styles.clearButton}
        onPress={clearAllFavorites}
      >
        <Text style={styles.clearButtonText}>Clear All Favorites</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
  },
  item: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  itemContent: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  price: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  change: {
    fontSize: 12,
  },
  positive: {
    color: '#4CAF50',
  },
  negative: {
    color: '#F44336',
  },
  removeButton: {
    padding: 8,
  },
  clearButton: {
    backgroundColor: '#ff4444',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    margin: 16,
  },
  clearButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default FavoritesScreen;