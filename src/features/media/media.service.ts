import * as ImagePicker from 'expo-image-picker';
import type { CameraCapturedPicture } from 'expo-camera';
import type { LocalPhoto, PhotoSource } from './media.types';

type PermissionLike = { granted: boolean; canAskAgain?: boolean };

/** Traduce un permiso denegado en un mensaje accionable. */
function permissionDenied(permission: PermissionLike): Error {
  return new Error(
    permission.canAskAgain === false
      ? 'El permiso de cámara está bloqueado. Habilitalo desde los ajustes del sistema.'
      : 'No se concedió permiso para usar la cámara.',
  );
}

/**
 * Normaliza el asset nativo al contrato LocalPhoto.
 *
 * La UI nunca ve `ImagePickerAsset`: así el resto de la app no depende de la
 * forma exacta que devuelve la librería nativa.
 */
function mapAsset(asset: ImagePicker.ImagePickerAsset, source: PhotoSource): LocalPhoto {
  return {
    uri: asset.uri,
    width: asset.width,
    height: asset.height,
    source,
    mimeType: asset.mimeType ?? undefined,
    fileName: asset.fileName ?? undefined,
    fileSize: asset.fileSize,
  };
}

/** Abre el selector de imágenes del sistema. Cancelar devuelve `null`, no un error. */
export async function pickPhoto(): Promise<LocalPhoto | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: false,
    quality: 0.85,
  });

  if (result.canceled || !result.assets?.[0]) return null;
  return mapAsset(result.assets[0], 'library');
}

/** Abre la cámara del sistema y normaliza el resultado. */
export async function takeSystemPhoto(): Promise<LocalPhoto | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) throw permissionDenied(permission);

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    allowsEditing: false,
    quality: 0.85,
  });

  if (result.canceled || !result.assets?.[0]) return null;
  return mapAsset(result.assets[0], 'camera');
}

/** Convierte el resultado de CameraView.takePictureAsync() en LocalPhoto. */
export function fromCameraCapture(capture: CameraCapturedPicture): LocalPhoto {
  return {
    uri: capture.uri,
    width: capture.width,
    height: capture.height,
    source: 'custom-camera',
    mimeType: 'image/jpeg',
  };
}
