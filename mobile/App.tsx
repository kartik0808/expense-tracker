import React from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import ExpenseTrackerScreen from './src/screens/ExpenseTrackerScreen';

const App: React.FC = () => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ExpenseTrackerScreen />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#020617',
  },
});

export default App;


