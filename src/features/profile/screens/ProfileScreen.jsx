import { useEffect, useState } from 'react';
import { View, Text, TextInput, Image, Pressable, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { getAuthToken } from '@/core/http/authSession';
import Button from '@/shared/components/ui/Button';
import Card from '@/shared/components/ui/Card';
import { ErrorView } from '@/shared/components/ui/StateViews';
import { useTheme } from '@/shared/theme/colors';
import { getProfilePictureUrl } from '../api';
import { useProfile } from '../hooks/useProfile';

const THEME_OPTIONS = [
  { value: 'system', label: 'Sistema', icon: 'smartphone' },
  { value: 'light', label: 'Claro', icon: 'sun' },
  { value: 'dark', label: 'Oscuro', icon: 'moon' },
];

function Avatar({ profile, size = 112 }) {
  const { colors } = useTheme();
  const pictureUrl = getProfilePictureUrl(profile.profileImageUrl);
  const initials = `${profile.firstname?.[0] ?? ''}${profile.lastname?.[0] ?? ''}`.toUpperCase();
  const shape = { width: size, height: size, borderRadius: size / 2 };

  if (pictureUrl) {
    return (
      <Image
        source={{ uri: pictureUrl, headers: { Authorization: `Bearer ${getAuthToken()}` } }}
        style={{ ...shape, backgroundColor: colors.subtle }}
      />
    );
  }

  return (
    <View style={{ ...shape, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: size / 2.8, fontWeight: '700', color: colors.primaryStrong }}>{initials || '?'}</Text>
    </View>
  );
}

function Field({ label, value, onChangeText, editable = true, hint }) {
  const { colors } = useTheme();
  return (
    <View className="mb-4">
      <Text className="text-sm font-semibold mb-1" style={{ color: colors.ink }}>{label}</Text>
      <View
        className="flex-row items-center rounded-lg px-3"
        style={{
          borderWidth: 1,
          borderColor: colors.lineStrong,
          backgroundColor: editable ? colors.surface : colors.subtle,
        }}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          editable={editable}
          maxLength={100}
          style={{ flex: 1, paddingVertical: 10, color: editable ? colors.ink : colors.muted }}
          placeholderTextColor={colors.muted}
        />
        {!editable ? <Feather name="lock" size={16} color={colors.muted} /> : null}
      </View>
      {hint ? <Text className="text-xs mt-1" style={{ color: colors.muted }}>{hint}</Text> : null}
    </View>
  );
}

/** Selector de tema. Funciona aunque no haya conexión (no depende del perfil). */
function AppearanceCard() {
  const { colors, preference, setPreference } = useTheme();

  return (
    <Card title="Apariencia" icon="eye">
      <View className="flex-row rounded-lg p-1" style={{ backgroundColor: colors.subtle }}>
        {THEME_OPTIONS.map(option => {
          const active = preference === option.value;
          return (
            <Pressable
              key={option.value}
              onPress={() => setPreference(option.value)}
              className="flex-1 flex-row items-center justify-center py-2 rounded-md"
              style={{ backgroundColor: active ? colors.surface : 'transparent' }}
              accessibilityState={{ selected: active }}
            >
              <Feather name={option.icon} size={14} color={active ? colors.primary : colors.muted} />
              <Text className="ml-1 text-sm font-semibold" style={{ color: active ? colors.primary : colors.muted }}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text className="text-xs mt-2" style={{ color: colors.muted }}>
        "Sistema" usa el modo claro u oscuro configurado en el teléfono.
      </Text>
    </Card>
  );
}

export default function ProfileScreen() {
  const { colors } = useTheme();
  const { profile, loading, error, reload, saving, saveNames, changePicture, removePicture } = useProfile();
  const [firstname, setFirstname] = useState('');
  const [lastname, setLastname] = useState('');

  useEffect(() => {
    if (profile) {
      setFirstname(profile.firstname);
      setLastname(profile.lastname);
    }
  }, [profile]);

  const changed = profile && (firstname.trim() !== profile.firstname || lastname.trim() !== profile.lastname);
  const valid = firstname.trim() && lastname.trim();

  const handle = async (action, successMessage) => {
    try {
      const done = await action();
      if (done !== false && successMessage) {
        Toast.show({ type: 'success', text1: 'Listo', text2: successMessage });
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'No se pudo completar la acción');
    }
  };

  const confirmRemovePicture = () =>
    Alert.alert('Quitar foto', '¿Quieres quitar tu foto de perfil?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Quitar', style: 'destructive', onPress: () => handle(removePicture, 'Se quitó tu foto de perfil.') },
    ]);

  const hasPicture = Boolean(profile && getProfilePictureUrl(profile.profileImageUrl));

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.canvas }}
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
    >
      {loading && !profile ? (
        <View className="py-16 items-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error && !profile ? (
        <View style={{ height: 260 }}>
          <ErrorView message={error} onRetry={reload} />
        </View>
      ) : profile ? (
        <>
          <View className="items-center mb-6">
            <Avatar profile={profile} />
            <Text className="text-xl font-bold mt-3" style={{ color: colors.ink }}>{profile.fullname}</Text>
            <View className="flex-row mt-3" style={{ gap: 16 }}>
              <Pressable onPress={() => handle(changePicture, 'Tu foto de perfil se actualizó.')} disabled={saving} className="flex-row items-center">
                <Feather name="camera" size={16} color={colors.primary} />
                <Text className="ml-1 font-semibold" style={{ color: colors.primary }}>Cambiar foto</Text>
              </Pressable>
              {hasPicture ? (
                <Pressable onPress={confirmRemovePicture} disabled={saving} className="flex-row items-center">
                  <Feather name="trash-2" size={16} color={colors.danger} />
                  <Text className="ml-1 font-semibold" style={{ color: colors.danger }}>Quitar</Text>
                </Pressable>
              ) : null}
            </View>
          </View>

          <Card title="Datos personales" icon="user">
            <Field label="Nombres" value={firstname} onChangeText={setFirstname} editable={!saving} />
            <Field label="Apellidos" value={lastname} onChangeText={setLastname} editable={!saving} />
            <Field
              label="Correo"
              value={profile.email}
              editable={false}
              hint="El correo es el de tu cuenta de Google y no se puede cambiar."
            />

            <Button
              onPress={() => handle(() => saveNames({ firstname: firstname.trim(), lastname: lastname.trim() }), 'Tus datos se guardaron.')}
              disabled={!changed || !valid}
              loading={saving}
            >
              Guardar cambios
            </Button>
          </Card>
        </>
      ) : null}

      <AppearanceCard />
    </ScrollView>
  );
}
