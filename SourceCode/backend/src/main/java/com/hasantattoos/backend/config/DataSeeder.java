package com.hasantattoos.backend.config;

import com.hasantattoos.backend.entity.FlashDesign;
import com.hasantattoos.backend.entity.WorkPhoto;
import com.hasantattoos.backend.repository.FlashDesignRepository;
import com.hasantattoos.backend.repository.WorkPhotoRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * BAŞLANGIÇ VERİLERİ
 * Uygulama ilk açıldığında tablolar boşsa sitedeki mevcut görselleri ekler:
 * - My Work'teki 5 fotoğraf (frontend/public/img/work-1..5.jpg)
 * - Örnek 5 flash tasarım (görselleri admin panelinden sonra değiştirilebilir)
 * Tablolar doluysa hiçbir şey yapmaz; yani admin'in değişiklikleri silinmez.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private final FlashDesignRepository flashRepository;
    private final WorkPhotoRepository workRepository;

    public DataSeeder(FlashDesignRepository flashRepository, WorkPhotoRepository workRepository) {
        this.flashRepository = flashRepository;
        this.workRepository = workRepository;
    }

    @Override
    public void run(String... args) {
        if (workRepository.count() == 0) {
            // Ters sırayla ekliyoruz çünkü liste en yeniden eskiye gösteriliyor → work-1 en başta görünsün
            for (int n = 5; n >= 1; n--) workRepository.save(new WorkPhoto("/img/work-" + n + ".jpg"));
        }
        if (flashRepository.count() == 0) {
            String[] names = {"Old Blade", "Rose Stem", "Dagger", "Single Rose", "Crescent Moon"};
            int[] stocks = {5, 2, 0, 1, 3};
            for (int i = 0; i < names.length; i++) {
                FlashDesign f = new FlashDesign();
                f.setName(names[i]);
                f.setImageUrl("/img/flash-" + (5 - i) + ".jpg");
                f.setStock(stocks[i]);
                flashRepository.save(f);
            }
        }
    }
}
