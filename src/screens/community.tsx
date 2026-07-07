import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import { CheckCircle2, Church, Cross, Heart, MapPin, Sun, Users } from 'lucide-react-native';
import { Linking, Text, TextInput, View } from 'react-native';
import { IconIllustration, PageHeader, PremiumCard, PrimaryButton, SimpleRow } from '../components';
import { hapticSuccess } from '../haptics';
import { addIntention, loadIntentions, makeLocalId, type Intention } from '../storage';
import { colors, fonts, radius, spacing } from '../theme';
import { saintImages } from './shared-data';
import {
  Content,
  ModalSheet,
  NoticeModal,
  QuietPill,
  SaintFeatureCard,
  SectionHeader,
  type Notice,
} from './shared-components';
import { styles } from './styles';

type NearestChurch = {
  name: string;
  latitude: number;
  longitude: number;
  distanceLabel: string;
  address?: string;
};

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function distanceInMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const earthRadius = 6371000;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.max(10, Math.round(meters / 10) * 10)} m`;
  }
  return `${(meters / 1000).toFixed(1).replace('.', ',')} km`;
}

// Free, keyless lookup against OpenStreetMap's public Overpass API — no
// billing, no API key to protect, no server needed. Coverage depends on how
// well each area is mapped in OSM, so this can legitimately come back empty
// in places with sparse data; callers must handle that.
async function findNearestCatholicChurch(latitude: number, longitude: number): Promise<NearestChurch | null> {
  const radiusMeters = 6000;
  const query = `[out:json][timeout:8];(node(around:${radiusMeters},${latitude},${longitude})["amenity"="place_of_worship"]["denomination"="catholic"];way(around:${radiusMeters},${latitude},${longitude})["amenity"="place_of_worship"]["denomination"="catholic"];);out center 20;`;

  const response = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    body: query,
  });

  if (!response.ok) {
    throw new Error(`overpass_http_${response.status}`);
  }

  const data = await response.json();
  const elements: Array<{
    lat?: number;
    lon?: number;
    center?: { lat: number; lon: number };
    tags?: Record<string, string>;
  }> = data.elements ?? [];

  let nearest: { name: string; lat: number; lon: number; address?: string; distance: number } | null = null;

  for (const element of elements) {
    const name = element.tags?.name;
    const lat = element.lat ?? element.center?.lat;
    const lon = element.lon ?? element.center?.lon;

    if (!name || lat == null || lon == null) {
      continue;
    }

    const distance = distanceInMeters(latitude, longitude, lat, lon);

    if (!nearest || distance < nearest.distance) {
      const street = element.tags?.['addr:street'];
      const number = element.tags?.['addr:housenumber'];
      nearest = {
        name,
        lat,
        lon,
        address: street ? `${street}${number ? `, ${number}` : ''}` : undefined,
        distance,
      };
    }
  }

  if (!nearest) {
    return null;
  }

  return {
    name: nearest.name,
    latitude: nearest.lat,
    longitude: nearest.lon,
    distanceLabel: formatDistance(nearest.distance),
    address: nearest.address,
  };
}

export function CommunityScreen() {
  const [intentionOpen, setIntentionOpen] = useState(false);
  const [findingChurch, setFindingChurch] = useState(false);
  const [nearestChurch, setNearestChurch] = useState<NearestChurch | null>(null);
  const [searchFailed, setSearchFailed] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [intentions, setIntentions] = useState<Intention[]>([]);

  useEffect(() => {
    loadIntentions().then(setIntentions);
  }, []);

  function refreshIntentions() {
    loadIntentions().then(setIntentions);
  }

  function openChurchInMaps(church: NearestChurch) {
    const query = encodeURIComponent(church.name);
    Linking.openURL(`https://www.google.com/maps/search/${query}/@${church.latitude},${church.longitude},17z`);
  }

  async function findNearestChurch() {
    if (findingChurch) {
      return;
    }

    setFindingChurch(true);
    setSearchFailed(false);

    try {
      const permission = await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        setNotice({
          title: 'Localização necessária',
          body: 'Para encontrar uma igreja próxima, permita o acesso à sua localização nas permissões do aparelho.',
          action: 'Entendi',
        });
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude } = position.coords;
      const church = await findNearestCatholicChurch(latitude, longitude);

      if (!church) {
        setSearchFailed(true);
        setNearestChurch(null);
        const query = encodeURIComponent('igreja católica');
        // Fire-and-forget: don't await opening the map — a blocked/slow
        // popup must never keep the button stuck on "Localizando...".
        Linking.openURL(`https://www.google.com/maps/search/${query}/@${latitude},${longitude},15z`).catch(() => {});
        return;
      }

      setNearestChurch(church);
      hapticSuccess();
    } catch {
      setSearchFailed(true);
      setNearestChurch(null);
      setNotice({
        title: 'Não foi possível localizar',
        body: 'Confira se a localização está ativa no aparelho e tente novamente. Em último caso, abra o mapa e pesquise por igreja católica perto de mim.',
        action: 'Entendi',
      });
    } finally {
      setFindingChurch(false);
    }
  }

  return (
    <>
      <PageHeader title="Comunidade" subtitle="Intenções, paróquia e serviço." Icon={Users} />
      <Content>
        <SaintFeatureCard
          eyebrow="Comunhão dos santos"
          title="Uma intenção para hoje"
          body="Reze por alguém ou guarde uma intenção privada, sem exposição."
          action="Adicionar intenção"
          image={saintImages.antonio}
          tone="emerald"
          onPress={() => setIntentionOpen(true)}
        />

        <PremiumCard
          style={[styles.parishCard, nearestChurch && styles.nearbyChurchCardFound]}
          onPress={
            nearestChurch
              ? () => openChurchInMaps(nearestChurch)
              : searchFailed
                ? undefined
                : () =>
                    setNotice({
                      title: 'Ainda não localizada',
                      body: 'Toque em "Usar localização" logo abaixo para encontrar a paróquia católica mais próxima de você, com dados reais do OpenStreetMap.',
                      action: 'Entendi',
                    })
          }
        >
          <View style={styles.flex}>
            <Text style={styles.eyebrow}>Paróquia mais próxima</Text>
            <Text style={styles.cardHeading}>
              {nearestChurch ? nearestChurch.name : findingChurch ? 'Localizando...' : 'Ainda não localizada'}
            </Text>
            <Text style={styles.body}>
              {nearestChurch
                ? `${nearestChurch.distanceLabel} de você${nearestChurch.address ? ` · ${nearestChurch.address}` : ''} · toque para abrir no mapa`
                : searchFailed
                  ? 'Não encontramos uma paróquia católica catalogada perto de você. Abrimos o mapa para você buscar manualmente.'
                  : 'Toque em "Usar localização" para encontrar com dados reais do OpenStreetMap.'}
            </Text>
          </View>
          <IconIllustration Icon={nearestChurch ? CheckCircle2 : Church} size={22} color={colors.terracotta} />
        </PremiumCard>

        <PremiumCard style={styles.nearbyChurchCard} tone="warm">
          <IconIllustration Icon={MapPin} size={22} color={colors.navy} />
          <View style={styles.flex}>
            <Text style={styles.eyebrow}>Localização</Text>
            <Text style={styles.rowTitle}>
              {nearestChurch ? 'Buscar novamente' : 'Encontrar igreja católica próxima'}
            </Text>
            <Text style={styles.body}>
              Usa sua localização para buscar paróquias reais perto de você (fonte: OpenStreetMap).
            </Text>
          </View>
          <PrimaryButton
            label={findingChurch ? 'Localizando...' : 'Usar localização'}
            variant="navy"
            onPress={findNearestChurch}
          />
        </PremiumCard>

        <SectionHeader title="Suas intenções" action="Adicionar intenção" />
        {intentions.length === 0 ? (
          <PremiumCard style={styles.emptyStateCard}>
            <IconIllustration Icon={Heart} size={20} />
            <Text style={[styles.body, styles.emptyStateText]}>
              Você ainda não adicionou uma intenção. Comece por uma pessoa ou situação.
            </Text>
          </PremiumCard>
        ) : (
          intentions.slice(0, 5).map((intention) => (
            <SimpleRow
              key={intention.id}
              title={intention.text}
              subtitle={`Privacidade: ${intention.privacy}`}
              Icon={Cross}
              onPress={() => setIntentionOpen(true)}
            />
          ))
        )}
        <SimpleRow
          title="Adicionar nova intenção"
          subtitle="Uma pessoa ou situação para levar à oração."
          Icon={Cross}
          onPress={() => setIntentionOpen(true)}
        />

        <SectionHeader title="Ações concretas" />
        <SimpleRow
          title="Preparar a missa"
          subtitle="Leituras e uma intenção para levar."
          Icon={Sun}
          right="Domingo"
          onPress={() =>
            setNotice({
              title: 'Preparar a missa',
              body: 'Leve uma intenção concreta e leia o Evangelho antes da celebração.',
              action: 'Entendi',
            })
          }
        />
        <IntentionModal visible={intentionOpen} onClose={() => setIntentionOpen(false)} onSaved={refreshIntentions} />
        <NoticeModal notice={notice} onClose={() => setNotice(null)} />
      </Content>
    </>
  );
}

