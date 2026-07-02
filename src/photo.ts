import { Alert } from 'react-native';
import {
  launchCamera,
  launchImageLibrary,
  type ImagePickerResponse,
  type CameraOptions,
} from 'react-native-image-picker';

const OPTIONS: CameraOptions = {
  mediaType: 'photo',
  quality: 0.7,
  maxWidth: 1280,
  maxHeight: 1280,
  saveToPhotos: false,
};

function handleResponse(
  res: ImagePickerResponse,
  onPicked: (uri: string) => void,
) {
  if (res.didCancel) {
    return;
  }
  if (res.errorCode) {
    Alert.alert(
      'Could not add photo',
      res.errorMessage ?? `Error: ${res.errorCode}`,
    );
    return;
  }
  const uri = res.assets?.[0]?.uri;
  if (uri) {
    onPicked(uri);
  }
}

/**
 * Prompts the user to take a photo or choose one from their library,
 * then calls onPicked with the selected image's local URI.
 */
export function pickPhoto(onPicked: (uri: string) => void) {
  Alert.alert('Add photo', 'Attach an image to this task', [
    {
      text: 'Take Photo',
      onPress: async () => {
        const res = await launchCamera(OPTIONS);
        handleResponse(res, onPicked);
      },
    },
    {
      text: 'Choose from Library',
      onPress: async () => {
        const res = await launchImageLibrary({ ...OPTIONS, selectionLimit: 1 });
        handleResponse(res, onPicked);
      },
    },
    { text: 'Cancel', style: 'cancel' },
  ]);
}
