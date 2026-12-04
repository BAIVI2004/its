import { router } from 'expo-router';
import { AppButton } from '@/components/AppButton';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';

/** Prácticas de la cursada (cámara, galería y QR). No dependen del backend. */
export default function Practices() {
  return (
    <Screen scroll>
      <SectionHeader
        title="Prácticas de la cursada"
        subtitle="Cámara, galería, procesamiento de imágenes y lectura de QR."
      />
      <AppButton
        title="Cámara y galería"
        variant="secondary"
        onPress={() => router.push('/media-demo')}
        style={{ marginBottom: 10 }}
      />
      <AppButton
        title="Cámara propia (CameraView)"
        variant="secondary"
        onPress={() => router.push('/camera-preview')}
      />
    </Screen>
  );
}
