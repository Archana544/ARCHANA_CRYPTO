
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ActivityIndicator, 
  Button, 
  Alert,
  TouchableOpacity
} from 'react-native';
import { fetchCryptoDetails } from '../services/api';
import { db } from '../config/firebase';
import { doc, getDoc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import Ionicons from '@expo/vector-icons/Ionicons';

const CryptoDetailScreen = ({ route, navigation }) => {
  const { id, symbol, name } = route.params;
  const [crypto, setCrypto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  

  useEffect(() => {
    const loadData = async () => {
      try {
        // Check if already in global favorites
        const favRef = doc(db, 'favorites', id);
        const favDoc = await getDoc(favRef);
        setIsFavorite(favDoc.exists());

        // Fetch crypto details
        const data = await fetchCryptoDetails(id);
        if (data && data[0]) {
          setCrypto(data[0]);
        } else {
          throw new Error('No crypto data found');
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };


    loadData();
  }, [id]);

 const toggleFavorite = async () => {
  try {
    const favRef = doc(db, 'favorites', crypto.id); 
    
    if (isFavorite) {
      // Remove from favorites
      await deleteDoc(favRef);
      setIsFavorite(false);
      Alert.alert('Success', 'Removed from favorites');
    } else {
      // Prepare complete favorite data
      const favoriteData = {
        id: crypto.id,
        symbol: crypto.symbol,
        name: crypto.name,
        rank: parseInt(crypto.rank) || 0,
        price_usd: parseFloat(crypto.price_usd) || 0,
        percent_change_24h: parseFloat(crypto.percent_change_24h) || 0,
        percent_change_7d: parseFloat(crypto.percent_change_7d) || 0,
        market_cap_usd: parseFloat(crypto.market_cap_usd) || 0,
        volume24: parseFloat(crypto.volume24) || 0,
        csupply: parseFloat(crypto.csupply) || 0,
        last_updated: new Date().toISOString()
      };

      // Save to Firestore
      await setDoc(favRef, favoriteData);
      setIsFavorite(true);
      Alert.alert('Success', `${crypto.name} added to favorites`);
    }
  } catch (e) {
    console.error('Favorite error:', e);
    Alert.alert('Error', 'Failed to update favorites');
  }
};

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error: {error}</Text>
        <Button title="Go Back" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  if (!crypto) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>No cryptocurrency data available</Text>
        <Button title="Go Back" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.title}>{crypto.name} ({crypto.symbol})</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.detailRow}>
          <Text style={styles.label}>Current Price:</Text>
          <Text style={styles.value}>${parseFloat(crypto.price_usd).toFixed(2)}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.label}>24h Change:</Text>
          <Text style={[
            styles.value, 
            parseFloat(crypto.percent_change_24h) >= 0 ? styles.positive : styles.negative
          ]}>
            {crypto.percent_change_24h}%
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.label}>Market Cap:</Text>
          <Text style={styles.value}>${parseFloat(crypto.market_cap_usd).toLocaleString()}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.label}>Circulating Supply:</Text>
          <Text style={styles.value}>
            {parseFloat(crypto.csupply).toLocaleString()} {crypto.symbol}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={[
          styles.favoriteButton,
          isFavorite ? styles.favorited : styles.notFavorited
        ]}
        onPress={toggleFavorite}
      >
        <Ionicons 
          name={isFavorite ? 'heart' : 'heart-outline'} 
          size={24} 
          color={isFavorite ? 'white' : '#007AFF'} 
        />
        <Text style={[
          styles.favoriteButtonText,
          isFavorite ? styles.favoritedText : styles.notFavoritedText
        ]}>
          {isFavorite ? 'Remove Favorite' : 'Add to Favorites'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f8f9fa',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    marginRight: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    flex: 1,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingVertical: 8,
  },
  label: {
    fontSize: 16,
    color: '#6c757d',
  },
  value: {
    fontSize: 16,
    fontWeight: '500',
  },
  positive: {
    color: '#28a745',
  },
  negative: {
    color: '#dc3545',
  },
  error: {
    color: '#dc3545',
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  favoriteButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  favorited: {
    backgroundColor: '#dc3545',
  },
  notFavorited: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  favoriteButtonText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '500',
  },
  favoritedText: {
    color: 'white',
  },
  notFavoritedText: {
    color: '#007AFF',
  },
});

export default CryptoDetailScreen;