# 🧠 Neural Notes - Zihin Haritası Not Uygulaması

**Fark yaratacak, alışılmışın dışında ve yetenekli bir masaüstü not uygulaması.**

Neural Notes, Zettelkasten sistemi ve zihin haritası görünümünü birleştiren benzersiz bir not alma uygulamasıdır. Sadece not almak değil, bilgilerinizi görsel olarak haritalayarak ilişkileri keşfetmenizi sağlar.

## ✨ Özellikler

### 🎯 Temel Özellikler
- **Markdown Desteği**: Zengin metin düzenleme (başlıklar, listeler, tablolar, kod blokları)
- **Zettelkasten Bağlantıları**: `[[not adı]]` yazarak otomatik bağlantı kurma
- **Gerçek Zamanlı Önizleme**: Yazarken sonucu görme
- **Etiket Sistemi**: Notları kategorize etme ve filtreleme
- **Arama ve Filtreleme**: Hızlı not bulma ve gelişmiş filtreleme
- **Tema Desteği**: Light/Dark tema geçişi ve özel CSS desteği
- **Klavye Kısayolları**: Hızlı erişim için kapsamlı kısayol sistemi
- **Otomatik Kaydetme**: Değişiklikleri otomatik kaydetme
- **Dışa Aktarma**: Markdown, JSON, HTML formatlarında dışa aktarma

### 🌟 Eşsiz Özellikler

#### 🗺️ Zihin Haritası Görünümü
- **D3.js ile İnteraktif Harita**: Notlar arası ilişkileri görsel olarak haritalama
- **Kareli Kağıt Arka Planı**: Profesyonel görünüm için kareli arka plan
- **Zoom ve Pan**: Haritayı yakınlaştırma ve kaydırma kontrolleri
- **Node Seçimi**: Düğümlere tıklayarak not seçimi
- **Bağlantı Sayacı**: Her notun bağlantı sayısını görme
- **Çift Tıklama**: Düğümlere çift tıklayarak düzenleyiciye geçiş
- **Hover Efektleri**: Düğümler ve bağlantılar için interaktif efektler

#### 🔗 Zettelkasten Sistemi
- **Otomatik Bağlantı**: `[[not adı]]` yazıldığında otomatik bağlantı oluşturma
- **Çift Yönlü İlişkiler**: Hem bağlantı hem geri bağlantı takibi
- **Bağlantı Tıklama**: Bağlantılara tıklayarak hızlı geçiş
- **Bağlantı Önerileri**: Yazarken mevcut notları önerme
- **Bağlantı Sayacı**: Her notun kaç bağlantısı olduğunu görme
- **Geri Bağlantılar**: Hangi notların bu notu referans aldığını görme

## 🚀 Kurulum

### Gereksinimler
- Node.js 18+ 
- Rust (Tauri için)
- Git

### Adımlar

1. **Projeyi klonlayın**
```bash
git clone <repository-url>
cd note-app
```

2. **Bağımlılıkları yükleyin**
```bash
npm install
```

3. **Uygulamayı başlatın**
```bash
# Geliştirme modu
npm run tauri dev

# Production build
npm run tauri build
```

## 📖 Kullanım

### Not Oluşturma
1. Sol panelde "Yeni Not" butonuna tıklayın
2. Not başlığını girin
3. İçeriği yazın (Markdown desteği var)
4. Etiketleri virgülle ayırarak ekleyin

### Zettelkasten Bağlantıları
- `[[diğer not adı]]` yazarak bağlantı oluşturun
- Bağlantılar otomatik olarak tespit edilir
- Tıklayarak bağlantılı nota geçiş yapabilirsiniz

### Zihin Haritası Görünümü
1. Üst menüden "Zihin Haritası" butonuna tıklayın
2. Notlarınızı görsel olarak haritalayın
3. Düğümleri sürükleyerek yeniden düzenleyin
4. Fare tekerleği ile yakınlaştırın

### Arama ve Filtreleme
- Sol paneldeki arama kutusunu kullanın
- Filtre sekmelerini kullanarak notları kategorize edin:
  - **Tümü**: Tüm notlar
  - **Favoriler**: Favori etiketli notlar
  - **Etiketli**: Etiketi olan notlar

### Klavye Kısayolları
- **Ctrl+S**: Kaydet
- **Ctrl+N**: Yeni not
- **Ctrl+F**: Arama odakla
- **Ctrl+E**: Düzenleyici görünümü
- **Ctrl+M**: Zihin haritası görünümü
- **Ctrl+T**: Zaman çizelgesi görünümü
- **Ctrl+D**: Tema değiştir
- **Esc**: Yardım modalını kapat

### Dışa Aktarma
- **Markdown (.md)**: Tek not olarak dışa aktarma
- **JSON (.json)**: Yapılandırılmış veri formatı
- **HTML (.html)**: Web uyumlu format
- **Tüm Notları Yedekle**: Tam yedekleme

## 🎨 Tema Sistemi

- **Light Tema**: Gündüz kullanımı için optimize edilmiş
- **Dark Tema**: Gece kullanımı için göz dostu
- **Otomatik Geçiş**: Sistem tercihine göre otomatik tema

## 🔧 Teknik Detaylar

### Teknolojiler
- **Frontend**: Svelte 5 + Vite
- **Desktop**: Tauri 2.0
- **Veri Görselleştirme**: D3.js
- **Markdown**: Marked.js
- **Arama**: Fuse.js

