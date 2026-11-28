import AsyncStorage from '@react-native-async-storage/async-storage';

/** iOS / Android — AsyncStorage native module */
export const persistentStorage = {
  getItem: (key: string) => AsyncStorage.getItem(key),
  setItem: (key: string, value: string) => AsyncStorage.setItem(key, value),
  removeItem: (key: string) => AsyncStorage.removeItem(key),
};
