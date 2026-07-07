# Via Sancta

Um app de vida espiritual católica: calendário litúrgico, orações, formação doutrinária e vida comunitária, tudo offline no seu celular.

## O que tem

- **Hoje** — calendário litúrgico calculado (Páscoa via computus, Quaresma/Advento/Tempo Pascal derivados a partir dela), ~34 solenidades e festas fixas, mistério do rosário do dia, trecho do Evangelho, e busca da igreja católica mais próxima usando geolocalização real (`expo-location` + Overpass API do OpenStreetMap).
- **Rezar** — biblioteca de orações (terço, adoração, novena, oração para ansiedade, preparação de confissão), modo oração, diário espiritual, intenções e lembretes.
- **Caminho** — vidas de santos.
- **Aprender** — "Lumen": perguntas e respostas de doutrina católica, com aprofundamento, classificação de autoridade (dogma, doutrina, disciplina, opinião teológica) e fontes citadas (Catecismo, Escritura, concílios).
- **Comunidade** — vida em comunidade de fé.

Tudo funciona offline: preferências, diário, intenções e lembretes ficam salvos localmente no aparelho (`AsyncStorage`), sem backend próprio.

## Stack

- [Expo](https://expo.dev) SDK 54 · React Native 0.81 · React 19 · TypeScript
- [Expo Router](https://docs.expo.dev/router/introduction/) para navegação por arquivos
- `@react-native-async-storage/async-storage` para persistência local
- `expo-location` para a busca de igreja mais próxima
- `expo-haptics`, `expo-linear-gradient`, `react-native-svg`, `lucide-react-native`
- Fontes: Cormorant Garamond (títulos) e Inter (corpo de texto), via `@expo-google-fonts`

## Rodando localmente

```bash
npm install
npm start        # abre o Expo Dev Tools
npm run android   # ou
npm run ios       # ou
npm run web
```

Requer o app **Expo Go** no celular (ou um emulador Android/simulador iOS configurado) para testar em dispositivo.

## Estrutura

```
app/
  _layout.tsx           fontes, tema e o redirecionamento para o onboarding
  onboarding.tsx         rota do onboarding
  (tabs)/
    _layout.tsx           renderiza a tela ativa + BottomNav
    index.tsx             Hoje
    pray.tsx               Rezar
    path.tsx               Caminho
    learn.tsx               Aprender
    community.tsx           Comunidade
src/
  screens/               as cinco telas + onboarding (uma por arquivo)
  components.tsx         componentes de UI compartilhados (ScreenShell, BottomNav, cards, botões...)
  lib/                   lógica pura sem dependência de React Native (calendário litúrgico, geo, texto) — o que tem testes
  theme.ts               paleta clara/escura e preferência de tema
  storage.ts              persistência local (AsyncStorage)
  haptics.ts               feedback tátil
  data.ts                  definição das abas e do plano do dia
assets/saints/          arte das telas do Caminho
docs/
  ux-strategy.md        pensamento de produto por trás de cada aba
  design-system.md       paleta, escala tipográfica e convenções de componente
```

## Testes

```bash
npm test
```

Cobre a lógica pura em `src/lib/` (cálculo do calendário litúrgico via computus e distância haversine). A UI ainda não tem testes.

## Status

Em desenvolvimento pessoal.
