# coast_interface

![Coast Interface](.github/cover-tr.jpg)

FiveM için bildirim ve progressbar, tek scriptte. Oyuncular bildirimlerin yerini sekiz konumdan seçer; boyutunu, cam yoğunluğunu, süresini ve sesini kendileri ayarlar. Çalışmak için başka bir scripte ihtiyaç duymaz.

## Kurulum

1. [Releases](https://github.com/coastscripts/coast_interface/releases/latest) sayfasından `coast_interface.zip` dosyasını indir, içindeki `coast_interface` klasörünü `resources` içine at. Klasörün adını değiştirme.
2. `server.cfg` içinde `ensure coast_interface` satırını ox_lib ve framework'ünün **üstüne** yaz.
3. Dili (`tr`, `en`, `de`, `es`), komutu, renkleri, varsayılan görünümü ve progressbar'ı `config.lua` içinden ayarla.

Oyuncular ayarları `/notify` ile açar. Seçimleri kendi bilgisayarlarında saklanır.

## Framework'üne bağla

Scriptlerin zaten bildirimlerini framework'ün üzerinden gönderiyor. Tek satır ekleyince hepsi Coast Interface ile görünür. Scriptlerin içine girmen gerekmez.

Aşağıdaki tabloda framework'ünün karşısında yazan scriptlerin `fxmanifest.lua` dosyasını aç ve en sona şu satırı ekle:

```lua
client_script '@coast_interface/bridge.lua'
```

| Framework | Satırı ekleyeceğin yer |
|---|---|
| Qbox | `ox_lib` |
| QBCore | `qb-core` ve `progressbar` |
| ESX | `esx_notify` ve `esx_progressbar` |
| ox_lib, framework fark etmez | `ox_lib` |

ESX veya QBCore sunucunda ox_lib de varsa satırı ona da ekle. Sonra sunucuyu yeniden başlat.

Kurulum bu kadar.

**İsteğe bağlı kontrol:** Satırı doğru yere eklediğinden emin olmak istersen sunucu konsoluna `coast_setup` yaz. Bağlı olanları listeler, kalanlar için açman gereken dosyayı gösterir. Hiçbir şeyi değiştirmez, yazmasan da script çalışır. Konsol, FXServer penceresidir; txAdmin kullanıyorsan Live Console'a da yazabilirsin. txAdmin şart değil.

### Neler değişir

Bu çağrılar olduğu gibi çalışmaya devam eder:

| | Bildirim | Progressbar |
|---|---|---|
| ox_lib | `lib.notify`, `ox_lib:notify` | `lib.progressBar`, `lib.progressCircle` |
| Qbox | `exports.qbx_core:Notify` | `lib.progressBar` |
| QBCore | `QBCore.Functions.Notify`, `QBCore:Notify` | `QBCore.Functions.Progressbar`, `exports.progressbar:Progress` |
| ESX | `ESX.ShowNotification`, `xPlayer.showNotification` | `ESX.Progressbar` |

- Animasyon, prop, tuş engelleme ve iptal yine framework'ünün işi. Yalnızca görünüm değişir.
- Bildirim, oyuncunun `/notify` içinde seçtiği yerde çıkar. Scriptin verdiği konum dikkate alınmaz.
- ox_lib'in menüleri ve diğer parçaları aynı kalır.
- ESX'in maaşlarda da kullandığı `ESX.ShowAdvancedNotification` bildirimini oyunun kendisi çizer, o değişmez.

### Bilmen gerekenler

- ox_lib'i veya framework'ünü güncellediğinde `fxmanifest.lua` yenilenir. Güncellemeden sonra satırı tekrar ekle.
- Eski bildirimler ya da progressbar kalsın istersen `config.lua` içinde `Config.Bridge.Notify` veya `Config.Bridge.Progress` değerini `false` yap.
- `coast_interface` kapalıysa bağladığın scriptler kendi görünümüne döner.
- Geri almak için satırı silip sunucuyu yeniden başlat.

## Kendi scriptinde kullan

İstemci tarafı:

```lua
exports.coast_interface:Notify('Aracın park edildi.', 'success')

local finished = exports.coast_interface:Progress({
    label = 'Motor tamir ediliyor',
    duration = 6000,
    icon = 'wrench',
    canCancel = true,
})
```

Sunucu tarafı:

```lua
exports.coast_interface:Notify(source, 'Buna yetkin yok.', 'error')
```

Tüm alanların listesi [README.md](README.md) içinde.

## Lisans

Copyright (C) 2026 Coast Scripts. GPL-3.0 ile yayınlanır, bkz. [LICENSE](LICENSE).

Sunucunda kullanabilir ve düzenleyebilirsin. Paylaşırsan, düzenlenmiş olsun ya da olmasın:

- Coast Scripts adını ve bu notu koru (GPL-3.0 madde 7b)
- Düzenlediğin sürümde değişiklik yaptığını belirt, scripti kendi işin gibi gösterme (madde 7c)
- Kaynak kodun tamamını GPL-3.0 ile paylaş, escrow ya da şifreleme kullanma

Lisans, Coast Scripts adını ve logosunu kapsamaz (madde 7e).
