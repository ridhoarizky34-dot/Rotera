import type {CourierOption, VirtualAccountBank} from '../types/rotera';

export const COLOR_HEX_MAP: Record<string, string> = {
  Cream: '#F5EBDD',
  Nude: '#E6CBB9',
  Beige: '#D9C3A8',
  Champagne: '#E8D4BE',
  White: '#FFFFFF',
  Silver: '#D6D9DE',
  Pearl: '#F3EFEA',
  Lavender: '#D4C4E3',
  Pink: '#EBCBD0',
  'Dusty Pink': '#E4B8BF',
  Red: '#C94A4A',
  'Sky Blue': '#B6D4E8',
  Blue: '#4A77A8',
  'Light Blue': '#8FB5DA',
  Navy: '#183D69',
  Olive: '#6E7B4F',
  Grey: '#7A7E85',
  Brown: '#7B5438',
  Gold: '#C8A24D',
  Black: '#1F2328',
};

export const REFERENSI_WARNA = [
  {name: 'Cream', hex: COLOR_HEX_MAP.Cream},
  {name: 'Nude', hex: COLOR_HEX_MAP.Nude},
  {name: 'Lavender', hex: COLOR_HEX_MAP.Lavender},
  {name: 'Dusty Pink', hex: COLOR_HEX_MAP['Dusty Pink']},
  {name: 'Sky Blue', hex: COLOR_HEX_MAP['Sky Blue']},
  {name: 'Sage', hex: '#A6B8A0'},
  {name: 'Navy', hex: COLOR_HEX_MAP.Navy},
  {name: 'Black', hex: COLOR_HEX_MAP.Black},
];

export const SIZE_GUIDE_TOPS_DRESS = [
  {size: 'S', chest: '80–84 cm', waist: '64–68 cm'},
  {size: 'M', chest: '85–89 cm', waist: '69–73 cm'},
  {size: 'L', chest: '90–94 cm', waist: '74–78 cm'},
  {size: 'XL', chest: '95–100 cm', waist: '79–84 cm'},
];

export const SIZE_GUIDE_BOTTOMS = [
  {size: 'S', waist: '64–68 cm', hip: '88–92 cm'},
  {size: 'M', waist: '69–73 cm', hip: '93–97 cm'},
  {size: 'L', waist: '74–78 cm', hip: '98–102 cm'},
  {size: 'XL', waist: '79–84 cm', hip: '103–108 cm'},
];

export const SHOE_SIZES = ['36', '37', '38', '39', '40'];

export const TERMS_AND_CONDITIONS = [
  'Penyewa wajib mengisi informasi identitas dan alamat dengan benar.',
  'Penyewaan memiliki durasi minimal 3 hari.',
  'Pembayaran dilakukan sebelum barang dikirim atau diambil.',
  'Penyewa wajib memeriksa ukuran dan kondisi barang sebelum menyelesaikan pesanan.',
  'Barang wajib dikembalikan sesuai tanggal yang ditentukan.',
  'Keterlambatan pengembalian dikenakan biaya Rp10.000 per hari.',
  'Kerusakan atau kehilangan barang akan dikenakan biaya penggantian sesuai tingkat kerusakan atau nilai barang.',
  'Deposit, jika diberlakukan, dikembalikan setelah barang diperiksa dan kewajiban penyewa diselesaikan.',
  'Pembatalan dan pengembalian dana mengikuti kebijakan pembatalan ROTERA yang diinformasikan sebelum pembayaran.',
  'Penyewa dianggap menyetujui ketentuan setelah mencentang kotak persetujuan.',
];

export const COURIER_OPTIONS: CourierOption[] = [
  {
    id: 'gosend',
    type: 'Instan',
    name: 'GoSend Instant',
    eta: 'Tiba hari yang sama (2–4 jam)',
    fee: 25000,
  },
  {
    id: 'sicepat',
    type: 'Reguler',
    name: 'SiCepat Reguler',
    eta: 'Estimasi 2–3 hari kerja',
    fee: 12000,
  },
  {
    id: 'jnt',
    type: 'Reguler',
    name: 'J&T Express',
    eta: 'Estimasi 2–3 hari kerja',
    fee: 14000,
  },
  {
    id: 'jne',
    type: 'Reguler',
    name: 'JNE Reguler',
    eta: 'Estimasi 2–3 hari kerja',
    fee: 15000,
  },
];

export const VA_BANKS: VirtualAccountBank[] = [
  {code: 'BRI', name: 'BRI Virtual Account (BRIVA)', prefix: '88810', accentBg: '#D9E5F2'},
  {code: 'BNI', name: 'BNI Virtual Account', prefix: '88080', accentBg: '#F5EBDD'},
  {code: 'BCA', name: 'BCA Virtual Account', prefix: '39010', accentBg: '#D9E5F2'},
  {code: 'Mandiri', name: 'Mandiri Virtual Account', prefix: '89008', accentBg: '#F5EBDD'},
];
