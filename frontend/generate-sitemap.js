import fs from 'fs';
import { SitemapStream, streamToPromise } from 'sitemap';

const sitemap = new SitemapStream({ hostname: 'https://ssuetnotes.com' });

const routes = [
  '/',
  '/login',
  '/register',
  '/student/dashboard',
  '/teacher/dashboard',
  '/admin/dashboard',
];

(async () => {
  routes.forEach((url) => {
    sitemap.write({ url, changefreq: 'weekly', priority: url === '/' ? 1.0 : url.includes('dashboard') ? 0.8 : 0.7 });
  });

  sitemap.end();
  const xml = await streamToPromise(sitemap);
  fs.writeFileSync('./public/sitemap.xml', xml.toString());
  // console.log('✅ Sitemap created for key pages');
})(); 