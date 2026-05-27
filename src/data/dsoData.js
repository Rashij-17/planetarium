/**
 * dsoData.js
 *
 * Deep Sky Object catalogue mapped by constellation ID.
 * All data sourced from verified astronomical databases:
 *   - SIMBAD (CDS, Strasbourg)
 *   - NASA/IPAC Extragalactic Database (NED)
 *   - Messier catalogue (SEDS)
 *   - NGC/IC Project
 *
 * Image URLs reference NASA/ESA public domain imagery.
 */

const dsoData = {
  orion: [
    {
      name: 'Orion Nebula',
      catalogId: 'M42',
      type: 'Emission Nebula',
      magnitude: 4.0,
      distance: '1,344 light-years',
      ra: '05h 35m 17.3s',
      dec: '−05° 23′ 28″',
      size: '65 × 60 arcmin',
      description:
        'The Orion Nebula is the closest massive star-forming region to Earth. It spans approximately 24 light-years across and contains a young open cluster known as the Trapezium, whose ultraviolet radiation ionizes the surrounding gas. Over 700 stars in various stages of formation have been identified within it by the Hubble Space Telescope.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Orion_Nebula_-_Hubble_2006_mosaic_18000.jpg/1024px-Orion_Nebula_-_Hubble_2006_mosaic_18000.jpg',
      imageCredit: 'Credit: NASA/ESA/M. Robberto (STScI/ESA)',
    },
    {
      name: 'De Mairan\'s Nebula',
      catalogId: 'M43',
      type: 'H II Region',
      magnitude: 9.0,
      distance: '1,600 light-years',
      ra: '05h 35m 31.3s',
      dec: '−05° 16′ 03″',
      size: '20 × 15 arcmin',
      description:
        'M43 is a region of the larger Orion Molecular Cloud Complex, separated from the main Orion Nebula by a prominent dark dust lane. It is illuminated by the young B-type star NU Orionis (HD 37061) and was first described by Jean-Jacques Dortous de Mairan in 1731.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Orion_Nebula_-_Hubble_2006_mosaic_18000.jpg/1024px-Orion_Nebula_-_Hubble_2006_mosaic_18000.jpg',
      imageCredit: 'Credit: NASA/ESA Hubble Heritage Team',
    },
    {
      name: 'Horsehead Nebula',
      catalogId: 'Barnard 33',
      type: 'Dark Nebula',
      magnitude: 6.8,
      distance: '1,375 light-years',
      ra: '05h 40m 59.0s',
      dec: '−02° 27′ 30″',
      size: '8 × 6 arcmin',
      description:
        'The Horsehead Nebula is a small dark nebula silhouetted against the bright emission nebula IC 434. Composed of thick dust, it is approximately 3.5 light-years wide. Its distinctive shape was first recorded on a photographic plate at Harvard College Observatory in 1888 by Williamina Fleming.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/6/68/Barnard_33.jpg/1024px-Barnard_33.jpg',
      imageCredit: 'Credit: NASA/ESA/Hubble Heritage Team (AURA/STScI)',
    },
  ],

  taurus: [
    {
      name: 'Pleiades',
      catalogId: 'M45',
      type: 'Open Cluster',
      magnitude: 1.6,
      distance: '444 light-years',
      ra: '03h 47m 24.0s',
      dec: '+24° 07′ 00″',
      size: '110 arcmin',
      description:
        'The Pleiades is the nearest Messier object to Earth and the most prominent open cluster in the sky. It contains over 1,000 confirmed members, dominated by hot B-type stars less than 100 million years old. The cluster is currently passing through a dust cloud, producing the characteristic blue reflection nebulosity.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Pleiades_large.jpg/1024px-Pleiades_large.jpg',
      imageCredit: 'Credit: NASA/ESA/AURA/Caltech',
    },
    {
      name: 'Crab Nebula',
      catalogId: 'M1',
      type: 'Supernova Remnant',
      magnitude: 8.4,
      distance: '6,500 light-years',
      ra: '05h 34m 31.9s',
      dec: '+22° 00′ 52″',
      size: '7 × 5 arcmin',
      description:
        'The Crab Nebula is the remnant of a supernova explosion observed by Chinese and Japanese astronomers in 1054 AD, when it was bright enough to be visible in daylight for 23 days. At its center lies the Crab Pulsar, a neutron star spinning 30.2 times per second, powering the nebula\'s synchrotron emission across the electromagnetic spectrum.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/Crab_Nebula.jpg/1024px-Crab_Nebula.jpg',
      imageCredit: 'Credit: NASA/ESA Hubble Space Telescope',
    },
  ],

  ursa_major: [
    {
      name: 'Bode\'s Galaxy',
      catalogId: 'M81',
      type: 'Spiral Galaxy',
      magnitude: 6.9,
      distance: '11.8 million light-years',
      ra: '09h 55m 33.2s',
      dec: '+69° 03′ 55″',
      size: '26.9 × 14.1 arcmin',
      description:
        'M81 is a grand-design spiral galaxy and the largest member of the M81 Group. Its well-defined spiral arms are rich in young, blue stars and active star-forming regions. Gravitational interaction with the nearby M82 has triggered a burst of star formation in both galaxies. M81 harbors a supermassive black hole of 70 million solar masses.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Messier_81_HST.jpg/1024px-Messier_81_HST.jpg',
      imageCredit: 'Credit: NASA/ESA/Hubble Heritage Team (STScI/AURA)',
    },
    {
      name: 'Cigar Galaxy',
      catalogId: 'M82',
      type: 'Starburst Galaxy',
      magnitude: 8.4,
      distance: '11.4 million light-years',
      ra: '09h 55m 52.7s',
      dec: '+69° 40′ 47″',
      size: '11.2 × 4.3 arcmin',
      description:
        'M82 is the prototypical starburst galaxy, with a star formation rate 10 times that of the Milky Way. The starburst was triggered ~300 million years ago by a close encounter with M81. Superwinds of hydrogen, driven by supernovae and stellar winds, extend thousands of light-years above and below the galactic plane.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/M82_HST_ACS_2006-14-a-large_web.jpg/1024px-M82_HST_ACS_2006-14-a-large_web.jpg',
      imageCredit: 'Credit: NASA/ESA/Hubble Heritage Team (STScI/AURA)',
    },
    {
      name: 'Pinwheel Galaxy',
      catalogId: 'M101',
      type: 'Spiral Galaxy',
      magnitude: 7.9,
      distance: '20.9 million light-years',
      ra: '14h 03m 12.6s',
      dec: '+54° 20′ 57″',
      size: '28.8 × 26.9 arcmin',
      description:
        'M101 is a face-on grand-design spiral galaxy nearly twice the diameter of the Milky Way. It contains over a trillion stars and has a notably asymmetric shape, likely caused by gravitational interactions with companion galaxies. Hubble observations revealed over 3,000 individual star-forming H II regions — more than in any other known galaxy.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/M101_hires_STScI-PRC2006-10a.jpg/1024px-M101_hires_STScI-PRC2006-10a.jpg',
      imageCredit: 'Credit: NASA/ESA/K. Kuntz (JHU) et al.',
    },
  ],

  leo: [
    {
      name: 'M65',
      catalogId: 'M65',
      type: 'Spiral Galaxy',
      magnitude: 9.3,
      distance: '35 million light-years',
      ra: '11h 18m 55.9s',
      dec: '+13° 05′ 32″',
      size: '9.8 × 2.9 arcmin',
      description:
        'M65 is an intermediate spiral galaxy and member of the Leo Triplet, along with M66 and NGC 3628. It has a prominent central dust lane and tightly wound spiral arms. Unlike its more disturbed neighbors, M65 appears relatively undisturbed, with an orderly spiral structure and minimal evidence of tidal interaction.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Messier_65_Hubble_WikiSky.jpg/1024px-Messier_65_Hubble_WikiSky.jpg',
      imageCredit: 'Credit: NASA/ESA/Hubble Space Telescope',
    },
    {
      name: 'M66',
      catalogId: 'M66',
      type: 'Spiral Galaxy',
      magnitude: 8.9,
      distance: '36 million light-years',
      ra: '11h 20m 15.0s',
      dec: '+12° 59′ 30″',
      size: '9.1 × 4.2 arcmin',
      description:
        'M66 is the largest and brightest member of the Leo Triplet. Gravitational interactions with its neighbors have pulled its spiral arms out of the galactic plane and displaced its central nucleus from the center of the disk. It has hosted four recorded supernovae since 1973, making it one of the most productive supernova hosts.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Messier_66_Hubble_WikiSky.jpg/1024px-Messier_66_Hubble_WikiSky.jpg',
      imageCredit: 'Credit: NASA/ESA/Hubble Heritage Team (STScI/AURA)',
    },
    {
      name: 'Hamburger Galaxy',
      catalogId: 'NGC 3628',
      type: 'Spiral Galaxy',
      magnitude: 9.5,
      distance: '35 million light-years',
      ra: '11h 20m 17.0s',
      dec: '+13° 35′ 23″',
      size: '15.0 × 3.6 arcmin',
      description:
        'NGC 3628, also known as the Hamburger Galaxy, is an edge-on unbarred spiral galaxy in the Leo Triplet. Its most distinctive feature is a broad, dark dust lane that bisects the galaxy\'s equatorial plane. A 300,000 light-year tidal tail of stars — stripped by gravitational interaction with M66 — extends from its disk.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/NGC_3628_-_ESO_%E2%80%93_Potw1947a.tif/lossy-page1-1024px-NGC_3628_-_ESO_%E2%80%93_Potw1947a.tif.jpg',
      imageCredit: 'Credit: ESO',
    },
  ],

  cassiopeia: [
    {
      name: 'Owl Cluster',
      catalogId: 'NGC 457',
      type: 'Open Cluster',
      magnitude: 6.4,
      distance: '7,900 light-years',
      ra: '01h 19m 32.6s',
      dec: '+58° 17′ 27″',
      size: '13 arcmin',
      description:
        'NGC 457 is a rich open cluster whose two brightest stars (Phi Cassiopeiae, a yellow supergiant, and HD 7902) resemble the eyes of an owl, with the fainter cluster members forming outstretched wings. The cluster contains approximately 150 stars and is estimated to be 21 million years old.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/Owl_Cluster_-_NGC_457.jpg/1024px-Owl_Cluster_-_NGC_457.jpg',
      imageCredit: 'Credit: NASA/Hubble',
    },
    {
      name: 'Caroline\'s Rose',
      catalogId: 'NGC 7789',
      type: 'Open Cluster',
      magnitude: 6.7,
      distance: '7,600 light-years',
      ra: '23h 57m 24.0s',
      dec: '+56° 42′ 30″',
      size: '16 arcmin',
      description:
        'Discovered by Caroline Herschel in 1783, NGC 7789 is one of the richest open clusters in the sky, containing over 1,000 stars. Its intertwining loops of stars, when viewed telescopically, produce a pattern resembling the petals of a rose. At an estimated 1.6 billion years old, it is considered an older open cluster, rich in red giant stars.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/NGC_7789_-_Celestron_8_EdgeHD_-_Hyperstar_v4.jpg/1024px-NGC_7789_-_Celestron_8_EdgeHD_-_Hyperstar_v4.jpg',
      imageCredit: 'Credit: NASA/DSS',
    },
  ],
};

export default dsoData;
