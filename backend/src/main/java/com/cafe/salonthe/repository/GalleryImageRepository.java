package com.cafe.salonthe.repository;

import com.cafe.salonthe.entity.GalleryImage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GalleryImageRepository extends JpaRepository<GalleryImage, Long> {
    List<GalleryImage> findAllByOrderBySortOrderAsc();
}