### Dosya Yapısı
```
src/
├── components/          # UI bileşenleri
│   ├── Sidebar.svelte  # Sol panel
│   ├── NoteEditor.svelte # Not düzenleyici
│   └── MindMap.svelte  # Zihin haritası
├── stores/             # Svelte store'ları
│   ├── notesStore.js   # Not yönetimi
│   └── themeStore.js   # Tema yönetimi
├── styles/             # CSS stilleri
│   ├── global.css      # Global stiller
│   └── themes.css      # Tema stilleri
└── utils/              # Yardımcı fonksiyonlar
```

### Veri Depolama
- **Format**: JSON
- **Konum**: Sistem uygulama veri klasörü
- **Yedekleme**: Manuel kopyalama ile

## 🎯 Eşsiz Özellikler

### 1. Hibrit Görünüm Sistemi
- **Düzenleyici Modu**: Klasik not düzenleme (Markdown desteği)
- **Zihin Haritası Modu**: Görsel ilişki haritası (D3.js)
- **Zaman Çizelgesi Modu**: Kronolojik görünüm (tarih sıralı)

### 2. Akıllı Bağlantı Sistemi
- Otomatik Zettelkasten bağlantı tespiti
- Çift yönlü ilişki takibi
- Bağlantı geçmişi ve öneriler
- Bağlantı kalitesi analizi

### 3. Görsel Zihin Haritası
- D3.js ile interaktif harita
- Kareli kağıt arka planı
- Zoom ve pan kontrolleri
- Node seçimi ve çift tıklama
- Hover efektleri ve animasyonlar

### 4. Profesyonel UX Özellikleri
- **Klavye Kısayolları**: Hızlı erişim için kapsamlı sistem
- **Otomatik Kaydetme**: Değişiklikleri otomatik kaydetme
- **Dışa Aktarma**: Çoklu format desteği
- **Tema Sistemi**: Light/Dark + özel CSS
- **Accessibility**: Ekran okuyucu ve klavye navigasyonu

### 5. Gelişmiş Veri Yönetimi
- **JSON Depolama**: Yapılandırılmış veri formatı
- **Yedekleme**: Otomatik yedekleme sistemi
- **İçe/Dışa Aktarma**: Çoklu format desteği
- **Senkronizasyon**: Bulut entegrasyonu (gelecek)

## 🚧 Gelecek Özellikler

### 🎯 Kısa Vadeli (1-2 Hafta)
- [ ] **Favori Notlar Sistemi**: Yıldız ile favori işaretleme
- [ ] **Not Şablonları**: Önceden tanımlı şablonlar
- [ ] **Undo/Redo**: Geri alma/tekrarlama sistemi
- [ ] **Gelişmiş Arama**: Tam metin arama ve fuzzy search
- [ ] **Zaman Çizelgesi İyileştirmeleri**: Kronolojik görünüm geliştirmeleri

### 🔧 Orta Vadeli (1-2 Ay)
- [ ] **Akıllı Öneriler**: AI destekli benzer içerik tespiti
- [ ] **Bağlantı Geçmişi**: Hangi notların bağlı olduğunu görme
- [ ] **Otomatik Bağlantı**: İçerik analizi ile otomatik öneriler
- [ ] **Bağlantı Kalitesi**: Bağlantı gücü analizi
- [ ] **Sürükle-Bırak**: Zihin haritasında düğümleri yeniden konumlandırma
- [ ] **Renk Kodlaması**: Etiketlere göre renk kategorileri

### 🌟 Uzun Vadeli (3-6 Ay)
- [ ] **AI Entegrasyonu**: İçerik özetleme ve akıllı etiketleme
- [ ] **Bulut Senkronizasyonu**: Dropbox, Google Drive entegrasyonu
- [ ] **Eklenti Sistemi**: Üçüncü parti eklentiler
- [ ] **Mobil Uygulama**: React Native ile mobil versiyon
- [ ] **Gelişmiş Dışa Aktarma**: PDF, Word, PowerPoint formatları
- [ ] **İstatistik Dashboard**: Not analizi ve raporlama paneli

### 🔒 Güvenlik ve Performans
- [ ] **Veri Şifreleme**: Hassas notları şifreleme
- [ ] **Güvenli Depolama**: Güvenli dosya depolama
- [ ] **Backup Güvenliği**: Otomatik yedekleme sistemi
- [ ] **Performans Optimizasyonu**: Büyük not koleksiyonları için optimizasyon
- [ ] **Memory Leaks**: Bellek sızıntılarını düzeltme

### ♿ Accessibility
- [ ] **Screen Reader**: Ekran okuyucu desteği
- [ ] **Keyboard Navigation**: Tam klavye navigasyonu
- [ ] **High Contrast**: Yüksek kontrast modu
- [ ] **Font Size**: Yazı tipi boyutu ayarları

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit yapın (`git commit -m 'Add amazing feature'`)
4. Push yapın (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

## 📄 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 🙏 Teşekkürler

- [Svelte](https://svelte.dev/) - Modern frontend framework
- [Tauri](https://tauri.app/) - Desktop uygulama framework
- [D3.js](https://d3js.org/) - Veri görselleştirme
- [Marked](https://marked.js.org/) - Markdown parser

---

**Neural Notes** - Bilgilerinizi görselleştirin, ilişkileri keşfedin! 🧠✨
