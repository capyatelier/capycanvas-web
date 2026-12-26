---
title: "Açma ve kaydetme"
description: "Çizimleri ve fotoğrafları açma, .capy dosyalarını kaydetme ve birden çok açık çizimle çalışma."
related: ["files/new", "files/export", "transform/move-transform", "start/undo"]
---

Bu sayfadaki komutlar **Dosya** menüsündedir. Eskiz'de bu menüyü başlık
çubuğundaki **Ana menü** üzerinden açın.

## Çizim veya fotoğraf açma

`.capy` çizimlerini ve OpenEXR, TIFF, PNG, WebP, BMP, JPEG, GIF, HEIF ve AVIF biçimindeki fotoğrafları açabilirsiniz. Her biri kendi sekmesinde açılır.

Photoshop (`.psd`, `.psb`), Clip Studio (`.clip`) ve Procreate (`.procreate`) dosyaları katmanlı çizimler olarak açılır.

Aşağıdakilerden birini yapın:

- **Dosya > Aç…** seçin. Linux dışında birden fazla dosya seçebilirsiniz.
- **Ctrl+O** tuşlarına basın.
- Boyama ve Fotoğraf alanlarında Komutlar çubuğunda **Aç…** seçin.
- Web düzenleyicisinde veya Linux üzerinde dosyaları başlık çubuğundaki çizim adına veya sekmelere sürükleyin.
- Web düzenleyicisini uygulama olarak yüklediyseniz sisteminizden desteklenen bir dosyayı {appName} ile açın.

## Başka bir uygulamadan dosya açtıktan sonra

Tek bir katmanlı dosyayı açarken içerik değişir veya atlanırsa içe aktarma raporu otomatik olarak görünür. Raporu tekrar görmek için **Dosya > İçe Aktarma Raporu…** seçeneğini kullanın.

Raporda kayıtlı bir görüntü varsa çizimin üzerinde görmek için **Karşılaştır** seçeneğini kullanın. **Düzleştirilmiş Görüntüyü Kullan**, içe aktarılan katmanların yerine kayıtlı görüntüyü koyar. Bu işlemi tek adımda geri alabilirsiniz.

[İçe aktarmada hangi katmanların ve efektlerin değiştiğini](/tr/known-gaps/) inceleyin.

## Fotoğraflar

Fotoğraf, dosyanın adını taşıyan bir boya katmanıyla yeni bir çizim olarak açılır. Çizim, fotoğrafın orijinal boyutunu, renk profilini ve varsayılan olarak bit derinliğini korur.

- Hareketli bir GIF veya WebP dosyasının ilk karesi açılır.
- Fotoğrafın her kenarı en fazla 32768 piksel olabilir.
- Renk profili olmayan bir CMYK fotoğraf US Web Coated CMYK profiliyle açılır.
- HDR HEIF ve AVIF fotoğraflar açılamaz.

[Tercihler](/tr/docs/preferences/) içinde **Profilsiz fotoğraflar** ayarı
**Sor** olduğunda, renk profili olmayan bir fotoğraf **Görüntü yorumlamasını seçin** iletişim kutusunu açar.

## Görüntüleri katman olarak içe aktarma

Çizime yeni katmanlar olarak görüntüler ekleyebilirsiniz.

Aşağıdakilerden birini yapın:

- **Dosya > Görüntüyü katman olarak içe aktar…** komutunu seçin.
- **Ctrl+Shift+O** tuşlarına basın.
- Görüntüleri tuvalin veya **Katmanlar** panelindeki bir satırın üzerine sürükleyin.

Her görüntü seçili katmanın üzerinde dosya adını taşıyan bir [nesne katmanına](/tr/docs/layers/types/) dönüşür ve yerleştirme için [dönüştürme tutamaçları](/tr/docs/transform/move-transform/) gösterir. Tuvalden büyük görüntü sığacak şekilde küçültülür.

`.capy` dosyası içe aktarılamaz. Web düzenleyicisinde bir görüntü en fazla 512 MiB
olabilir.

## Kaydetme

Aşağıdakilerden birini yapın:

- **Dosya > Kaydet** komutunu seçin.
- **Ctrl+S** tuşlarına basın.
- Boya ve Fotoğraf'ta Komutlar çubuğunda **Kaydet** düğmesini seçin.

### Çizimler’e kaydetme

**Kaydet** komutu şu çizimleri **Çizimler** bölümüne kaydeder.

- Yeni çizimler.
- **Çizimler** bölümünde **İçe aktar** ile içe aktarılan fotoğraflar ve diğer dosyalar.
- **Dosya > Aç…** ile açılan Photoshop, Clip Studio ve Procreate dosyaları.
- Firefox veya Safari gibi kayıt için dosya seçici sunmayan bir tarayıcıda **Dosya > Aç…** ile açılan `.capy` dosyaları ve fotoğraflar.

Web düzenleyicisinde **Çizimler** bölümündeki çizimler varsayılan olarak tarayıcıda saklanır.

Ayrı bir `.capy` dosyası oluşturmak için **Dosya > Kopyasını Kaydet…** komutunu seçin.
Sonraki kayıtlar yine **Çizimler** bölümüne yapılır. Firefox ve Safari'de kopya indirilir.

### Diskten açılan dosyaları kaydetme

Bu adımlar masaüstü ve mobil uygulamalarda ve bilgisayardaki Chrome ve Edge gibi kayıt için dosya seçici sunan tarayıcılarda geçerlidir.

