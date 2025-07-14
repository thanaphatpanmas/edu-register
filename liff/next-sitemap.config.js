/**
 * @type {import('next-sitemap').IConfig}
 */
module.exports = {
  // !STARTERCONF เปลี่ยน siteUrl ตามโดเมนของเว็บจริง
  siteUrl: 'https://kruly-liff.com',
  generateRobotsTxt: true,
  robotsTxtOptions: {
    policies: [{ userAgent: '*', allow: '/' }],
  },
};
