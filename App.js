import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from './screens/HomeScreen';
import CryptoDetailScreen from './screens/CryptoDetailScreen';
import FavoritesScreen from './screens/FavoritesScreen';


const Stack = createStackNavigator();

const App = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ title: 'Crypto Exchanges' }}
        />
        <Stack.Screen 
          name="CryptoDetail" 
          component={CryptoDetailScreen} 
          options={{ title: 'Crypto Details' }}
        />
        <Stack.Screen name="Favorites" component={FavoritesScreen} options={{title: 'Favorites'}} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};


export default App;