- Açık bir `.capy` dosyasında **Kaydet** o dosyayı günceller. Chrome ve Edge ilk kayıtta izin isteyebilir.
- **Dosya > Aç…** ile açılan bir fotoğrafı ilk kez kaydederken **Kaydet**, yeni `.capy` dosyası için
  klasör ve ad ister. Sonraki kayıtlar bu `.capy` dosyasını günceller. Özgün fotoğraf dosyası olduğu
  gibi kalır.

Başka bir `.capy` dosyasına kaydetmek için **Dosya > Farklı kaydet…** komutunu seçin. Dosya
seçiciden kaydederseniz **Kaydet** daha sonra yeni dosyayı günceller.

![Dosya menüsü.](shot:files/file-menu)

Kırpma veya dönüştürme açıkken **Kaydet** kullanılamaz.

## .capy dosyasının sakladıkları

`.capy` dosyası her katmanı maskesi ve ayarlarıyla, gömülü nesne kaynak görüntülerini ve içe aktarılmış Kâğıt dokularını, filtreleri, kayıtlı seçim ve kılavuzları, renk uzayını, bit derinliğini, karıştırmayı ve fotoğrafın EXIF, XMP ve IPTC verilerini saklar. Geri alma geçmişini, görünümü veya etkin seçimi saklamaz.

## Yalnızca görüntülenebilen çizimler

Desteklenmeyen yeni bir biçimdeki veya hasarlı bir dosya dahil {appName} uygulamasının düzenleyemediği `.capy` dosyası sekme yerine iletişim kutusunda açılır.

Özgün `.capy` dosyası için **Copy Original File…**, PNG önizlemesi için
**Export Preview Image…** düğmesini seçin. Web düzenleyicisinde her düğme bir indirme
başlatır.

## Çizim sekmeleri

![Başlık çubuğunda, biri kaydedilmemiş olarak işaretli üç çizim sekmesi.](shot:files/drawing-tabs)

Başlık çubuğunda her açık çizim için bir sekme bulunur. Yalnızca bir çizim
açıkken bunun yerine çizimin adı ve boyutu gösterilir.

Bir çizime geçmek için sekmesini seçin veya şu tuşları kullanın:

| Amaç | Web düzenleyicisi | Linux |
| --- | --- | --- |
| Önceki çizimi göstermek | **Alt+Page Up** | **Ctrl+Page Up** veya **Ctrl+Shift+Tab** |
| Sonraki çizimi göstermek | **Alt+Page Down** | **Ctrl+Page Down** veya **Ctrl+Tab** |
| Çizimler listesini açmak | **Ctrl+Alt+D** | **Ctrl+Shift+A** |

Web düzenleyicisinde sekmeleri yeniden sıralamak için bir sekmeyi yana sürükleyin.

Adın önündeki ●, kaydedilmemiş değişiklikleri belirtir. Dar bir başlık
çubuğunda sekmeler, Çizimler listesini açan tek bir düğmeye dönüşür.

Her sekme geri alma geçmişini, görünümü ve seçimi korur. Sekmeler çalışma alanının parçası değildir.

## Çizimler…

![Üç çizim içeren Çizimler listesi.](shot:files/drawings-list)

Tüm açık çizimleri tek bir listede görebilirsiniz.

Aşağıdakilerden birini yapın:

- **Dosya > Çizimler…** veya **Pencere > Çizimler…** komutunu seçin.
- Web düzenleyicisinde bir sekmeye sağ tıklayın.

Bir çizime geçmek için satırını seçin, yeniden sıralamak için satırın solundaki
tutamacı sürükleyin veya çizimi kapatmak için **×** düğmesini seçin. Sekme
sırasının listenin altında kendi **Sekme sırasını geri al** ve **Sekme sırasını yinele** düğmeleri vardır.

## Çizimi kapatma

Aşağıdakilerden birini yapın:

- **Dosya > Kapat** komutunu seçin.
- **Ctrl+W** tuşlarına basın. Web düzenleyicisinde **Ctrl+Alt+W** tuşlarına basın.
- Çizimin sekmesindeki **×** düğmesini seçin.

Çizimde kaydedilmemiş değişiklikler varsa “‘*ad*’ değişiklikleri kaydedilsin
mi?” sorusunu ve **İptal**, **Değişiklikleri at** ve **Kaydet** düğmelerini
içeren bir iletişim kutusu açılır.

Son çizimi kapattığınızda web düzenleyicisi yeni ve boş bir çizim açar. Linux'ta
pencere kapanır.

## Yeniden başlatmadan sonra yeniden açma

Kaydedilmiş olsun olmasın tüm açık çizimler, {appName}'ı bir sonraki
başlatışınızda geri alma geçmişi, görünümü, seçimi ve son dışa aktarımıyla
birlikte yeniden açılır. {appName}'tan çıkarken kaydetmeniz istenmez.

Web düzenleyicisinde sitenin verilerini temizlemek kaydedilmemiş çizimleri siler.

{appName} beklenmedik şekilde kapandıktan sonra yeniden açılan çizimlerin
adından sonra, siz kaydedene kadar “(kurtarıldı)” yazar.

## Yeni pencere

Windows, macOS, Linux ve iPad'de **Dosya > Yeni pencere** (**Ctrl+Shift+N**),
kendi çizimleri olan başka bir pencere açar.