function IntentionModal({
  visible,
  onClose,
  onSaved,
}: {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [privacy, setPrivacy] = useState('Apenas eu');
  const [text, setText] = useState('');

  useEffect(() => {
    if (visible) {
      setText('');
      setPrivacy('Apenas eu');
    }
  }, [visible]);

  async function handleSave() {
    const trimmed = text.trim();

    if (!trimmed) {
      onClose();
      return;
    }

    await addIntention({
      id: makeLocalId(),
      text: trimmed,
      privacy,
      createdAt: new Date().toISOString(),
    });

    hapticSuccess();
    onSaved();
    onClose();
  }

  return (
    <ModalSheet visible={visible} onClose={onClose} title="Nova intenção" subtitle="Privada por padrão. Compartilhe só se quiser.">
      <View style={styles.chipRow}>
        {['Apenas eu', 'Anônima', 'Grupo'].map((item) => (
          <QuietPill key={item} active={privacy === item} onPress={() => setPrivacy(item)}>
            {item}
          </QuietPill>
        ))}
      </View>
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="Por quem ou por qual situação você quer rezar?"
        placeholderTextColor={colors.muted}
        style={styles.diaryInput}
        multiline
        textAlignVertical="top"
        accessibilityLabel="Texto da intenção de oração"
      />
      <PrimaryButton label="Salvar intenção" onPress={handleSave} />
    </ModalSheet>
  );
}
