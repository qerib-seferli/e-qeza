# e-Qəza | Yeniləməni quraşdır

1. **Supabase → SQL Editor → New query.** Əvvəlcə `supabase/02-yenileme.sql` faylını tam yerləşdir və **Run** et. Bu fayl hazır bazaya tətbiq olunur. İlkin `setup.sql` artıq işlədildiyi üçün onu təkrar işlətmə.
2. **İlk administrator.** Sonra `supabase/03-ilk-administrator.sql` faylını ayrıca işlət. Fayl ekrandakı mövcud Auth hesabının UID və e-poçt uyğunluğunu yoxlayır və həmin hesab üçün profil yoxdursa yaradır. Nəticədə bir sətirdə `admin` görünməlidir. Başqa e-poçt/UID istifadə edirsənsə, SQL-də uyğun dəyərləri dəyiş. Bu faylı GitHub-a yükləmək lazım deyil.
3. **Authentication → Sign In / Providers → Email.** Pilot üçün **Confirm email** ayarını söndür və saxla. Email provayderi və yeni qeydiyyat açıq olsun. **Authentication → URL Configuration → Site URL** yerinə `https://qerib-seferli.github.io/e-qeza/` yaz və saxla. Eyni ünvan **Redirect URLs** siyahısında qalsın. Şəkildə Site URL hələ localhost-dur.
4. ZIP-dəki HTML fayllarını, `sw.js` və `assets/` qovluğunun içindəki faylları GitHub repozitoriyasındakı eyni yerlərə əlavə et və ya əvəzlə. Mövcud ikonları, logoları, vendor fayllarını və manifesti saxla.
5. Pages yenilənəndə administrator hesabından çıxıb yenidən daxil ol. Başlıqda **Mərkəzi administrator** görünməli və `administrator.html` açılmalıdır. PWA-nı yaxın və yenidən aç. Yeni build üçün bir dəfə yenilə.
6. **İdarəetmə** bölməsində hər idarənin əlaqələrini, lazım gəldikdə hansı idarənin həmin əraziyə xidmət etdiyini, işçilərin rayonunu, vəzifəsini və birbaşa rəhbərini seç. Əməkdaş hesablarını Supabase Auth-da özün yarat və rolu verməzdən əvvəl hesabın UID-sini əməkdaşla tutuşdur. Rəhbər **Əməkdaşlar** bölməsində öz idarəsinin ağacını görür.

## Qeydiyyat və bərpa

- Vətəndaş ad, soyad, telefon, rayon, e-poçt və şifrəni eyni qeydiyyat formasında doldurur. Confirm email söndürüləndə profil yaradılır və vətəndaş paneli açılır.
- **Şifrəni unutdum** yalnız e-poçta bərpa keçidi göndərir. Ad, soyad və telefon profil məlumatlarıdır. Hesablar Supabase Auth UID-si ilə ayrılır. Ümumi istifadəçilərə bərpa məktubu göndərmək üçün Supabase-də Custom SMTP konfiqurasiya et. E-poçtsuz giriş və bərpa üçün ayrıca SMS OTP provayderi tələb olunur.
- E-poçt təsdiqi söndürülmüş pilotda ictimai qeydiyyatda e-poçt sahibinin kimliyi təsdiqlənmir. İdarəçi və işçi hesablarını buna görə Supabase Auth-da idarə et.

## Rayon, idarə və media

- 64 rayon, 11 birbaşa şəhər və Bakının 12 şəhər rayonu əlavə edilir. Əsas kataloq Media Monitorinq ZIP-indən götürülüb. Oradakı xüsusi ad variantları və Regional Su Meliorasiya idarə siyahısı yoxlanıb. Birbaşa uyğunluqlar və Bakı Sukanal idarəsi əlavə edilib. Ortaq və əməliyyat sahəsi üzrə təsdiqlənməmiş yönləndirmələri administrator **Xidmət göstərən digər idarə** sahəsindən seçir. Əlaqə nömrələri mövcud qeydlərdən saxlanır və paneldə təyin edilir.
- Ərazi paylaşılırsa müraciətin qəza yeri saxlanır, təyinat isə seçilən idarənin növbəsinə gedir. İdarə xəritədə hadisənin koordinatını görür.
- Şəkillər cihazda maksimum 1600 px və 1 MB hədəfi ilə hazırlanır. Video 30 saniyə ilə məhdudlaşır. Brauzer dəstəkləyirsə böyük video çəkilişdən sonra sıxışdırılır. Sıxışdırma imkanları məhdud cihazlarda 8 MB-dək video qəbul olunur. iPhone faylı açıla bilmədikdə kamera və ya qalereyadan JPEG və ya qısa MP4/MOV seç.
- Kamera və qalereya üçün ayrıca düymələr var. Kameranın açılması cihaz və brauzerin icazəsindən asılıdır. Fiziki Android və iPhone-da ilk quraşdırmadan sonra foto, video və GPS-i yoxla.

Ərazi mənbəyi: https://stat.gov.az/menu/6/statistical_yearbooks/source/f_trade_2026.pdf#page=10  
İdarə mənbəyi: https://rsmx.gov.az/haqqinda/idareler
