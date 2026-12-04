export interface DummyReplyResult {
  reply: string;
  ticketId?: string;
}

export function generateDummyReply(
  channel: 'seller' | 'priority',
  message: string,
  context?: {orderId?: string; issueType?: string},
): DummyReplyResult {
  const lower = message.toLowerCase();

  if (channel === 'priority') {
    const ticketSuffix = Math.floor(1000 + Math.random() * 9000);
    const ticketId = `TKT-RTR-${ticketSuffix}`;
    const orderTag = context?.orderId ? ` terkait pesanan ${context.orderId}` : '';
    const issueTag = context?.issueType ? ` (${context.issueType})` : '';

    if (lower.includes('rusak') || lower.includes('cacat') || lower.includes('kurang')) {
      return {
        ticketId,
        reply: `Halo Kak, laporan prioritas Anda${orderTag}${issueTag} sudah diterima dengan nomor tiket ${ticketId}. Tim QC ROTERA akan segera mengirim unit pengganti atau memproses refund 100% dalam 1×24 jam. Mohon simpan kemasan paketnya ya.`,
      };
    }
    if (lower.includes('size') || lower.includes('ukuran') || lower.includes('kebesaran') || lower.includes('kekecilan')) {
      return {
        ticketId,
        reply: `Siap Kak, tiket prioritas ${ticketId} untuk penukaran ukuran${orderTag} telah aktif. Kami bantu cek ketersediaan size pengganti dan atur penjemputan kurir secepatnya tanpa biaya tambahan.`,
      };
    }
    if (lower.includes('va') || lower.includes('bayar') || lower.includes('transfer')) {
      return {
        ticketId,
        reply: `Terima kasih telah menghubungi Priority CS ROTERA. Tiket ${ticketId}${orderTag} telah dibuat untuk pengecekan Virtual Account (BRI/BNI/BCA/Mandiri). Status pembayaran biasanya terverifikasi otomatis dalam 1–3 menit.`,
      };
    }
    return {
      ticketId,
      reply: `Halo Kak, Anda terhubung dengan Priority Customer Service ROTERA. Tiket prioritas ${ticketId}${orderTag}${issueTag} sudah kami catat dan tim spesialis kami sedang menindaklanjuti solusi terbaiknya untuk Anda.`,
    };
  }

  // Contact Seller contextual replies
  if (lower.includes('stok') || lower.includes('ready') || lower.includes('tersedia')) {
    return {
      reply:
        'Halo Kak! Semua koleksi di katalog ROTERA saat ini berstatus ready untuk disewa 3 hari atau 7 hari. Untuk paketan konser & event, ukuran setiap item bisa dipilih langsung di detail paket ya.',
    };
  }
  if (lower.includes('size') || lower.includes('ukuran') || lower.includes('muat') || lower.includes('lingkar')) {
    return {
      reply:
        'Untuk ukuran, Atasan/Dress tersedia S–XL (lingkar dada 80–100 cm), Celana/Rok S–XL (lingkar pinggang 64–84 cm), dan Sepatu ukuran 36–40. Kakak bisa cek detail cm lengkapnya di menu Panduan Ukuran.',
    };
  }
  if (lower.includes('kirim') || lower.includes('kurir') || lower.includes('gosend') || lower.includes('jadwal')) {
    return {
      reply:
        'Pengiriman tersedia via GoSend Instant (tiba hari yang sama) maupun Reguler (SiCepat, J&T, JNE). Pesanan yang dibayar sebelum pukul 15.00 WIB akan diproses di hari yang sama ya Kak!',
    };
  }
  if (lower.includes('paket') || lower.includes('konser') || lower.includes('event')) {
    return {
      reply:
        'Paketan ROTERA (Konser Chic, Garden Event, Gala & Dinner, Campus & Weekend) sudah lebih hemat hingga Rp30.000 dibanding sewa satuan, dan ukuran tiap baju, celana, serta sepatunya bisa diatur per item!',
    };
  }
  return {
    reply:
      'Terima kasih sudah menghubungi Tim Kurasi ROTERA! Pesan Anda sudah kami terima—ada item tertentu atau tanggal acara yang sedang Kakak persiapkan supaya kami bantu rekomendasikan padu padannya?',
  };
}
