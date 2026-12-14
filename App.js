import React from 'react';
import { View, Text } from 'react-native';

export default function App() {
  return (
    <View style={{ flex: 1, backgroundColor: '#0A2540', justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ color: '#fff', fontSize: 22, fontWeight: 'bold' }}>PETIT CHEF BOT</Text>
      <Text style={{ color: '#fff', marginTop: 10 }}>Test - Si tu vois ça, ça marche</Text>
    </View>
  );
}
