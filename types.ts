
export interface IdentityForm {
  jenjang: string;
  instansi: string;
  namaGuru: string;
  nipGuru: string;
  namaKepalaSekolah: string;
  nipKepalaSekolah: string;
  mataPelajaran: string;
  kelasSemester: string;
  elemenCP: string;
  alokasiWaktu: string;
  jumlahPertemuan: number;
}

export interface LearningActivity {
  pertemuanKe: number;
  pendahuluan: { deskripsi: string; durasi: string };
  dalami: { deskripsi: string; durasi: string };
  terapkan: { deskripsi: string; durasi: string };
  tularkan: { deskripsi: string; durasi: string };
  inovasi: { deskripsi: string; durasi: string };
  penutup: { deskripsi: string; durasi: string };
}

export interface GeneratedModule {
  identitas: IdentityForm;
  identifikasiMurid: string;
  profilPancasila: string[];
  tujuanPembelajaran: string;
  pemantik: string;
  kegiatanPembelajaran: LearningActivity[];
  refleksi: string;
  asesmen: string;
  mediaSumberBelajar: string;
}

export enum AuthStatus {
  LOGGED_OUT,
  LOGGED_IN
}
