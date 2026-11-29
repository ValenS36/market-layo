import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/linimasa", "/barang/", "/penjual/", "/sponsor", "/panduan"],
        disallow: [
          "/admin",
          "/admin/",
          "/chat",
          "/chat/",
          "/profil",
          "/profil/",
          "/barang-saya",
          "/barang-saya/",
          "/transaksi-jasa",
          "/daftar-penjual",
          "/posting/baru",
          "/api/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
