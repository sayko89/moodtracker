import { Alert, Platform } from 'react-native';

/** Alert.alert does nothing on react-native-web, so the browser dialog is used there. */
export const confirmDestructive = (
  title: string,
  message: string,
  confirmLabel: string,
  onConfirm: () => void
): void => {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
};
