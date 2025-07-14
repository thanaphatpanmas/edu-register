/**
 * @type {import('next-sitemap').IConfig}
 */
module.exports = {
  // !STARTERCONF เปลี่ยน siteUrl ตามโดเมนของเว็บจริง
  siteUrl: 'https://next-sitemap.com',
  generateRobotsTxt: true, // ให้สร้าง robots.txt อัตโนมัติ
  robotsTxtOptions: {
    policies: [{ userAgent: '*', allow: '/' }], // อนุญาตให้ทุกบอทเข้าเว็บได้
  },
};
