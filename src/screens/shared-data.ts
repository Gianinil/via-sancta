import type { ImageSourcePropType } from 'react-native';

export const saintImages = {
  francis: require('../assets/saints/saint-francis.png') as ImageSourcePropType,
  teresa: require('../assets/saints/saint-teresa.png') as ImageSourcePropType,
  joseph: require('../assets/saints/saint-joseph.png') as ImageSourcePropType,
  rosario: require('../assets/saints/nossa-senhora-rosario.png') as ImageSourcePropType,
  antonio: require('../assets/saints/santo-antonio.png') as ImageSourcePropType,
  coracao: require('../assets/saints/sagrado-coracao.png') as ImageSourcePropType,
  misericordia: require('../assets/saints/divina-misericordia.png') as ImageSourcePropType,
};

export function capitalizeFirst(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export type EssentialPrayer = {
  key: string;
  title: string;
  text: string;
};

export const essentialPrayers: EssentialPrayer[] = [
  {
    key: 'sinal-da-cruz',
    title: 'Sinal da Cruz',
    text: 'Em nome do Pai, e do Filho, e do Espírito Santo. Amém.',
  },
  {
    key: 'pai-nosso',
    title: 'Pai-Nosso',
    text: 'Pai nosso que estais nos céus, santificado seja o vosso nome; venha a nós o vosso reino; seja feita a vossa vontade, assim na terra como no céu. O pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.',
  },
  {
    key: 'ave-maria',
    title: 'Ave-Maria',
    text: 'Ave Maria, cheia de graça, o Senhor é convosco; bendita sois vós entre as mulheres, e bendito é o fruto do vosso ventre, Jesus. Santa Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora da nossa morte. Amém.',
  },
  {
    key: 'gloria',
    title: 'Glória ao Pai',
    text: 'Glória ao Pai, ao Filho e ao Espírito Santo. Como era no princípio, agora e sempre. Amém.',
  },
  {
    key: 'salve-rainha',
    title: 'Salve Rainha',
    text: 'Salve, Rainha, Mãe de misericórdia, vida, doçura, esperança nossa, salve! A vós bradamos, os degredados filhos de Eva. A vós suspiramos, gemendo e chorando neste vale de lágrimas. Eia, pois, advogada nossa, esses vossos olhos misericordiosos a nós volvei. E, depois deste desterro, mostrai-nos Jesus, bendito fruto do vosso ventre. Ó clemente, ó piedosa, ó doce sempre Virgem Maria.',
  },
  {
    key: 'ato-contricao',
    title: 'Ato de Contrição',
    text: 'Meu Deus, eu me arrependo de todo o coração por todos os meus pecados, e os detesto, porque temo a perda do céu e as penas do inferno, mas principalmente porque ofendi a Vós, meu Deus, que sois todo bom e mereceis todo o meu amor. Proponho firmemente, com o auxílio da vossa graça, não mais pecar e fugir das ocasiões próximas de pecado. Amém.',
  },
  {
    key: 'angelus',
    title: 'Angelus',
    text: 'O Anjo do Senhor anunciou a Maria, e ela concebeu do Espírito Santo. Eis aqui a serva do Senhor, faça-se em mim segundo a vossa palavra. E o Verbo se fez carne e habitou entre nós. Rogai por nós, Santa Mãe de Deus, para que sejamos dignos das promessas de Cristo. Oremos: infundi, Senhor, a vossa graça em nossas almas, para que nós, que pela anunciação do Anjo conhecemos a encarnação de vosso Filho, pela sua paixão e morte na cruz sejamos conduzidos à glória da ressurreição. Por Cristo, Senhor nosso. Amém.',
  },
  {
    key: 'ato-fe-esperanca-caridade',
    title: 'Atos de Fé, Esperança e Caridade',
    text: 'Meu Deus, eu creio, espero e amo, e quero tudo o que fizer, dizer e pensar seja para a vossa maior honra e glória. Creio, Senhor, mas aumentai a minha fé. Espero, Senhor, mas fortalecei a minha esperança. Amo-vos, Senhor, mas aumentai o meu amor. Amém.',
  },
];
