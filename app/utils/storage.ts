import AsyncStorage from '@react-native-async-storage/async-storage';

export class StorageManager {
  // Clear all app data (useful for testing or reset functionality)
  static async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.clear();
      console.log('All storage data cleared successfully');
    } catch (error) {
      console.error('Error clearing storage data:', error);
    }
  }

  // Clear only specific keys
  static async clearKeys(keys: string[]): Promise<void> {
    try {
      await AsyncStorage.multiRemove(keys);
      console.log('Specified storage keys cleared successfully');
    } catch (error) {
      console.error('Error clearing specified storage keys:', error);
    }
  }

  // Get all stored keys (useful for debugging)
  static async getAllKeys(): Promise<readonly string[]> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      return keys;
    } catch (error) {
      console.error('Error getting all storage keys:', error);
      return [];
    }
  }

  // Get storage info for debugging
  static async getStorageInfo(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      console.log('Stored keys:', keys);
      
      if (keys.length > 0) {
        const values = await AsyncStorage.multiGet(keys);
        values.forEach(([key, value]: [string, string | null]) => {
          console.log(`${key}:`, value);
        });
      }
    } catch (error) {
      console.error('Error getting storage info:', error);
    }
  }

  // Reset user onboarding (for testing)
  static async resetOnboarding(): Promise<void> {
    try {
      // This will reset the redux-persist state to initial values
      await AsyncStorage.removeItem('persist:root');
      console.log('Onboarding reset successfully');
    } catch (error) {
      console.error('Error resetting onboarding:', error);
    }
  }
}

export default StorageManager;
