# GitHub Repository Explorer (Static Web App)

Bu küçük web uygulaması, herhangi bir build süreci olmadan **sadece statik dosyalarla** GitHub API'den veri çekerek bir repoyu incelemenizi sağlar.

## Özellikler
- Kullanıcı/organizasyon ve repo adı girerek:
  - Repo özeti (yıldız, fork, lisans, dil, son güncellenme, konular)
  - README içeriği (Markdown olarak render edilir)
  - Açık issue’lar (son 10)
  - Son commit’ler (son 10)
  - Yayınlar (releases) (son 10)
- Oran limiti (rate limit) sorunlarında **opsiyonel kişisel erişim token** desteği
- Tamamen istemci tarafı (HTML + CSS + JS)

## Nasıl Çalıştırılır?
1. Bu klasörü bir web sunucusunda barındırın veya doğrudan `index.html` dosyasını çift tıklayarak tarayıcıda açın.
   - Not: Bazı tarayıcılarda file:// ile CORS/karışık içerik kısıtları olabilir. En güvenlisi basit bir statik sunucu kullanmaktır.
   - Örnek: Python ile
     ```bash
     cd github-repo-webapp
     python3 -m http.server 8080
     # sonra http://localhost:8080 adresini ziyaret edin
     ```
2. Uygulama açıldığında kullanıcı (owner) ve repo adını girin, **Yükle** butonuna basın.
3. Oran sınırını aşıyorsanız GitHub ayarlarından kişisel erişim token üreterek (sadece public repo okumak yeterli) **Opsiyonel GitHub Token** alanına girin.

## GitHub’a Nasıl Yüklerim?
1. GitHub’da yeni bir repo oluşturun (ör. `github-repo-webapp`).
2. Bu dosyaları reponuza yükleyin (drag&drop veya git ile).
3. **GitHub Pages** ile yayınlamak isterseniz:
   - Settings → Pages → Branch: `main` / folder: `/ (root)` → Save
   - Birkaç dakika içinde sayfanız aktif olur. URL, Settings → Pages ekranında görünecektir.

## Özelleştirme İpuçları
- Varsayılan demo `vercel/next.js` butonundadır, değiştirebilirsiniz.
- Ek sekmeler (örn. pull request’ler, contributors) eklemek için `app.js` içine yeni fetch çağrıları ekleyin.
- Tasarımı `style.css` üzerinden kolayca değiştirebilirsiniz.

## Güvenlik Notları
- Bu uygulama tarayıcıda çalıştığından token’ınızı **yerel depolamaz**. Sayfa yenilendiğinde sıfırlanır.
- Token alanı zorunlu değildir; sadece rate limit ile karşılaşırsanız kullanın.

İyi keşifler! 🚀
