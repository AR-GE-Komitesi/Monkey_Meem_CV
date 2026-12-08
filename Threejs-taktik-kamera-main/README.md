<h1 align="center">Three.js Taktik Kamera</h1>

<p align="center">
  Gercek zamanli AR futbol taktik tahtasi<br/>
  <strong>MediaPipe Hands + Three.js</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Three.js-r128-black?logo=three.js" alt="Three.js" />
  <img src="https://img.shields.io/badge/MediaPipe-Hands-0097A7" alt="MediaPipe Hands" />
  <img src="https://img.shields.io/badge/WebRTC-getUserMedia-success" alt="WebRTC" />
  <img src="https://img.shields.io/badge/Status-Prototype-orange" alt="Status" />
</p>

## Proje Ozeti
Bu proje, kameradan alinan goruntu uzerinde futbol sahasi ve oyuncu kartlarini 3D olarak yerlestirir. El takibi ile (pinch hareketi) oyunculari sahada surukleyebilirsin; kamera erisimi yoksa mouse ile kontrol otomatik devreye girer.

## One Cikan Ozellikler
- Gercek zamanli el takibi (MediaPipe Hands)
- Pinch ile oyuncu secme ve surukleme
- Kamera yoksa otomatik mouse fallback modu
- Three.js ile seffaf 3D saha overlay
- Tek tusla 4-3-3 dizilim kurulumu (`F`)
- Tek tusla saha temizleme (`C`)

## Ekran Goruntusu
<p align="center">
  <img src="img/saha.png" alt="Taktik kamera ekran goruntusu" width="900" />
</p>

## Teknoloji Yigini
- `Three.js (r128)`
- `MediaPipe Hands`
- `HTML5 Canvas`
- `WebRTC getUserMedia`
- `Vanilla JavaScript`

## Calistirma
1. Projeyi klonla:
   ```bash
   git clone https://github.com/Ozan-Mohurcu/Threejs-taktik-kamera.git
   cd Threejs-taktik-kamera
   ```
2. Yerel bir sunucu ac:
   ```bash
   python -m http.server 5500
   ```
3. Tarayicida ac:
   ```
   http://localhost:5500
   ```
4. Kamera iznini ver ve sag panelden oyuncu sec.

## Kullanim
- `Sag Panel`: Oyuncu secimi
- `Pinch (Basparmak + Isaret Parmagi)`: Oyuncu surukle
- `Mouse (Fallback)`: Tikla-tut-surukle
- `F`: Hazir 4-3-3 dizilimini sahaya yerlestir
- `C`: Sahadaki tum oyunculari temizle

## Proje Yapisi
```text
.
|-- index.html        # Ana uygulama (UI + mantik)
|-- main.js           # Alternatif / ayri JS versiyonu
|-- style.css         # Ek stil dosyasi
|-- script.js         # Ek script dosyasi
|-- assets/
|   `-- field_texture.jpg
`-- img/
    `-- oyuncu gorselleri
```

## Gelistirme Notlari
- Uygulama su an CDN bagimliliklari ile calisir.
- Mobil tarayicilarda performans, cihaz GPU gucune gore degisebilir.
- Kamera kullanimi icin `localhost` veya `https` onerilir.

## Katki
PR ve issue acarak katkida bulunabilirsin.

## Iletisim
- GitHub: [@Ozan-Mohurcu](https://github.com/Ozan-Mohurcu)
