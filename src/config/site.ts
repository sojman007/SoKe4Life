export const siteConfig = {
  title: 'SoKe 4 Life',
  couple: {
    partnerA: 'Sole',
    partnerB: 'Kemi',
    monogram: 'S & K',
  },
  date: {
    // JSON.stringify-friendly ISO datetime in guest's local time:
    // 'YYYY-MM-DDTHH:mm:ss' is interpreted as local time by the browser.
    iso: '2026-12-19T14:00:00',
    label: 'December 19, 2026',
    time: '3:00 PM',
  },
  venue: {
    name: 'The Rose Garden Hall',
    address: '12 Victoria Garden City, Lekki, Lagos',
    city: 'Lagos, Nigeria',
    mapUrl: 'https://maps.google.com/?q=Lekki,Lagos',
  },
  globalGuestCap: 400,
  registry: {
    message:
      'Your presence means the world to us. If you wish to give a gift, a contribution toward our first home is most appreciated.',
    accountName: 'Sole & Kemi',
    accountNumber: '0000000000',
    bank: 'GTBank',
  },
  contact: {
    email: 'soke4life@example.com',
    phone: '+234 000 000 0000',
  },
}

export type SiteConfig = typeof siteConfig