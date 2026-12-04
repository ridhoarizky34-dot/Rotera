import type {PackageBundle} from '../types/rotera';

export const PACKAGES: PackageBundle[] = [
  {
    id: 'PKG-01',
    name: 'Paket Konser Chic',
    occasionTag: 'Konser & Festival',
    description:
      'Kombinasi nyaman untuk berdiri seharian di venue konser: atasan puff sleeve, celana cargo fungsional, sneakers putih, kacamata retro, dan shoulder bag ringkas.',
    itemIds: ['B04', 'C04', 'S04', 'SG01', 'A01'],
    price3Days: 195000,
    coverImage: '/src/assets/images/products/B04_1.jpg',
  },
  {
    id: 'PKG-02',
    name: 'Paket Garden Event',
    occasionTag: 'Event & Pesta Siang',
    description:
      'Set lengkap bernuansa segar untuk acara outdoor, bridal shower, atau garden party: floral dress, heels klasik, mini bag, jepit pita, dan cat-eye glasses.',
    itemIds: ['D02', 'S01', 'A01', 'A04', 'SG02'],
    price3Days: 210000,
    coverImage: '/src/assets/images/products/D02_1.jpg',
  },
  {
    id: 'PKG-03',
    name: 'Paket Gala & Dinner',
    occasionTag: 'Event Formal & Malam',
    description:
      'Tampilan malam yang berkelas dan effortless: gaun satin panjang, heels runcing, handbag klasik, dan kalung mutiara elegan.',
    itemIds: ['D03', 'S01', 'A02', 'A03'],
    price3Days: 205000,
    coverImage: '/src/assets/images/products/D03_1.jpg',
  },
  {
    id: 'PKG-04',
    name: 'Paket Campus & Weekend',
    occasionTag: 'Smart Casual & Harian',
    description:
      'Gaya rapi ala editorial harian untuk presentasi kampus atau agenda akhir pekan: ruffle blouse, wide leg pants, Mary Jane shoes, dan belt minimalis.',
    itemIds: ['B01', 'C01', 'S02', 'A05'],
    price3Days: 150000,
    coverImage: '/src/assets/images/products/B01_1.jpg',
  },
];
