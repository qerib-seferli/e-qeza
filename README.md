# ADSEA e-Qəza

Bərdə SMSİİ pilotu üçün Azərbaycan dilində su qəzası və texniki işlərin idarəetmə tətbiqi. Veb və quraşdırıla bilən PWA eyni layihədən işləyir. GitHub Pages yalnız tətbiq fayllarını yayımlayır. Hesablar, müraciətlər və məxfi media Supabase-də saxlanılır.

## Faylların quruluşu

| Yol | Təyinat |
| --- | --- |
| `index.html` | Giriş, qeydiyyat və bütün tətbiq ekranları üçün əsas HTML |
| `assets/js/app.js` | Qəza bildirişi, iş axını, xəritə, icmal və idarəetmə ekranları |
| `assets/js/config.js` | Sizin Supabase layihə URL-iniz və brauzer üçün publishable açar |
| `assets/css/app.css` | Vahid palitra, açıq və qaranlıq tema, adaptiv menyu |
| `assets/img/` | Göndərdiyiniz şaquli loqo və kvadrat nişan |
| `assets/icons/` | 16–512 px PNG ikonlar, Apple Touch və maskable ikon |
| `assets/vendor/` | Layihəyə daxil edilən Supabase JS, Leaflet və Inter şrifti |
| `manifest.webmanifest`, `sw.js` | Tətbiqin quraşdırılması və statik faylların keşlənməsi |
| `supabase/setup.sql` | Baza, ilkin Bərdə məlumatı, giriş qaydaları, əməliyyatlar və media anbarı |

## İlk yükləmə

1. **Supabase → SQL Editor → New query.** ZIP-dəki `supabase/setup.sql` faylını açın, bütün məzmunu yerləşdirin və **Run** edin. Bu skript yeni layihədə bir dəfə işlədilir. Bərdə rayonu və üç nümunə məsul qrup yaradılır. Qrupların adları redaktə edilə bilir.
2. **GitHub.** ZIP-i açın və içindəki faylları yeni repozitoriyanın kökünə yükləyin. `index.html` birbaşa `main` budağının kökündə olmalıdır. `.nojekyll` faylını da daxil edin. Sonra **Settings → Pages → Deploy from a branch → main → / (root) → Save** seçin. Səhifənin HTTPS ünvanını kopyalayın.
3. **Supabase → Authentication → URL Configuration.** GitHub Pages-in tam tətbiq ünvanını **Site URL** və **Redirect URLs** bölmələrinə yazın. Repozitoriya yolunu və sondakı `/` işarəsini saxlayın. Xüsusi domenə keçəndə bu iki ayarı yeni ünvana uyğunlaşdırın.
4. **Hesab yaradın.** Tətbiqdə e-poçt və şifrə ilə qeydiyyatdan keçin, e-poçt təsdiqini tamamlayın, sonra ad, soyad, telefon və yaşayış rayonunu daxil edib profili saxlayın. Supabase-in standart e-poçt xidməti yalnız layihə komandasının e-poçtlarına göndərir. Vətəndaşlar üçün qeydiyyatı açanda öz SMTP xidmətinizi qoşun.
5. **İlk administrator.** Supabase-də **Authentication → Users** bölməsindən öz hesabınızın **User UID** dəyərini kopyalayın. Profil yaradıldıqdan sonra SQL Editor-da aşağıdakı əmri istifadə edin və nümunə UUID-ni öz UID-nizlə əvəz edin.

   ```sql
   update public.eq_profiles
   set role = 'admin'
   where id = '00000000-0000-0000-0000-000000000000'::uuid
   returning id, full_name, role;
   ```

   Əmr bir sətir qaytarmalıdır. Tətbiqi yeniləyin. Menyuda **İdarəetmə** açılacaq.
6. **Rayon məlumatları.** Administrator kimi Bərdə üçün həqiqi telefon və WhatsApp nömrələrini daxil edin. Qrupları düzəldin. Rolu veriləcək əməkdaşların hesab yaradıb profillərini tamamlamasını istəyin, sonra onları rayon üzrə dispetçer, müdir, baş mühəndis, müavin və ya briqada roluna təyin edin.
7. **PWA və domen.** Android və Windows-da brauzerin quraşdırma əmri, iPhone-da Safari → Paylaş → Əsas ekrana əlavə et. `e-qeza.berdesmsii.az` ünvanını istifadə edəcəksinizsə, onu GitHub Pages-in **Custom domain** ayarında və domenin DNS idarəetməsində qoşun, HTTPS aktivləşəndə 3-cü addımdakı Auth ünvanlarını da yeniləyin.

## Pilot sınağı

1. Vətəndaş hesabında rayonun Zəng et və WhatsApp keçidlərini yoxlayın. Xəritədən nöqtə seçib 1–3 şəkil və ya bir video ilə qəza yaradın. Mətn həddi 100 simvol, hər media faylının həddi 20 MB-dır. JPEG, PNG, WebP, MP4, WebM və MOV qəbul edilir.
2. Aidiyyəti rayonun dispetçer hesabında müraciəti açın, qrup, icraçı, prioritet və gələcək icra müddəti seçin. Müddət Bakı vaxtı ilə daxil edilir. Başqa rayonun hesabında müraciətin və mediasının görünmədiyini yoxlayın.
3. Təyin olunan mühəndis, müavin və ya briqada hesabında müraciəti qəbul edin və icraya başlayın. Mühəndis və müavin briqada təyin edə bilər. İcranın sonunda görülən işi yazın və nəticə fotolarını əlavə edin.
4. Vətəndaş hesabında nəticəni və tətbiqdaxili bildirişi yoxlayın. Rəhbər hesabında aktiv işlərin pinlərini, üç sahə üzrə icmalı, tarix filtrini, icraçı faizlərini və CSV ixracını açın.
5. Masaüstü brauzerdə sol menyunu, telefonda və quraşdırılmış PWA-da alt menyunu, hər iki temanı və tətbiq ikonlarını yoxlayın.

## Pilotda tətbiq olunan qərarlar

- Giriş e-poçt və şifrə ilədir. Telefon məcburi profil məlumatıdır. Bu versiyada SMS/telefon girişindən istifadə edilmir, FİN və vəsiqə seriyası toplanmır.
- Qəzanın rayonu saxlanılır. Administrator müraciəti başqa idarəyə yönləndirdikdə xəritədə hadisənin yeri dəyişmir.
- İcmal **Suvarma**, **İçməli su** və **Su bərpa işləri** sahələrinə bölünür. Tarix filtri müraciət və ya təyinat tarixinə tətbiq olunur. İcra faizi seçilmiş tarix filtrinə düşən işlər arasında həmin icraçı üzrə icra edilmiş işlərin payıdır. Briqada təyin olunubsa nəticə bir dəfə, həmin briqada üzrə sayılır.
- Xəritə istifadəçinin seçdiyi qəza nöqtəsini göstərir. Fon xəritəsi OpenStreetMap-dən gəlir. Tətbiqdə canlı briqada izləməsi yoxdur.
- Bildirişlər tətbiqdaxilidir. PWA-nın statik faylları keşlənir. Giriş, xəritə, media və müraciətlərlə işləmək üçün internet tələb olunur.
- Ayar faylında yalnız brauzer üçün nəzərdə tutulmuş publishable açar var. Anon açar ayrıca tələb olunmur. Secret / service_role açarını repozitoriyaya daxil etməyin.
