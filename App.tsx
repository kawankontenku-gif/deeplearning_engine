
import React, { useState, useCallback, useEffect } from 'react';
import { AuthStatus, IdentityForm, GeneratedModule } from './types';
import { generateModulAjar } from './geminiService';

// Constants
const VALID_TOKEN = "1#r5";

const INITIAL_FORM: IdentityForm = {
  jenjang: '',
  instansi: '',
  namaGuru: '',
  nipGuru: '',
  namaKepalaSekolah: '',
  nipKepalaSekolah: '',
  mataPelajaran: '',
  kelasSemester: '',
  elemenCP: '',
  alokasiWaktu: '',
  jumlahPertemuan: 1
};

const App: React.FC = () => {
  const [authStatus, setAuthStatus] = useState<AuthStatus>(AuthStatus.LOGGED_OUT);
  const [formData, setFormData] = useState<IdentityForm>(INITIAL_FORM);
  const [isTokenValid, setIsTokenValid] = useState(false);
  const [isGenerated, setIsGenerated] = useState(false);
  const [generatedModule, setGeneratedModule] = useState<GeneratedModule | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [tokenInput, setTokenInput] = useState('');
  const [tokenError, setTokenError] = useState('');
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [generateCount, setGenerateCount] = useState(0);

  // Auth logic
  const handleLogin = () => {
    setAuthStatus(AuthStatus.LOGGED_IN);
  };

  const handleLogout = () => {
    setAuthStatus(AuthStatus.LOGGED_OUT);
    setFormData(INITIAL_FORM);
    setGeneratedModule(null);
    setIsGenerated(false);
    setIsTokenValid(false);
    setGenerateCount(0);
    setIsPreviewMode(false);
  };

  // Validation
  const isFormComplete = Object.values(formData).every(val => val !== '' && val !== 0);

  const handleGenerate = async () => {
    if (!isFormComplete) return;
    
    if (!isTokenValid && generateCount >= 1) {
      setShowTokenModal(true);
      return;
    }

    try {
      setIsLoading(true);
      const result = await generateModulAjar(formData);
      setGeneratedModule(result);
      setIsGenerated(true);
      setIsPreviewMode(false);
      setGenerateCount(prev => prev + 1);
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan saat membuat modul.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePreview = async () => {
    if (!isFormComplete) return;
    
    try {
      setIsLoading(true);
      const result = await generateModulAjar(formData);
      setGeneratedModule(result);
      setIsGenerated(false);
      setIsPreviewMode(true);
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan saat memproses pratinjau.");
    } finally {
      setIsLoading(false);
    }
  };

  const validateToken = () => {
    if (tokenInput === VALID_TOKEN) {
      setIsTokenValid(true);
      setShowTokenModal(false);
      setTokenError('');
    } else {
      setTokenError("Kode token tidak valid. Silakan cek kembali atau dapatkan kode baru.");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Render Login View
  if (authStatus === AuthStatus.LOGGED_OUT) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-600 to-indigo-800 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-md w-full text-center">
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="fas fa-graduation-cap text-4xl text-blue-600"></i>
          </div>
          <h1 className="text-2xl font-bold mb-2 text-gray-800">Modul Ajar Deep Learning</h1>
          <p className="text-gray-600 mb-8">Silakan masuk untuk mulai menyusun RPP profesional Anda.</p>
          <button 
            onClick={handleLogin}
            className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 py-3 px-4 rounded-lg hover:bg-gray-50 transition-colors shadow-sm font-medium"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
            Lanjutkan dengan Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-40 no-print">
        <div className="flex items-center gap-3">
          <i className="fas fa-book-open text-blue-600 text-2xl"></i>
          <h1 className="text-xl font-bold text-gray-800">Modul Ajar Deep Learning</h1>
        </div>
        <div className="flex items-center gap-4">
          {isTokenValid && <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-2">
            <i className="fas fa-check-circle"></i> Token Aktif
          </span>}
          <button 
            onClick={handleLogout}
            className="text-gray-600 hover:text-red-600 transition-colors font-medium flex items-center gap-2"
          >
            <i className="fas fa-sign-out-alt"></i> Keluar
          </button>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Sidebar Form */}
        <aside className="w-96 bg-white border-r border-gray-200 overflow-y-auto p-6 no-print">
          <h2 className="text-lg font-bold mb-6 text-gray-700 border-b pb-2">Identitas Modul</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">Jenjang</label>
              <input 
                type="text" 
                value={formData.jenjang} 
                onChange={(e) => setFormData({...formData, jenjang: e.target.value})}
                placeholder="Contoh: SMA"
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">Instansi</label>
              <input 
                type="text" 
                value={formData.instansi} 
                onChange={(e) => setFormData({...formData, instansi: e.target.value})}
                placeholder="Nama Sekolah"
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Nama Guru</label>
                <input 
                  type="text" 
                  value={formData.namaGuru} 
                  onChange={(e) => setFormData({...formData, namaGuru: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">NIP Guru</label>
                <input 
                  type="text" 
                  value={formData.nipGuru} 
                  onChange={(e) => setFormData({...formData, nipGuru: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Nama Kepsek</label>
                <input 
                  type="text" 
                  value={formData.namaKepalaSekolah} 
                  onChange={(e) => setFormData({...formData, namaKepalaSekolah: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">NIP Kepsek</label>
                <input 
                  type="text" 
                  value={formData.nipKepalaSekolah} 
                  onChange={(e) => setFormData({...formData, nipKepalaSekolah: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">Mata Pelajaran</label>
              <input 
                type="text" 
                value={formData.mataPelajaran} 
                onChange={(e) => setFormData({...formData, mataPelajaran: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">Kelas / Semester</label>
              <input 
                type="text" 
                value={formData.kelasSemester} 
                onChange={(e) => setFormData({...formData, kelasSemester: e.target.value})}
                placeholder="X / Ganjil"
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">Elemen / CP</label>
              <textarea 
                value={formData.elemenCP} 
                onChange={(e) => setFormData({...formData, elemenCP: e.target.value})}
                rows={3}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Alokasi Waktu</label>
                <input 
                  type="text" 
                  value={formData.alokasiWaktu} 
                  onChange={(e) => setFormData({...formData, alokasiWaktu: e.target.value})}
                  placeholder="2 x 45 Menit"
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Jml Pertemuan</label>
                <input 
                  type="number" 
                  min={1}
                  value={formData.jumlahPertemuan} 
                  onChange={(e) => setFormData({...formData, jumlahPertemuan: parseInt(e.target.value) || 1})}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-3">
            <button 
              onClick={handleGenerate}
              disabled={!isFormComplete || isLoading}
              className={`w-full py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2 ${
                isFormComplete && !isLoading 
                ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg' 
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              <i className={`fas ${isLoading ? 'fa-spinner fa-spin' : 'fa-magic'}`}></i>
              {isLoading ? 'Sedang Memproses...' : 'GENERATE FULL'}
            </button>

            <button 
              onClick={handlePreview}
              disabled={!isFormComplete || isLoading || isGenerated}
              className={`w-full py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2 border-2 ${
                isFormComplete && !isLoading && !isGenerated
                ? 'border-blue-600 text-blue-600 hover:bg-blue-50' 
                : 'border-gray-200 text-gray-300 cursor-not-allowed'
              }`}
            >
              <i className="fas fa-eye"></i>
              PREVIEW
            </button>

            {!isTokenValid && (
              <button 
                onClick={() => setShowTokenModal(true)}
                className="w-full py-2 text-sm font-medium text-orange-600 hover:text-orange-700 transition-colors flex items-center justify-center gap-2"
              >
                <i className="fas fa-key"></i>
                Masukkan Kode Token
              </button>
            )}
          </div>
        </aside>

        {/* Content Area */}
        <section className="flex-1 bg-gray-100 p-8 overflow-y-auto relative no-print">
          {!generatedModule && !isLoading && (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <i className="fas fa-file-invoice text-8xl mb-4 opacity-20"></i>
              <p className="text-xl font-medium">Isi form di samping dan klik Generate</p>
            </div>
          )}

          {isLoading && (
            <div className="h-full flex flex-col items-center justify-center">
              <div className="bg-white p-8 rounded-2xl shadow-xl flex flex-col items-center max-w-sm text-center">
                <div className="relative mb-6">
                   <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
                </div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">Merancang Pembelajaran Deep Learning</h3>
                <p className="text-gray-500 text-sm">Sedang menganalisis CP, menyusun alur PEDATI, dan merumuskan asesmen bermakna...</p>
              </div>
            </div>
          )}

          {generatedModule && !isLoading && (
            <div className="max-w-4xl mx-auto">
              <div className="flex justify-end mb-4 gap-3 no-print">
                <button 
                  onClick={handlePrint}
                  disabled={isPreviewMode && !isTokenValid}
                  className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-2 shadow-sm ${
                    isPreviewMode && !isTokenValid 
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                    : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
                >
                  <i className="fas fa-print"></i> CETAK & SIMPAN PDF
                </button>
              </div>

              {/* Styled Paper */}
              <div className={`paper bg-white shadow-2xl p-16 min-h-[1100px] relative overflow-hidden border-t-8 border-blue-700 ${isPreviewMode ? 'preview-content' : ''}`}>
                {isPreviewMode && <div className="watermark">PREVIEW</div>}
                
                {/* Header Section */}
                <div className="flex justify-between items-start border-b-2 border-gray-900 pb-6 mb-8">
                  <div className="w-20 h-20 bg-blue-50 rounded-lg flex items-center justify-center border border-blue-100">
                    <i className="fas fa-graduation-cap text-4xl text-blue-700"></i>
                  </div>
                  <div className="text-center flex-1">
                    <h2 className="text-2xl font-black uppercase tracking-wider text-gray-900 leading-tight">Modul Ajar Pembelajaran Mendalam</h2>
                    <h3 className="text-xl font-bold text-blue-800 mt-1">Deep Learning Methodology</h3>
                    <p className="text-sm font-semibold text-gray-500 mt-1">{generatedModule.identitas.instansi} • {generatedModule.identitas.mataPelajaran}</p>
                  </div>
                  <div className="w-20 text-right">
                    <span className="text-xs font-bold text-gray-400">DOC.ID:DL-{new Date().getFullYear()}</span>
                  </div>
                </div>

                {/* Section 1: Identitas */}
                <div className="mb-10">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-blue-700 text-white px-3 py-1 font-bold text-sm rounded">A</div>
                    <h3 className="text-lg font-black uppercase text-gray-900 tracking-wide">Informasi Umum</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-x-12 gap-y-2 bg-gray-50 p-6 rounded-xl border border-gray-100 text-sm">
                    <div className="flex justify-between border-b border-gray-200 pb-1">
                      <span className="font-bold text-gray-600">Jenjang Pendidikan</span>
                      <span className="text-gray-900">{generatedModule.identitas.jenjang}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-200 pb-1">
                      <span className="font-bold text-gray-600">Mata Pelajaran</span>
                      <span className="text-gray-900">{generatedModule.identitas.mataPelajaran}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-200 pb-1">
                      <span className="font-bold text-gray-600">Nama Penyusun</span>
                      <span className="text-gray-900 font-medium">{generatedModule.identitas.namaGuru}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-200 pb-1">
                      <span className="font-bold text-gray-600">Kelas / Semester</span>
                      <span className="text-gray-900">{generatedModule.identitas.kelasSemester}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-200 pb-1">
                      <span className="font-bold text-gray-600">Tahun Pelajaran</span>
                      <span className="text-gray-900">{new Date().getFullYear()}/{new Date().getFullYear()+1}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-200 pb-1">
                      <span className="font-bold text-gray-600">Alokasi Waktu</span>
                      <span className="text-gray-900">{generatedModule.identitas.alokasiWaktu}</span>
                    </div>
                  </div>
                </div>

                {/* Section 2: Identifikasi & Profil */}
                <div className="grid grid-cols-2 gap-8 mb-10">
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="bg-blue-700 text-white px-3 py-1 font-bold text-sm rounded">B</div>
                      <h3 className="text-lg font-black uppercase text-gray-900 tracking-wide">Kesiapan Belajar</h3>
                    </div>
                    <div className="text-sm leading-relaxed text-gray-700 p-4 border-l-4 border-blue-200 bg-blue-50/30">
                      {generatedModule.identifikasiMurid}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="bg-blue-700 text-white px-3 py-1 font-bold text-sm rounded">C</div>
                      <h3 className="text-lg font-black uppercase text-gray-900 tracking-wide">Profil Pelajar</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {generatedModule.profilPancasila.map((p, i) => (
                        <span key={i} className="text-xs bg-white border border-gray-200 px-3 py-1.5 rounded-full font-bold text-blue-800 shadow-sm">
                          <i className="fas fa-star text-[10px] mr-1"></i> {p}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Section 3: Tujuan & Pemantik */}
                <div className="mb-10 p-6 bg-indigo-900 rounded-2xl text-white shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <i className="fas fa-bullseye text-9xl"></i>
                  </div>
                  <div className="relative z-10">
                    <h4 className="text-xs font-black uppercase tracking-[0.2em] mb-2 text-indigo-200">Goal & Hook</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                        <h5 className="font-black mb-2 flex items-center gap-2">
                          <i className="fas fa-check-circle text-indigo-300"></i> Tujuan Pembelajaran
                        </h5>
                        <p className="text-sm leading-relaxed text-indigo-50 opacity-90">{generatedModule.tujuanPembelajaran}</p>
                      </div>
                      <div className="border-l border-indigo-700 pl-8">
                        <h5 className="font-black mb-2 flex items-center gap-2">
                          <i className="fas fa-lightbulb text-yellow-300"></i> Pertanyaan Pemantik
                        </h5>
                        <p className="text-sm italic text-indigo-50 opacity-90">"{generatedModule.pemantik}"</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 4: Alur PEDATI */}
                <div className="mb-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="bg-blue-700 text-white px-3 py-1 font-bold text-sm rounded">D</div>
                    <h3 className="text-lg font-black uppercase text-gray-900 tracking-wide">Langkah Pembelajaran (Alur PEDATI)</h3>
                  </div>
                  
                  {generatedModule.kegiatanPembelajaran
                    .slice(0, isPreviewMode && !isTokenValid ? 1 : undefined)
                    .map((pertemuan, idx) => (
                    <div key={idx} className="mb-12 border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                      <div className="bg-gray-900 text-white px-6 py-3 flex justify-between items-center">
                        <span className="font-black uppercase tracking-widest">Pertemuan {pertemuan.pertemuanKe}</span>
                        <span className="text-xs font-medium text-gray-400">Metode: Deep Learning Contextual</span>
                      </div>
                      
                      <div className="p-0">
                        <table className="w-full text-xs border-collapse">
                          <thead>
                            <tr className="bg-gray-100 text-gray-600 font-black uppercase tracking-tighter">
                              <th className="w-40 py-3 px-6 text-left border-b">Tahapan</th>
                              <th className="py-3 px-6 text-left border-b">Deskripsi Kegiatan Bermakna</th>
                              <th className="w-24 py-3 px-6 text-right border-b">Waktu</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            <tr>
                              <td className="px-6 py-4 font-bold text-gray-800 bg-gray-50/50 italic">Pendahuluan</td>
                              <td className="px-6 py-4 leading-relaxed text-gray-600">{pertemuan.pendahuluan.deskripsi}</td>
                              <td className="px-6 py-4 text-right font-black text-gray-400">{pertemuan.pendahuluan.durasi}</td>
                            </tr>
                            <tr className="group">
                              <td className="px-6 py-4 font-black text-blue-700 bg-blue-50/50 flex flex-col">
                                <span className="text-[10px] text-blue-400 font-bold">Langkah 1</span>
                                Dalami
                              </td>
                              <td className="px-6 py-4 leading-relaxed font-medium text-gray-800 group-hover:bg-blue-50/20 transition-colors">{pertemuan.dalami.deskripsi}</td>
                              <td className="px-6 py-4 text-right font-black text-blue-700/40">{pertemuan.dalami.durasi}</td>
                            </tr>
                            <tr className="group">
                              <td className="px-6 py-4 font-black text-indigo-700 bg-indigo-50/50 flex flex-col">
                                <span className="text-[10px] text-indigo-400 font-bold">Langkah 2</span>
                                Terapkan
                              </td>
                              <td className="px-6 py-4 leading-relaxed font-medium text-gray-800 group-hover:bg-indigo-50/20 transition-colors">{pertemuan.terapkan.deskripsi}</td>
                              <td className="px-6 py-4 text-right font-black text-indigo-700/40">{pertemuan.terapkan.durasi}</td>
                            </tr>
                            <tr className="group">
                              <td className="px-6 py-4 font-black text-emerald-700 bg-emerald-50/50 flex flex-col">
                                <span className="text-[10px] text-emerald-400 font-bold">Langkah 3</span>
                                Tularkan
                              </td>
                              <td className="px-6 py-4 leading-relaxed font-medium text-gray-800 group-hover:bg-emerald-50/20 transition-colors">{pertemuan.tularkan.deskripsi}</td>
                              <td className="px-6 py-4 text-right font-black text-emerald-700/40">{pertemuan.tularkan.durasi}</td>
                            </tr>
                            <tr className="group">
                              <td className="px-6 py-4 font-black text-rose-700 bg-rose-50/50 flex flex-col">
                                <span className="text-[10px] text-rose-400 font-bold">Langkah 4</span>
                                Inovasi
                              </td>
                              <td className="px-6 py-4 leading-relaxed font-medium text-gray-800 group-hover:bg-rose-50/20 transition-colors">{pertemuan.inovasi.deskripsi}</td>
                              <td className="px-6 py-4 text-right font-black text-rose-700/40">{pertemuan.inovasi.durasi}</td>
                            </tr>
                            <tr>
                              <td className="px-6 py-4 font-bold text-gray-800 bg-gray-50/50 italic">Penutup</td>
                              <td className="px-6 py-4 leading-relaxed text-gray-600">{pertemuan.penutup.deskripsi}</td>
                              <td className="px-6 py-4 text-right font-black text-gray-400">{pertemuan.penutup.durasi}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}

                  {isPreviewMode && !isTokenValid && generatedModule.kegiatanPembelajaran.length > 1 && (
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-8 rounded-2xl text-center border-2 border-dashed border-blue-200 mt-4 shadow-inner">
                      <div className="mb-3 inline-block p-3 bg-white rounded-full shadow-sm">
                        <i className="fas fa-lock text-blue-500"></i>
                      </div>
                      <p className="text-blue-900 font-bold">Konten Terkunci di Pertemuan Selanjutnya</p>
                      <p className="text-blue-600 text-sm mb-4">Akses {generatedModule.kegiatanPembelajaran.length - 1} pertemuan lainnya & buka seluruh fitur dengan token.</p>
                      <button 
                        onClick={() => setShowTokenModal(true)}
                        className="bg-blue-600 text-white px-6 py-2 rounded-full font-black text-sm hover:bg-blue-700 shadow-md transform hover:scale-105 transition-all"
                      >
                        AKTIFKAN SEKARANG <i className="fas fa-arrow-right ml-2"></i>
                      </button>
                    </div>
                  )}
                </div>

                {/* Section 5: Refleksi & Asesmen */}
                <div className="grid grid-cols-2 gap-8 mb-10">
                   <div className="p-6 bg-gray-50 rounded-xl border border-gray-100">
                    <h3 className="text-sm font-black uppercase text-gray-900 mb-4 flex items-center gap-2">
                      <i className="fas fa-comments text-blue-600"></i> Refleksi & Umpan Balik
                    </h3>
                    <p className="text-xs leading-relaxed text-gray-600 whitespace-pre-wrap">{generatedModule.refleksi}</p>
                   </div>
                   <div className="p-6 bg-gray-50 rounded-xl border border-gray-100">
                    <h3 className="text-sm font-black uppercase text-gray-900 mb-4 flex items-center gap-2">
                      <i className="fas fa-tasks text-blue-600"></i> Strategi Asesmen
                    </h3>
                    <p className="text-xs leading-relaxed text-gray-600 whitespace-pre-wrap">{generatedModule.asesmen}</p>
                   </div>
                </div>

                {/* Section 6: Media */}
                <div className="mb-16">
                   <h3 className="text-sm font-black uppercase text-gray-900 mb-4 flex items-center gap-2">
                      <i className="fas fa-laptop-code text-blue-600"></i> Media & Sumber Belajar
                   </h3>
                   <div className="p-4 bg-white border-2 border-gray-100 rounded-lg text-xs leading-relaxed text-gray-700">
                      {generatedModule.mediaSumberBelajar}
                   </div>
                </div>

                {/* Signature Section */}
                <div className="grid grid-cols-2 gap-20 pt-10 border-t border-gray-200">
                  <div className="text-center">
                    <p className="text-xs text-gray-500 mb-1">Mengetahui,</p>
                    <p className="text-sm font-bold text-gray-900 mb-20 uppercase tracking-tighter">Kepala Sekolah {generatedModule.identitas.instansi}</p>
                    <div className="inline-block border-b-2 border-gray-900 pb-1">
                      <p className="font-black text-gray-900">{generatedModule.identitas.namaKepalaSekolah}</p>
                    </div>
                    <p className="text-[10px] font-bold text-gray-500 mt-1 uppercase">NIP. {generatedModule.identitas.nipKepalaSekolah}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500 mb-1">Dibuat di {generatedModule.identitas.instansi},</p>
                    <p className="text-sm font-bold text-gray-900 mb-20 uppercase tracking-tighter">Guru Mata Pelajaran</p>
                    <div className="inline-block border-b-2 border-gray-900 pb-1">
                      <p className="font-black text-gray-900">{generatedModule.identitas.namaGuru}</p>
                    </div>
                    <p className="text-[10px] font-bold text-gray-500 mt-1 uppercase">NIP. {generatedModule.identitas.nipGuru}</p>
                  </div>
                </div>

                {/* Footer Page Number */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-gray-300 tracking-[0.5em] uppercase">
                  Modul Ajar Deep Learning • Halaman 1
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Token Modal */}
      {showTokenModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 no-print">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-8 transform animate-in fade-in zoom-in duration-300">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-800">Aktivasi Fitur Penuh</h3>
              <button onClick={() => setShowTokenModal(false)} className="text-gray-400 hover:text-gray-600">
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <p className="text-gray-600 mb-6 text-sm">
              Gunakan token untuk mendapatkan akses penuh ke seluruh pertemuan, fitur download, dan cetak PDF.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2">Masukkan Kode Token (4 digit)</label>
                <input 
                  type="text" 
                  maxLength={4}
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder="Kombinasi angka & simbol"
                  className={`w-full border-2 rounded-xl px-4 py-3 text-center text-2xl tracking-widest font-mono focus:ring-0 outline-none transition-colors ${
                    tokenError ? 'border-red-500 bg-red-50' : 'border-gray-200 focus:border-blue-500'
                  }`}
                />
                {tokenError && <p className="text-red-500 text-xs mt-2 text-center">{tokenError}</p>}
              </div>

              <button 
                onClick={validateToken}
                className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg"
              >
                AKTIFKAN SEKARANG
              </button>

              <div className="text-center pt-2">
                <p className="text-xs text-gray-500">
                  Belum punya kode?{' '}
                  <a 
                    href="https://saweria.co/kawankontenku" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 font-bold hover:underline"
                  >
                    Dapatkan kode di sini
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Print Wrapper */}
      <div className="hidden print-only">
        {generatedModule && (
          <div className="p-0 text-black">
            {/* The actual content being printed is handled by the .paper styles in index.html */}
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
