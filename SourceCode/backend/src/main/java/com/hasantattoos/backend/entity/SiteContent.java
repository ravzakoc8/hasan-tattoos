package com.hasantattoos.backend.entity;

import jakarta.persistence.*;

/**
 * Admin'in düzenlediği yazılar (site_content): başlık, About metni, iletişim bilgileri, About fotoğrafı.
 * lang: "en", "tr" ya da her dilde aynı olanlar için "all".
 * Aynı dil + anahtar ikilisinden sadece bir tane olabilir (unique).
 */
@Entity
@Table(name = "site_content", uniqueConstraints = @UniqueConstraint(columnNames = {"lang", "content_key"}))
public class SiteContent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 5)
    private String lang;

    @Column(name = "content_key", nullable = false)
    private String contentKey;   // "key" JPQL'de ayrılmış kelime olduğu için bu ad

    @Column(name = "content_value", columnDefinition = "TEXT")
    private String value;

    public SiteContent() { }
    public SiteContent(String lang, String contentKey) { this.lang = lang; this.contentKey = contentKey; }

    public Long getId() { return id; }
    public String getLang() { return lang; }
    public String getContentKey() { return contentKey; }
    public String getValue() { return value; }
    public void setValue(String value) { this.value = value; }
}
