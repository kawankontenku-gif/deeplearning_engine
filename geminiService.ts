
import { GoogleGenAI, Type } from "@google/genai";
import { IdentityForm, GeneratedModule } from "./types";

export const generateModulAjar = async (data: IdentityForm): Promise<GeneratedModule> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Buatlah sebuah Modul Ajar Deep Learning yang profesional dan lengkap berdasarkan data identitas berikut:
    Jenjang: ${data.jenjang}
    Instansi: ${data.instansi}
    Mata Pelajaran: ${data.mataPelajaran}
    Kelas/Semester: ${data.kelasSemester}
    Elemen/CP: ${data.elemenCP}
    Alokasi Waktu per Pertemuan: ${data.alokasiWaktu}
    Jumlah Pertemuan: ${data.jumlahPertemuan}

    Gunakan struktur RPP Deep Learning:
    1. Identifikasi Murid (Kesiapan, minat, latar belakang).
    2. Dimensi Profil Pelajar Pancasila.
    3. Tujuan Pembelajaran (HOTS).
    4. Pemantik (Hook).
    5. Kegiatan Pembelajaran Alur PEDATI (Dalami, Terapkan, Tularkan, Inovasi) atau 6C. Analisa alokasi waktu untuk setiap bagian.
    6. Refleksi (Murid & Guru).
    7. Asesmen (Autentik, kognitif, afektif, psikomotorik).
    8. Media & Sumber Belajar.

    Pastikan konten bermutu tinggi, menggunakan bahasa Indonesia yang baik dan benar, serta layak untuk dokumen supervisi.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          identitas: {
            type: Type.OBJECT,
            properties: {
              jenjang: { type: Type.STRING },
              instansi: { type: Type.STRING },
              namaGuru: { type: Type.STRING },
              nipGuru: { type: Type.STRING },
              namaKepalaSekolah: { type: Type.STRING },
              nipKepalaSekolah: { type: Type.STRING },
              mataPelajaran: { type: Type.STRING },
              kelasSemester: { type: Type.STRING },
              elemenCP: { type: Type.STRING },
              alokasiWaktu: { type: Type.STRING },
              jumlahPertemuan: { type: Type.NUMBER }
            }
          },
          identifikasiMurid: { type: Type.STRING },
          profilPancasila: { type: Type.ARRAY, items: { type: Type.STRING } },
          tujuanPembelajaran: { type: Type.STRING },
          pemantik: { type: Type.STRING },
          kegiatanPembelajaran: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                pertemuanKe: { type: Type.NUMBER },
                pendahuluan: { 
                  type: Type.OBJECT, 
                  properties: { deskripsi: { type: Type.STRING }, durasi: { type: Type.STRING } } 
                },
                dalami: { 
                  type: Type.OBJECT, 
                  properties: { deskripsi: { type: Type.STRING }, durasi: { type: Type.STRING } } 
                },
                terapkan: { 
                  type: Type.OBJECT, 
                  properties: { deskripsi: { type: Type.STRING }, durasi: { type: Type.STRING } } 
                },
                tularkan: { 
                  type: Type.OBJECT, 
                  properties: { deskripsi: { type: Type.STRING }, durasi: { type: Type.STRING } } 
                },
                inovasi: { 
                  type: Type.OBJECT, 
                  properties: { deskripsi: { type: Type.STRING }, durasi: { type: Type.STRING } } 
                },
                penutup: { 
                  type: Type.OBJECT, 
                  properties: { deskripsi: { type: Type.STRING }, durasi: { type: Type.STRING } } 
                }
              }
            }
          },
          refleksi: { type: Type.STRING },
          asesmen: { type: Type.STRING },
          mediaSumberBelajar: { type: Type.STRING }
        }
      }
    }
  });

  return JSON.parse(response.text);
};
